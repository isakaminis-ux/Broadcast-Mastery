
import React, { useState, useEffect } from 'react';
import { Broadcast } from '../types';
import { api } from '../services/api';

interface HomeProps {
  name: string;
  avatar: string;
  onSelectBroadcast: (b: Broadcast) => void;
}

const Home: React.FC<HomeProps> = ({ name, avatar, onSelectBroadcast }) => {
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isViewAll, setIsViewAll] = useState(false);

  useEffect(() => {
    const loadBroadcasts = async () => {
      setIsLoading(true);
      try {
        const data = await api.getBroadcasts();
        setBroadcasts(data);
      } catch (error) {
        console.error('Failed to load broadcasts', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadBroadcasts();
  }, []);

  // Render a broadcast card
  const renderBroadcastCard = (broadcast: Broadcast) => (
    <article
      key={broadcast.id}
      onClick={() => !broadcast.locked && onSelectBroadcast(broadcast)}
      className={`bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 group transition-all cursor-pointer ${broadcast.locked ? 'opacity-60 cursor-not-allowed' : 'hover:border-primary-yellow/50'}`}
    >
      <div className="w-16 h-16 shrink-0 rounded-lg bg-gray-100 overflow-hidden relative">
        <img alt={broadcast.title} src={broadcast.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
          <span className="material-icons-round text-white text-xl drop-shadow-md">
            {broadcast.locked ? 'lock' : 'play_arrow'}
          </span>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 uppercase tracking-wide">
            {broadcast.source}
          </span>
          <span className="text-xs text-gray-400">{broadcast.category}</span>
        </div>
        <h3 className="text-base font-bold text-gray-900 truncate">{broadcast.title}</h3>
        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
          <span className="material-icons-round text-[12px]">schedule</span> {broadcast.duration}
        </p>
      </div>
      {!broadcast.locked && (
        <button className="w-10 h-10 rounded-full bg-primary-yellow text-gray-900 flex items-center justify-center shadow-sm shrink-0 active:scale-95 group-hover:scale-110 transition-all">
          <span className="material-icons-round text-xl ml-0.5">play_arrow</span>
        </button>
      )}
    </article>
  );

  if (isViewAll) {
    return (
      <main className="h-full overflow-y-auto no-scrollbar pt-12 pb-24 px-6 bg-bg-light animate-fade-in">
        <header className="mb-8 flex items-center gap-4">
          <button
            onClick={() => setIsViewAll(false)}
            className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-gray-600 active:scale-95 transition-transform"
          >
            <span className="material-icons-round">arrow_back</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">All Broadcasts</h1>
        </header>

        <div className="space-y-4">
          {isLoading ? (
            <p className="text-center text-gray-500">Loading broadcasts...</p>
          ) : (
            broadcasts.map(renderBroadcastCard)
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="h-full overflow-y-auto no-scrollbar pt-12 pb-24 px-6 bg-bg-light animate-fade-in">
      {/* Header */}
      <header className="mb-8 flex justify-between items-end">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">Thursday, Oct 24</p>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Hi, {name}</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden ring-2 ring-primary-yellow/50 shadow-md">
          <img alt="User profile" src={avatar} className="w-full h-full object-cover" />
        </div>
      </header>

      {/* Daily Goal */}
      <section className="mb-10 bg-white p-5 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base font-semibold">Daily Goal</h2>
          <span className="text-sm font-bold text-gray-500">1/3 clips</span>
        </div>
        <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary-yellow w-1/3 rounded-full transition-all duration-1000"></div>
        </div>
        <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
          <span className="material-icons-round text-sm text-primary-yellow">bolt</span>
          Keep going! You're on a 5-day streak.
        </p>
      </section>

      {/* Broadcast List */}
      <section>
        <div className="flex justify-between items-baseline mb-4">
          <h2 className="text-lg font-bold">Today's Broadcasts</h2>
          <button
            onClick={() => setIsViewAll(true)}
            className="text-xs font-semibold text-primary-blue hover:underline bg-primary-blue/5 px-3 py-1 rounded-full transition-all"
          >
            View All
          </button>
        </div>
        <div className="space-y-4">
          {isLoading ? (
            <p className="text-center text-gray-500 py-4">Loading broadcasts...</p>
          ) : broadcasts.length > 0 ? (
            broadcasts.slice(0, 3).map(renderBroadcastCard)
          ) : (
            <p className="text-center text-gray-500 py-4">No broadcasts found. Please ensure backend is running.</p>
          )}
        </div>
      </section>

      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </main>
  );
};

export default Home;
