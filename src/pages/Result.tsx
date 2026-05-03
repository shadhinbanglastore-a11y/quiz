import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Trophy, Home, RotateCcw, Share2, Medal, Star } from 'lucide-react';

const Result: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { score, total, categoryId } = location.state || { score: 0, total: 0, categoryId: '' };

  const percentage = total > 0 ? (score / (total * 10)) * 100 : 0;
  
  const getMessage = () => {
    if (percentage >= 80) return { title: "Extraordinary!", sub: "You're a true scholar! Keep leading the way.", icon: <Trophy className="w-16 h-16 text-amber-400" /> };
    if (percentage >= 50) return { title: "Great Job!", sub: "You've got a strong foundation. Keep practicing!", icon: <Medal className="w-16 h-16 text-slate-400" /> };
    return { title: "Keep Learning", sub: "Every expert was once a beginner. Try again!", icon: <Star className="w-16 h-16 text-primary-400" /> };
  };

  const message = getMessage();

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-dark-card rounded-[2rem] border border-slate-200 dark:border-dark-border shadow-2xl overflow-hidden"
      >
        {/* Header with Background */}
        <div className="bg-accent-900 p-12 text-center text-white relative overflow-hidden">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -top-20 -right-20 w-80 h-80 bg-primary-600 rounded-full blur-3xl opacity-20"
          />
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="bg-white/10 p-5 rounded-2xl mb-6 backdrop-blur-sm border border-white/10">
              {message.icon}
            </div>
            <h1 className="text-4xl font-sans font-bold mb-2 tracking-tight">{message.title}</h1>
            <p className="text-slate-400 text-sm max-w-sm mx-auto">{message.sub}</p>
          </motion.div>
        </div>

        {/* Stats Section */}
        <div className="p-10 space-y-10">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-dark-border text-center">
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Final Score</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{score} XP</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-dark-border text-center">
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Accuracy</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{Math.round(percentage)}%</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-center font-bold text-slate-400 uppercase text-[10px] tracking-[0.2em]">Next Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => navigate(`/quiz/${categoryId}`)}
                className="btn-primary py-4 font-bold text-sm tracking-widest uppercase shadow-lg active:scale-95 flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
              <button 
                className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 py-4 rounded-xl font-bold text-sm tracking-widest uppercase hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Smart Quiz BD',
                      text: `I just scored ${score} pts on the Smart Quiz BD challenge! Can you beat me?`,
                      url: window.location.origin,
                    });
                  }
                }}
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
            <Link 
              to="/"
              className="flex items-center justify-center gap-2 w-full py-4 text-slate-400 font-bold text-[10px] uppercase tracking-widest hover:text-primary-600 transition-colors"
            >
              <Home className="w-4 h-4" />
              Return Home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Result;
