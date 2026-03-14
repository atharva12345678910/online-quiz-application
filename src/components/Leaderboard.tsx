import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { LeaderboardEntry, CATEGORIES } from '../types';
import { Trophy, Medal, User, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('All');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'leaderboard'),
          orderBy('score', 'desc'),
          orderBy('timestamp', 'desc'),
          limit(20)
        );
        const querySnapshot = await getDocs(q);
        const fetchedEntries = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as LeaderboardEntry[];
        
        setEntries(fetchedEntries);
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const filteredEntries = filter === 'All' 
    ? entries 
    : entries.filter(e => e.category === filter);

  const top10 = filteredEntries.slice(0, 10);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black tracking-tight">Global Leaderboard</h2>
        <p className="text-slate-500">The best of the best. Can you make it to the top?</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <button 
          onClick={() => setFilter('All')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filter === 'All' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
        >
          All Categories
        </button>
        {CATEGORIES.map(cat => (
          <button 
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filter === cat ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="glass rounded-3xl overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : top10.length === 0 ? (
          <div className="p-20 text-center text-slate-500">
            No entries found for this category yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {top10.map((entry, index) => (
              <motion.div 
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-4 p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="w-10 flex justify-center">
                  {index === 0 ? <Trophy className="text-yellow-500 w-6 h-6" /> :
                   index === 1 ? <Medal className="text-slate-400 w-6 h-6" /> :
                   index === 2 ? <Medal className="text-amber-600 w-6 h-6" /> :
                   <span className="text-slate-400 font-bold">{index + 1}</span>}
                </div>
                
                <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-full">
                  <User className="w-5 h-5 text-slate-400" />
                </div>
                
                <div className="flex-1">
                  <h4 className="font-bold">{entry.username}</h4>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded uppercase font-bold text-[10px] tracking-wider">
                      {entry.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {entry.timestamp?.toDate().toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-black text-primary">{entry.score}%</div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Score</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
