
import React, { useState, useRef, useLayoutEffect } from 'react';
import { api } from '../services/api';

interface InteractiveWordProps {
  text: string;
  zh?: string;
  definition?: string;
  example?: string;
  disabled?: boolean;
}

const InteractiveWord: React.FC<InteractiveWordProps> = ({ text, zh, definition, example, disabled }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [vPosition, setVPosition] = useState<'top' | 'bottom'>('top');
  const [hOffset, setHOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<{ zh?: string, definition?: string, example?: string }>({ zh, definition, example });
  const triggerRef = useRef<HTMLSpanElement>(null);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;

    if (!showTooltip && !data.definition) {
      setIsLoading(true);
      setShowTooltip(true); // Show loading state immediately
      const result = await api.defineWord(text);
      if (result) {
        setData(result);
      }
      setIsLoading(false);
    } else {
      setShowTooltip(!showTooltip);
    }
  };

  useLayoutEffect(() => {
    if (showTooltip && triggerRef.current) {
      const container = triggerRef.current.closest('.overflow-y-auto') || document.body;
      const containerRect = container.getBoundingClientRect();
      const triggerRect = triggerRef.current.getBoundingClientRect();

      const tooltipWidth = 210;
      const padding = 20;

      const spaceAbove = triggerRect.top - containerRect.top;
      if (spaceAbove < 180) {
        setVPosition('bottom');
      } else {
        setVPosition('top');
      }

      const triggerCenter = triggerRect.left + triggerRect.width / 2;
      const expectedLeft = triggerCenter - tooltipWidth / 2;
      const expectedRight = triggerCenter + tooltipWidth / 2;

      let offset = 0;
      if (expectedLeft < containerRect.left + padding) {
        offset = (containerRect.left + padding) - expectedLeft;
      } else if (expectedRight > containerRect.right - padding) {
        offset = (containerRect.right - padding) - expectedRight;
      }
      setHOffset(offset);
    } else {
      setHOffset(0);
    }
  }, [showTooltip]);

  if (!disabled) {
    return (
      <span
        ref={triggerRef}
        className={`relative inline-block ${showTooltip ? 'z-[1000]' : 'z-10'}`}
      >
        <span
          onClick={handleClick}
          className={`cursor-pointer transition-all px-0.5 rounded-md hover:text-primary-blue hover:bg-primary-blue/5 ${showTooltip
            ? 'bg-primary-blue text-white shadow-md font-bold hover:text-white hover:bg-primary-blue'
            : ''
            }`}
        >
          {text}
        </span>
        {showTooltip && (
          <>
            <div
              className="fixed inset-0 z-[-1] cursor-default"
              onClick={() => setShowTooltip(false)}
            />
            <div
              className={`absolute left-1/2 bg-slate-900 text-white rounded-2xl p-4 shadow-2xl z-[1100] animate-pop-in
                ${vPosition === 'top' ? 'bottom-full mb-3' : 'top-full mt-3'}
              `}
              style={{
                width: '210px',
                '--h-offset': `${hOffset}px`,
                transform: `translateX(calc(-50% + ${hOffset}px))`,
                pointerEvents: 'auto'
              } as React.CSSProperties}
            >
              {isLoading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="w-4 h-4 rounded-full border-2 border-primary-blue border-r-transparent animate-spin"></div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-bold text-primary-blue text-xs uppercase tracking-wider truncate">
                        {text.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "")}
                      </span>
                      <span className="text-[10px] text-green-400 font-bold">{data.zh}</span>
                    </div>
                    <span className="material-icons-round text-base opacity-70 cursor-pointer hover:text-primary-blue transition-colors ml-2">volume_up</span>
                  </div>
                  <p className="text-[10px] text-slate-300 font-light leading-snug mb-2">
                    {data.definition}
                  </p>
                  {data.example && (
                    <div className="pt-2 border-t border-white/5">
                      <p className="text-[9px] text-slate-400 italic leading-tight">
                        "{data.example}"
                      </p>
                    </div>
                  )}
                </>
              )}
              <div
                className={`absolute left-1/2 border-[6px] border-transparent 
                  ${vPosition === 'top' ? 'top-full border-t-slate-900' : 'bottom-full border-b-slate-900'}
                `}
                style={{
                  transform: `translateX(calc(-50% - ${hOffset}px))`
                }}
              ></div>
            </div>
          </>
        )}
      </span>
    );
  }

  return (
    <span className="cursor-pointer hover:text-primary-blue transition-colors px-0.5 rounded hover:bg-primary-blue/5">
      {text}
    </span>
  );
};

interface TranscriptProps {
  hideAnnotations?: boolean;
  script?: string;
}

const Transcript: React.FC<TranscriptProps> = ({ hideAnnotations = false, script }) => {
  // If no script provided, use default/demo content (fallback)
  if (!script) {
    return (
      <div className="space-y-8 mt-2 relative">
        {/* ... existing demo content ... */}
        <div className="text-slate-400 italic">No script loaded.</div>
      </div>
    );
  }

  // Parse script into paragraphs and words
  const paragraphs = script.split('\n').filter(p => p.trim());

  return (
    <div className="space-y-6 mt-2 relative">
      {paragraphs.map((para, i) => (
        <div key={i} className="text-lg leading-relaxed text-slate-700 font-light flex flex-wrap items-center gap-x-1 gap-y-1">
          {para.split(' ').map((word, j) => (
            <InteractiveWord key={`${i}-${j}`} text={word} disabled={hideAnnotations} />
          ))}
        </div>
      ))}
    </div>

  );
};

export default Transcript;
