
import React, { useState, useRef } from 'react';

const LANGUAGES = [
  { id: 'en', name: 'English (US)', flag: '🇺🇸' },
  { id: 'es', name: 'Spanish', flag: '🇪🇸' },
  { id: 'fr', name: 'French', flag: '🇫🇷' },
  { id: 'de', name: 'German', flag: '🇩🇪' },
  { id: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { id: 'jp', name: 'Japanese', flag: '🇯🇵' },
  { id: 'ko', name: 'Korean', flag: '🇰🇷' },
];

interface ProfileProps {
  name: string;
  avatar: string;
  setName: (name: string) => void;
  setAvatar: (avatar: string) => void;
  onSignOut?: () => void;
}

type StatType = 'streak' | 'clips' | 'words' | null;

const Profile: React.FC<ProfileProps> = ({ name, avatar, setName, setAvatar, onSignOut }) => {
  const [targetLanguage, setTargetLanguage] = useState('English (US)');
  const [isEditingName, setIsEditingName] = useState(false);
  const [isLanguagePickerOpen, setIsLanguagePickerOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [activeStatModal, setActiveStatModal] = useState<StatType>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNameEdit = () => {
    setIsEditingName(true);
    setTimeout(() => nameInputRef.current?.focus(), 0);
  };

  const handleNameSave = () => {
    setIsEditingName(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleNameSave();
  };

  const selectLanguage = (langName: string) => {
    setTargetLanguage(langName);
    setIsLanguagePickerOpen(false);
  };

  // Helper to render stat modals
  const renderStatModal = () => {
    if (!activeStatModal) return null;

    const content = {
      streak: {
        title: 'Learning Streak',
        icon: 'bolt',
        color: 'text-primary-yellow',
        body: (
          <div className="space-y-6">
            <p className="text-gray-500 text-sm text-left">You've learned for 5 days in a row! Keep the flame alive.</p>
            <div className="grid grid-cols-7 gap-2">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-400">{day}</span>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${i < 5 ? 'bg-primary-yellow/10 border-primary-yellow' : 'bg-gray-50 border-gray-100'}`}>
                    {i < 5 ? (
                      <span className="material-icons-round text-primary-yellow text-xl">check</span>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-200"></span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      },
      clips: {
        title: 'Recent Clips',
        icon: 'headphones',
        color: 'text-primary-blue',
        body: (
          <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar">
            {[
              { title: 'Tech News Update', source: 'BBC', date: 'Today' },
              { title: 'Global Travel Trends', source: 'CNN', date: 'Yesterday' },
              { title: 'Science Friday', source: 'NPR', date: '2 days ago' },
              { title: 'Morning Briefing', source: 'NYT', date: 'Oct 20' }
            ].map((clip, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="text-left">
                  <h4 className="text-sm font-bold text-gray-900 truncate max-w-[160px]">{clip.title}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">{clip.source} • {clip.date}</p>
                </div>
                <span className="material-icons-round text-primary-blue">play_circle</span>
              </div>
            ))}
          </div>
        )
      },
      words: {
        title: 'Vocabulary',
        icon: 'auto_stories',
        color: 'text-green-500',
        body: (
          <div className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar">
            {[
              { 
                word: 'Almond', 
                zh: '杏仁', 
                def: 'A nut with a hard shell.', 
                example: 'I\'ll have a large iced latte with almond milk, please.' 
              },
              { 
                word: 'Allergic', 
                zh: '过敏的', 
                def: 'Having a reaction to something.', 
                example: 'I am allergic to dairy, so I need a substitute.' 
              },
              { 
                word: 'Substitute', 
                zh: '代替', 
                def: 'To act in place of another.', 
                example: 'We can substitute it in any drink for fifty cents extra.' 
              },
              { 
                word: 'Muffin', 
                zh: '玛芬', 
                def: 'A small domed cake.', 
                example: 'Can I get a blueberry muffin with my coffee?' 
              }
            ].map((item, i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-left space-y-1">
                <div className="flex items-baseline justify-between">
                  <h4 className="text-sm font-bold text-gray-900">{item.word}</h4>
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-1.5 py-0.5 rounded">{item.zh}</span>
                </div>
                <p className="text-[11px] text-gray-400 italic leading-snug">{item.def}</p>
                <div className="pt-1.5 border-t border-gray-200 mt-1.5">
                  <p className="text-[10px] text-gray-600 font-medium leading-relaxed">
                    <span className="material-icons-round text-[10px] mr-1 inline-block align-middle text-gray-400">format_quote</span>
                    {item.example}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )
      }
    };

    const active = content[activeStatModal];

    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
        <div 
          className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in" 
          onClick={() => setActiveStatModal(null)}
        ></div>
        <div className="relative bg-white rounded-3xl p-8 shadow-2xl animate-pop-in w-full max-w-[340px]">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-gray-50 ${active.color}`}>
            <span className="material-icons-round text-3xl">{active.icon}</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2 text-left">{active.title}</h3>
          <div className="mb-8">
            {active.body}
          </div>
          <button 
            onClick={() => setActiveStatModal(null)}
            className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl active:scale-95 transition-all shadow-lg"
          >
            Got it
          </button>
        </div>
      </div>
    );
  };

  return (
    <main className="h-full overflow-y-auto no-scrollbar pt-12 pb-24 px-6 bg-bg-light relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange}
      />

      {/* Header */}
      <header className="flex flex-col items-center mb-10">
        <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
          <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden ring-4 ring-primary-yellow shadow-xl mb-4 transition-transform active:scale-95">
            <img 
              alt="User avatar" 
              src={avatar} 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="absolute bottom-4 right-0 w-8 h-8 bg-primary-blue rounded-full border-2 border-white flex items-center justify-center shadow-md">
            <span className="material-icons-round text-white text-base">photo_camera</span>
          </div>
        </div>

        <div className="flex flex-col items-center w-full">
          {isEditingName ? (
            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-primary-blue/30 shadow-sm animate-fade-in w-full max-w-[200px]">
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={handleKeyDown}
                className="w-full text-center text-lg font-bold text-gray-900 border-none p-0 focus:ring-0"
              />
              <button onClick={handleNameSave} className="text-primary-blue">
                <span className="material-icons-round text-xl">check_circle</span>
              </button>
            </div>
          ) : (
            <div 
              className="flex items-center gap-2 cursor-pointer hover:bg-black/5 px-3 py-1 rounded-lg transition-colors group"
              onClick={handleNameEdit}
            >
              <h1 className="text-xl font-bold text-gray-900">{name}</h1>
              <span className="material-icons-round text-gray-300 group-hover:text-primary-blue text-lg transition-colors">edit</span>
            </div>
          )}
        </div>
      </header>

      {/* Stats Grid */}
      <section className="grid grid-cols-3 gap-3 mb-10">
        <button 
          onClick={() => setActiveStatModal('streak')}
          className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center active:scale-95 transition-transform"
        >
          <span className="material-icons-round text-primary-yellow text-xl mb-1">bolt</span>
          <span className="text-lg font-bold">5</span>
          <span className="text-[10px] text-gray-400 font-medium uppercase">Streak</span>
        </button>
        <button 
          onClick={() => setActiveStatModal('clips')}
          className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center active:scale-95 transition-transform"
        >
          <span className="material-icons-round text-primary-blue text-xl mb-1">headphones</span>
          <span className="text-lg font-bold">124</span>
          <span className="text-[10px] text-gray-400 font-medium uppercase">Clips</span>
        </button>
        <button 
          onClick={() => setActiveStatModal('words')}
          className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center active:scale-95 transition-transform"
        >
          <span className="material-icons-round text-green-500 text-xl mb-1">auto_stories</span>
          <span className="text-lg font-bold">482</span>
          <span className="text-[10px] text-gray-400 font-medium uppercase">Words</span>
        </button>
      </section>

      {/* Settings Sections */}
      <div className="space-y-6">
        <section>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 px-1">Learning</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <button 
              onClick={() => setIsLanguagePickerOpen(true)}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <span className="material-icons-round text-gray-400 group-hover:text-primary-blue transition-colors">translate</span>
                <span className="text-sm font-semibold">Target Language</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-sm text-primary-blue font-bold">{targetLanguage}</span>
                <span className="material-icons-round text-gray-300 text-sm">chevron_right</span>
              </div>
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 px-1">Account</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <button 
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-50"
            >
              <div className="flex items-center gap-3">
                <span className="material-icons-round text-gray-400">notifications_none</span>
                <span className="text-sm font-semibold">Notifications</span>
              </div>
              <div className={`w-10 h-6 rounded-full relative transition-colors duration-300 ${notificationsEnabled ? 'bg-primary-yellow' : 'bg-gray-200'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 transform ${notificationsEnabled ? 'translate-x-5' : 'translate-x-1'}`}></div>
              </div>
            </button>
            <button 
              onClick={() => setShowSignOutModal(true)}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-red-500"
            >
              <div className="flex items-center gap-3">
                <span className="material-icons-round">logout</span>
                <span className="text-sm font-semibold">Sign Out</span>
              </div>
            </button>
          </div>
        </section>
      </div>

      {/* Modals Container */}
      {renderStatModal()}

      {/* Language Picker Bottom Sheet */}
      {isLanguagePickerOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setIsLanguagePickerOpen(false)}></div>
          <div className="relative bg-white rounded-t-[2.5rem] p-8 shadow-2xl animate-slide-up max-h-[70%] overflow-y-auto">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8"></div>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Select Language</h3>
            <div className="space-y-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => selectLanguage(lang.name)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                    targetLanguage === lang.name ? 'bg-primary-blue/10 border-2 border-primary-blue' : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{lang.flag}</span>
                    <span className={`font-semibold ${targetLanguage === lang.name ? 'text-primary-blue' : 'text-gray-700'}`}>
                      {lang.name}
                    </span>
                  </div>
                  {targetLanguage === lang.name && <span className="material-icons-round text-primary-blue">check_circle</span>}
                </button>
              ))}
            </div>
            <button onClick={() => setIsLanguagePickerOpen(false)} className="w-full mt-6 py-4 bg-gray-900 text-white font-bold rounded-2xl active:scale-95 transition-transform">Cancel</button>
          </div>
        </div>
      )}

      {/* Sign Out Confirmation Modal */}
      {showSignOutModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in" onClick={() => setShowSignOutModal(false)}></div>
          <div className="relative bg-white rounded-3xl p-8 shadow-2xl animate-pop-in w-full text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-icons-round text-3xl">logout</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Sign Out?</h3>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Are you sure you want to sign out? You'll need to log in again to sync your progress.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => onSignOut?.()}
                className="w-full py-4 bg-red-500 text-white font-bold rounded-2xl active:scale-95 transition-all"
              >
                Yes, Sign Out
              </button>
              <button 
                onClick={() => setShowSignOutModal(false)}
                className="w-full py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl active:scale-95 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pop-in { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
        .animate-pop-in { animation: pop-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
      `}</style>
    </main>
  );
};

export default Profile;
