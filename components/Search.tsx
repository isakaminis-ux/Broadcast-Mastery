
import React, { useState, useEffect, useRef } from 'react';
import { Broadcast } from '../types';

interface SearchProps {
  onClose: () => void;
  onSelectBroadcast: (b: Broadcast) => void;
}

const CATEGORIES = ['Tech', 'Travel', 'Science', 'Ideas', 'Business', 'Culture'];

const ALL_BROADCASTS: Broadcast[] = [
  {
    id: '1',
    source: 'BBC',
    category: 'Tech',
    title: 'Tech News Update',
    duration: '5 min',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBiCkLtbxCGs94q9SggT78obddn6IAfsFkwWGavFaawLH8tFXGSJTJltrDIuHLwEKILHXPD9MFjW_1sd4bsblua7TLikOnx0cl_uKbG1nRTv0NlNqhmW7fqdKgsGsTXFZYlE2K2_-I_4KZR2nhQbY0rzWpd2ZrT1qeAEKeyAWpr4V3JA1J_xP77DvIJVXP-KK8gBKHymQ4Y0lXtdJk_o1oYLZx9NaE3Rw79WodYXwod2utpJVrG9QQZDEvl5pIPIGGKGndvjj_qn0Wt'
  },
  {
    id: '2',
    source: 'CNN',
    category: 'Travel',
    title: 'Global Travel Trends',
    duration: '8 min',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDbAut5Vbt2xOLz4ldnbqirZIN32yi6Kn-kf3Mxz09knP6WifxjrGaRO62M4ohm9phu7q2Bn9FENetme13Qyv-Kfz_CI-25nZi_sI7yKmBS8dsyF4iVEUsldvY2vy4bauihAMbNpWwwR4EbyN97UON1_oMOCTeVcxtWckgf1F8kXzIY5AwiaUWPdxMVLWKbrldol1OJBcXuczD7kTkYCq6HbU053nAM0nYvWxj45AUYq2T0_mha4G4CcDYWGT5wA4mMR-93XidgDr6N'
  },
  {
    id: '3',
    source: 'NPR',
    category: 'Science',
    title: 'Science Friday',
    duration: '12 min',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDI5vtPnFt89jnhqWzzrW8Q4p61hBRz7vvUaTPcANppdwXIX_V2emjAZyL5D6eCxpJgYPrREZua827Wyg_MJkFoowzYOga2qTLzCP8_wD4o8-rvsRbUJX7BWUeGjb_xsqv2EfZiTSM6xyR1FxbYTLtfPiS5WX6QCX2sm0z0mWAjdJ3n5P52zCJVPSRyfzt6XQw2GW0K-iin3FWAhb3Oek8hkLMkaoaJv9rCXrU4kQSB13VwDBipACST_Jrl65zYAhkz0Tjf5u-c_o1d'
  },
  {
    id: '4',
    source: 'TED',
    category: 'Ideas',
    title: 'Ideas Worth Spreading',
    duration: '15 min',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=400'
  }
];

const Search: React.FC<SearchProps> = ({ onClose, onSelectBroadcast }) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [results, setResults] = useState<Broadcast[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    let filtered = ALL_BROADCASTS;
    if (query) {
      filtered = filtered.filter(b => 
        b.title.toLowerCase().includes(query.toLowerCase()) || 
        b.source.toLowerCase().includes(query.toLowerCase())
      );
    }
    if (activeCategory) {
      filtered = filtered.filter(b => b.category === activeCategory);
    }
    setResults(filtered);
  }, [query, activeCategory]);

  return (
    <div className="absolute inset-0 z-[100] flex flex-col pt-12 pb-24 bg-white/80 backdrop-blur-xl animate-fade-in">
      <div className="px-6 space-y-6">
        {/* Search Bar */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <span className="material-icons-round text-slate-400 transition-colors group-focus-within:text-primary-blue">search</span>
          </div>
          <input 
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search episodes, topics, news..."
            className="w-full bg-slate-100/50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:border-primary-blue/30 focus:bg-white transition-all shadow-sm"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-4 flex items-center"
            >
              <span className="material-icons-round text-slate-400 hover:text-slate-600">cancel</span>
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-1">Discover Categories</h3>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${activeCategory === cat ? 'bg-primary-blue border-primary-blue text-white shadow-lg shadow-primary-blue/20 scale-105' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 mt-8 overflow-y-auto px-6 no-scrollbar pb-10">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-1 mb-4">
          {query || activeCategory ? 'Results' : 'Recommended for you'}
        </h3>
        
        <div className="space-y-4">
          {results.length > 0 ? (
            results.map((b, i) => (
              <article 
                key={b.id}
                onClick={() => !b.locked && onSelectBroadcast(b)}
                className={`flex items-center gap-4 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm transition-all animate-slide-up hover:scale-[1.02] active:scale-95 ${b.locked ? 'opacity-60 grayscale' : 'cursor-pointer'}`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden relative flex-none">
                  <img src={b.image} className="w-full h-full object-cover" alt={b.title} />
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                    <span className="material-icons-round text-white text-lg">
                      {b.locked ? 'lock' : 'play_arrow'}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-primary-blue uppercase">{b.source}</span>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="text-[10px] text-slate-400">{b.duration}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 truncate">{b.title}</h4>
                </div>
                {!b.locked && (
                  <span className="material-icons-round text-slate-300">chevron_right</span>
                )}
              </article>
            ))
          ) : (
            <div className="py-20 flex flex-col items-center text-center px-8">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <span className="material-icons-round text-slate-200 text-4xl">search_off</span>
              </div>
              <h4 className="text-slate-400 font-bold text-sm">No results found</h4>
              <p className="text-slate-300 text-xs mt-1">Try searching for keywords like "Tech" or "CNN"</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default Search;
