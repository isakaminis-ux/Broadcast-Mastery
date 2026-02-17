
import React from 'react';

interface SplashProps {
  onStart: () => void;
}

const Splash: React.FC<SplashProps> = ({ onStart }) => {
  return (
    <div className="h-full bg-white flex flex-col items-center justify-center px-8 text-center animate-fade-in">
      <div className="w-24 h-24 bg-primary-yellow rounded-[2rem] flex items-center justify-center shadow-xl shadow-primary-yellow/20 mb-8 animate-bounce-in">
        <span className="material-icons-round text-gray-900 text-5xl">podcasts</span>
      </div>
      
      <h1 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
        Broadcast<br/>Mastery Lab
      </h1>
      
      <p className="text-gray-500 text-sm leading-relaxed mb-12 max-w-[240px]">
        Master any language by listening to real-world broadcasts.
      </p>
      
      <button 
        onClick={onStart}
        className="w-full py-5 bg-gray-900 text-white rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition-all"
      >
        Get Started
      </button>

      <style>{`
        @keyframes bounce-in {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); opacity: 1; }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        .animate-bounce-in {
          animation: bounce-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
};

export default Splash;
