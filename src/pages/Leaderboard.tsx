import React, { useEffect, useState } from 'react';
import { quizService } from '../services/quizService';
import { LeaderboardEntry } from '../types';
import { motion } from 'motion/react';
import { Trophy, Medal, Crown, Star, Search, User } from 'lucide-react';

const Leaderboard: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const data = await quizService.getLeaderboard(20);
      setEntries(data);
      setLoading(false);
    };
    fetchLeaderboard();
  }, []);

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1: return { bg: "bg-primary-50 dark:bg-primary-900/20", text: "text-primary-600 dark:text-primary-400", icon: <Crown className="w-5 h-5" /> };
      case 2: return { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-400 dark:text-slate-500", icon: <Medal className="w-5 h-5" /> };
      case 3: return { bg: "bg-amber-50 dark:bg-amber-900/20", text: "text-amber-600 dark:text-amber-400", icon: <Medal className="w-5 h-5" /> };
      default: return { bg: "bg-slate-50 dark:bg-slate-800/50", text: "text-slate-400 dark:text-slate-500", icon: <Star className="w-4 h-4 opacity-30" /> };
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-12 pb-20"
    >
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-[10px] font-black uppercase tracking-widest border border-primary-100 dark:border-primary-900/30">
          <Trophy className="w-3 h-3" />
          Weekly Ranking
        </div>
        <h1 className="text-5xl font-sans font-bold text-slate-900 dark:text-white tracking-tight">লিডারবোর্ড</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">The brightest minds in Bangladesh, sorted by total achievement and knowledge.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-dark-card rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : entries.length > 0 ? (
        <div className="bg-white dark:bg-dark-card rounded-[2rem] border border-slate-200 dark:border-dark-border shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-dark-border">
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rank</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student</th>
                  <th className="px-8 py-5 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Pts</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => {
                  const style = getRankStyle(idx + 1);
                  return (
                    <motion.tr 
                      key={entry.userId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group border-b border-slate-50 dark:border-dark-border last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-default"
                    >
                      <td className="px-8 py-5">
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold text-lg ${style.bg} ${style.text}`}>
                          {idx < 3 ? style.icon : idx + 1}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          {entry.photoURL ? (
                            <img src={entry.photoURL} alt="" className="w-9 h-9 rounded-full border border-slate-200 dark:border-dark-border shadow-sm" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-dark-border flex items-center justify-center">
                               <User className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors tracking-tight">
                              {entry.displayName}
                            </p>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">
                              {entry.district || 'Explorer'} • Bangladesh
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <span className="text-xl font-mono font-bold text-primary-600 dark:text-primary-400">{entry.totalScore.toLocaleString()} XP</span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-dark-card rounded-[2rem] border border-dashed border-slate-200 dark:border-dark-border">
          <p className="text-slate-400 italic font-medium">No explorers have claimed a spot on the leaderboard yet.</p>
        </div>
      )}
    </motion.div>
  );
};

export default Leaderboard;
