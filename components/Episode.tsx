
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createPcmBlob, decode, decodeAudioData } from '../services/audio-helpers';
import Transcript from './Transcript';

import { Broadcast } from '../types';
import { api } from '../services/api';

interface EpisodeProps {
  onBack: () => void;
  broadcastId?: string | null;
}

const Episode: React.FC<EpisodeProps> = ({ onBack, broadcastId }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [currentTime, setCurrentTime] = useState(45); // Starting at 00:45 as per screenshot
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Learning Preferences
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [showTranslations, setShowTranslations] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [broadcast, setBroadcast] = useState<Broadcast | null>(null);
  const [translatedScript, setTranslatedScript] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    if (broadcastId) {
      api.getBroadcast(broadcastId).then(setBroadcast);
    }
  }, [broadcastId]);

  const handleTranslate = async () => {
    if (!broadcast?.script) return;
    if (translatedScript) {
      setTranslatedScript(''); // Toggle off
      return;
    }

    setIsTranslating(true);
    const translation = await api.translateText(broadcast.script);
    setTranslatedScript(translation);
    setIsTranslating(false);
  };

  const duration = 180; // 3:00 minutes total

  // Gemini Live References
  const nextStartTimeRef = useRef(0);
  const audioContextsRef = useRef<{ input?: AudioContext; output?: AudioContext }>({});
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  // Simulated Playback Timer
  useEffect(() => {
    if (isPlaying && currentTime < duration) {
      timerRef.current = window.setInterval(() => {
        setCurrentTime(prev => Math.min(prev + (1 * playbackSpeed), duration));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (currentTime >= duration) setIsPlaying(false);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, currentTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const initAudio = useCallback(async () => {
    if (!audioContextsRef.current.input) {
      audioContextsRef.current.input = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    }
    if (!audioContextsRef.current.output) {
      audioContextsRef.current.output = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (!streamRef.current) {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
  }, []);

  const handleMicDown = async () => {
    setIsSyncing(true);
    setTranscription('');
    await initAudio();

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          const inputCtx = audioContextsRef.current.input!;
          const source = inputCtx.createMediaStreamSource(streamRef.current!);
          const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);

          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createPcmBlob(inputData);
            sessionPromise.then(session => {
              if (setIsSyncing) {
                session.sendRealtimeInput({ media: pcmBlob });
              }
            });
          };

          source.connect(scriptProcessor);
          scriptProcessor.connect(inputCtx.destination);
          (sessionRef.current as any) = {
            stop: () => {
              source.disconnect();
              scriptProcessor.disconnect();
            }
          };
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.outputTranscription) {
            setTranscription(prev => prev + message.serverContent?.outputTranscription?.text);
          }
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio) {
            const outCtx = audioContextsRef.current.output!;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
            const source = outCtx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outCtx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }
        },
        onerror: (e) => console.error('Gemini Live Error:', e),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice as any } }
        },
        systemInstruction: `You are a helpful language learning assistant. The user is practicing pronunciation. Listen and give short, encouraging feedback.`,
        outputAudioTranscription: {},
      }
    });

    sessionRef.current = await sessionPromise;
  };

  const handleMicUp = () => {
    setIsSyncing(false);
    if (sessionRef.current) {
      if (sessionRef.current.stop) sessionRef.current.stop();
      if (sessionRef.current.close) sessionRef.current.close();
      sessionRef.current = null;
    }
  };

  const cyclePlaybackSpeed = () => {
    const speeds = [1.0, 1.25, 1.5, 2.0, 0.75];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setPlaybackSpeed(speeds[nextIndex]);
  };

  return (
    <div className={`h-full flex flex-col font-lexend text-slate-800 transition-colors duration-500 ${focusMode ? 'bg-slate-50' : 'bg-bg-light'}`}>
      {/* Header */}
      <header className="flex-none px-6 pt-12 pb-4 flex items-center justify-between z-10 sticky top-0 border-b border-primary-blue/5 bg-inherit/80 backdrop-blur-md">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-primary-blue/10 text-slate-500 transition-colors">
          <span className="material-icons-round text-2xl">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <h1 className="text-sm font-semibold tracking-tight">Episode 4: The Coffee Shop</h1>
          <span className="text-[10px] text-primary-blue font-bold bg-primary-blue/10 px-2 py-0.5 rounded-full mt-1 uppercase tracking-wider">Broadcast Mastery</span>
        </div>
        <button
          onClick={() => setIsSettingsOpen(true)}
          className={`p-2 -mr-2 rounded-full transition-all ${isSettingsOpen ? 'bg-primary-blue text-white shadow-md rotate-90' : 'hover:bg-primary-blue/10 text-slate-500'}`}
        >
          <span className="material-icons-round text-2xl">settings</span>
        </button>
      </header>

      {/* Audio Player */}
      <div className="flex-none px-6 py-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`w-12 h-12 flex-none rounded-full flex items-center justify-center shadow-lg transition-all duration-300 active:scale-90 ${isPlaying ? 'bg-slate-800 text-white' : 'bg-primary-blue text-white shadow-primary-blue/30'}`}
          >
            <span className="material-icons-round text-3xl ml-0.5">{isPlaying ? 'pause' : 'play_arrow'}</span>
          </button>
          <div className="flex-1 flex flex-col justify-center gap-1.5">
            <div className="flex justify-between text-[10px] font-bold text-slate-400">
              <span className={isPlaying ? 'text-primary-blue' : ''}>{formatTime(currentTime)}</span>
              <span>03:00</span>
            </div>
            {/* Waveform Mockup */}
            <div className="h-8 flex items-end justify-between gap-[2px]">
              {[40, 60, 30, 50, 80, 60, 90, 40, 30, 50, 20, 40, 60, 30, 45, 25].map((h, i) => {
                const progress = (currentTime / duration) * 16;
                const isActive = i < progress;
                return (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${isActive ? 'bg-primary-blue' : 'bg-slate-200'} ${isPlaying ? 'animate-waveform-dance' : ''}`}
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 0.05}s`
                    }}
                  />
                );
              })}
            </div>
          </div>
          <button
            onClick={cyclePlaybackSpeed}
            className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-200 active:scale-95 transition-all min-w-[44px]"
          >
            {playbackSpeed.toFixed(1)}x
          </button>
        </div>
      </div>

      {/* Transcript */}
      <main className={`flex-1 overflow-y-auto px-6 py-2 no-scrollbar relative space-y-8 scroll-smooth pb-40 transition-opacity duration-500 ${focusMode && isPlaying ? 'opacity-100' : focusMode ? 'opacity-40' : 'opacity-100'}`}>
        <Transcript hideAnnotations={!showTranslations} />
        {transcription && (
          <div className="mt-8 p-4 bg-primary-blue/5 rounded-xl border border-primary-blue/10 animate-fade-in">
            <p className="text-xs font-bold text-primary-blue uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="material-icons-round text-sm">auto_awesome</span>
              Gemini Feedback ({selectedVoice})
            </p>
            <p className="text-sm italic text-slate-600 leading-relaxed">{transcription}</p>
          </div>
        )}
      </main>

      {/* Bottom Action Area */}
      <div className="flex-none bg-gradient-to-t from-bg-light via-bg-light/95 to-transparent pt-12 pb-8 px-6 z-20 absolute bottom-0 w-full flex flex-col items-center">
        {isSyncing && (
          <div className="mb-4 text-primary-blue text-sm font-semibold uppercase tracking-widest animate-pulse flex items-center gap-2">
            <div className="w-2 h-2 bg-primary-blue rounded-full animate-ping"></div>
            Gemini is Listening...
          </div>
        )}
        <button
          onMouseDown={handleMicDown}
          onMouseUp={handleMicUp}
          onTouchStart={handleMicDown}
          onTouchEnd={handleMicUp}
          className={`w-full max-w-xs group relative touch-manipulation select-none outline-none rounded-full transition-all duration-300 ${isSyncing ? 'animate-active-mic' : ''}`}
        >
          <div className="absolute inset-0 bg-primary-blue rounded-full blur opacity-40 group-hover:opacity-60 transition-opacity"></div>
          <div className={`relative bg-primary-blue active:scale-95 transition-all duration-200 rounded-full h-16 flex items-center justify-center gap-3 shadow-xl border border-white/20`}>
            <span className="material-icons-round text-white text-3xl">{isSyncing ? 'hearing' : 'mic'}</span>
            <span className="text-white font-bold text-lg tracking-wide">
              {isSyncing ? 'Ready to Sync' : 'Hold to Practice'}
            </span>
          </div>
        </button>
        <p className="mt-4 text-[10px] text-slate-400 font-bold text-center uppercase tracking-wide">
          Tap words for meaning • Hold to simulate AI feedback
        </p>
      </div>

      {/* Episode Settings Bottom Sheet */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-[2000] flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setIsSettingsOpen(false)}></div>
          <div className="relative bg-white rounded-t-[2.5rem] p-8 shadow-2xl animate-slide-up">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8"></div>
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="material-icons-round text-primary-blue">tune</span>
              Learning Preferences
            </h3>

            <div className="space-y-6 mb-10">
              {/* Voice Select */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Feedback Voice</label>
                <div className="flex flex-wrap gap-2">
                  {['Zephyr', 'Puck', 'Kore', 'Fenrir'].map(v => (
                    <button
                      key={v}
                      onClick={() => setSelectedVoice(v)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${selectedVoice === v ? 'bg-primary-blue border-primary-blue text-white' : 'bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100'}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className="material-icons-round text-primary-blue">translate</span>
                    <div>
                      <p className="text-sm font-bold text-gray-900">Show Translations</p>
                      <p className="text-[10px] text-gray-500">Tap words to see definitions</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTranslations(!showTranslations)}
                    className={`w-10 h-6 rounded-full relative transition-colors duration-300 ${showTranslations ? 'bg-primary-blue' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all transform ${showTranslations ? 'translate-x-5' : 'translate-x-1'}`}></div>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className="material-icons-round text-primary-blue">visibility_off</span>
                    <div>
                      <p className="text-sm font-bold text-gray-900">Focus Mode</p>
                      <p className="text-[10px] text-gray-500">Hide background UI when playing</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFocusMode(!focusMode)}
                    className={`w-10 h-6 rounded-full relative transition-colors duration-300 ${focusMode ? 'bg-primary-blue' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all transform ${focusMode ? 'translate-x-5' : 'translate-x-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsSettingsOpen(false)}
              className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl active:scale-95 transition-transform shadow-lg"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes waveform-dance {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.7); }
        }
        .animate-waveform-dance {
          animation: waveform-dance 0.6s ease-in-out infinite;
        }
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};

export default Episode;
