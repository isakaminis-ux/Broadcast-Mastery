
import React, { useState } from 'react';
import Home from './components/Home';
import Episode from './components/Episode';
import Profile from './components/Profile';
import Splash from './components/Splash';
import Search from './components/Search';
import { AppScreen } from './types';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.WELCOME);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [userName, setUserName] = useState('Learner Name');
  const [userAvatar, setUserAvatar] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuC6ndidxF7Mfls2Hac_nBfrPwLOE5-AJBjoghr9vzz4h9wWw1AbsOCGCtX5qUAV4ZFNfFbTwO1YiWFMf-M9g3aZxBjF3mo13PFrmr20r7g3VSsl3YidqBicbk7qirBtntZNsfstCdzHWTh1Mxi63Dm2xtl20uIUspe2kVGTzEvXmURtXKuTcEZJXKfX5orYJI3v1tve69yKedWHhYOQpNT97C4dLMdveSQjSLlW6TCu1QernBMW5ZnrRHlRUm6cg6DqEWg43zSiknwn');
  const [selectedBroadcastId, setSelectedBroadcastId] = useState<string | null>(null);

  const navigateTo = (screen: AppScreen, broadcastId?: string) => {
    if (broadcastId) setSelectedBroadcastId(broadcastId);
    setCurrentScreen(screen);
    setIsSearchOpen(false);
  };

  // Show bottom nav only on main authenticated screens
  const showNav = currentScreen === AppScreen.HOME || currentScreen === AppScreen.PROFILE;

  return (
    <div className="min-h-screen flex justify-center items-center py-4 sm:py-10 bg-slate-200">
      {/* Mobile Device Frame */}
      <div className="w-full max-w-[375px] h-[812px] bg-bg-light dark:bg-bg-dark sm:rounded-3xl shadow-2xl overflow-hidden relative border-[8px] border-gray-900 dark:border-gray-800 box-content">

        {/* Render Screens */}
        <div className="h-full relative overflow-hidden">
          {currentScreen === AppScreen.WELCOME && (
            <Splash onStart={() => navigateTo(AppScreen.HOME)} />
          )}
          {currentScreen === AppScreen.HOME && (
            <Home
              name={userName}
              avatar={userAvatar}
              onSelectBroadcast={(b) => navigateTo(AppScreen.EPISODE, b.id)}
            />
          )}
          {currentScreen === AppScreen.EPISODE && (
            <Episode
              broadcastId={selectedBroadcastId}
              onBack={() => navigateTo(AppScreen.HOME)}
            />
          )}
          {currentScreen === AppScreen.PROFILE && (
            <Profile
              name={userName}
              avatar={userAvatar}
              setName={setUserName}
              setAvatar={setUserAvatar}
              onSignOut={() => navigateTo(AppScreen.WELCOME)}
            />
          )}

          {/* Search Overlay */}
          {isSearchOpen && (
            <Search
              onClose={() => setIsSearchOpen(false)}
              onSelectBroadcast={() => navigateTo(AppScreen.EPISODE)}
            />
          )}
        </div>

        {/* Persistent Bottom Nav */}
        {showNav && (
          <nav className="absolute bottom-0 w-full bg-white/95 backdrop-blur-md border-t border-gray-100 h-[84px] pb-6 pt-3 px-12 flex justify-between items-center z-30 animate-fade-in">
            <button
              className={`flex flex-col items-center gap-1 transition-colors ${currentScreen === AppScreen.HOME ? 'text-primary-blue' : 'text-gray-400'}`}
              onClick={() => navigateTo(AppScreen.HOME)}
            >
              <span className="material-icons-round text-[28px]">home</span>
              <span className="text-[10px] font-semibold tracking-wide">Home</span>
            </button>
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`relative -top-6 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transform active:scale-95 transition-all ${isSearchOpen ? 'bg-primary-blue text-white rotate-90 shadow-primary-blue/30' : 'bg-gray-900 text-white'}`}
            >
              <span className="material-icons-round text-xl">{isSearchOpen ? 'close' : 'search'}</span>
            </button>
            <button
              className={`flex flex-col items-center gap-1 transition-colors ${currentScreen === AppScreen.PROFILE ? 'text-primary-blue' : 'text-gray-400'}`}
              onClick={() => navigateTo(AppScreen.PROFILE)}
            >
              <span className="material-icons-round text-[28px]">person_outline</span>
              <span className="text-[10px] font-medium tracking-wide">Profile</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};

export default App;
