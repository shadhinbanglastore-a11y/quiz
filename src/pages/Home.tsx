import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { quizService } from '../services/quizService';
import { Category } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Sparkles, 
  ChevronRight, 
  Globe, 
  Layout, 
  Zap, 
  Lightbulb, 
  BookOpen, 
  Dna, 
  Calculator, 
  Clock, 
  Target,
  Play,
  User
} from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';

const Home: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await quizService.getCategories();
        setCategories(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const [selectedPaidQuiz, setSelectedPaidQuiz] = useState<Category | null>(null);

  const handleStartQuiz = (cat: Category) => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    
    if (cat.type === 'paid') {
      setSelectedPaidQuiz(cat);
      return;
    }
    
    navigate(`/quiz/${cat.id}`);
  };

  const confirmPaidQuiz = () => {
    if (selectedPaidQuiz) {
      navigate(`/quiz/${selectedPaidQuiz.id}`);
      setSelectedPaidQuiz(null);
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'book': return <BookOpen className="w-5 h-5" />;
      case 'science': return <Dna className="w-5 h-5" />;
      case 'math': return <Calculator className="w-5 h-5" />;
      case 'globe': return <Globe className="w-5 h-5" />;
      case 'zap': return <Zap className="w-5 h-5" />;
      case 'lightbulb': return <Lightbulb className="w-5 h-5" />;
      default: return <Layout className="w-5 h-5" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-16 pb-20"
    >
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden rounded-[3rem] bg-accent-900 text-white shadow-2xl">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/2 -right-1/4 w-full h-full bg-primary-600/10 rounded-full blur-[120px]"
        />
        
        <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center px-10 md:px-20">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-primary-500 text-[10px] font-black uppercase tracking-widest border border-white/5 backdrop-blur-sm">
              <Sparkles className="w-3 h-3" />
              Smart Learning for Bangladesh
            </div>
            
            <h1 className="text-6xl md:text-7xl font-sans font-bold leading-[1.05] tracking-tight">
              Master Your <br />
              <span className="text-primary-500 italic">Potential</span>
            </h1>
            
            <p className="text-lg text-slate-400 max-w-lg leading-relaxed">
              স্বাগতম স্মার্ট কুইজে! Explore 100+ topics, climb the leaderboard, and transform the way you learn every day.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              {!user ? (
                <button 
                  onClick={() => signInWithGoogle()}
                  className="bg-primary-600 text-white px-10 py-5 rounded-2xl font-bold text-sm tracking-widest uppercase hover:bg-primary-700 transition-all shadow-2xl active:scale-95"
                >
                  Get Started Free
                </button>
              ) : (
                <button 
                  onClick={() => {
                    const firstCat = categories[0]?.id;
                    if (firstCat) navigate(`/quiz/${firstCat}`);
                  }}
                  className="bg-white text-slate-900 px-10 py-5 rounded-2xl font-bold text-sm tracking-widest uppercase hover:bg-slate-100 transition-all shadow-2xl active:scale-95"
                >
                  Quick Start Quiz
                </button>
              )}
              <div className="flex items-center gap-4 px-6 py-2 border border-white/10 rounded-2xl backdrop-blur-sm">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-accent-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Join 5k+ Students</p>
              </div>
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div className="space-y-4 pt-12">
              <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-sm space-y-4">
                <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center">
                  <Target className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold">Daily Goals</h4>
                <p className="text-slate-400 text-sm">Personalized tracks to keep you on track.</p>
              </div>
              <div className="p-8 bg-primary-600 rounded-[2.5rem] space-y-4">
                <h4 className="text-xl font-bold">Live Stats</h4>
                <div className="h-2 w-full bg-white/20 rounded-full">
                  <motion.div animate={{ width: '70%' }} className="h-full bg-white rounded-full" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest">70% Monthly Progress</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-8 bg-slate-800 rounded-[2.5rem] space-y-4">
                <div className="flex justify-between items-start">
                  <Trophy className="w-8 h-8 text-amber-500" />
                  <span className="text-xs font-bold text-slate-500">Global Rank</span>
                </div>
                <h3 className="text-3xl font-bold">#42</h3>
              </div>
              <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-sm space-y-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-primary-500">
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold">Timed Test</h4>
                <p className="text-slate-400 text-sm">Simulate real exam environments.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">একাডেমিক কুইজ</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Explore subjects specifically curated for your level.</p>
          </div>
          <button className="hidden sm:flex items-center gap-2 text-primary-600 font-bold uppercase tracking-widest text-[10px] hover:translate-x-1 transition-transform">
            View All Categories <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-56 bg-slate-100 dark:bg-dark-card rounded-[2rem] animate-pulse" />
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <motion.div
                key={cat.id}
                whileHover={{ y: -8 }}
                className="group p-8 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-[2rem] cursor-pointer hover:shadow-2xl hover:border-primary-600/50 transition-all relative overflow-hidden"
                onClick={() => handleStartQuiz(cat)}
              >
                {cat.banner && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-primary-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
                
                <div className="flex items-start justify-between mb-8">
                  <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-500 overflow-hidden">
                    {cat.logo ? (
                      <img src={cat.logo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      getIcon(cat.icon)
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-full uppercase tracking-widest">
                      {cat.questionCount || 0} Qs
                    </span>
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${cat.type === 'paid' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {cat.type === 'paid' ? `৳${cat.price}` : 'Free'}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">{cat.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{cat.description}</p>
                </div>
                
                <div className="mt-8 flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-600 group-hover:text-primary-600 transition-colors">
                  <span>{cat.type === 'paid' ? 'Unlock Quiz' : 'Start Journey'}</span>
                  <ChevronRight className="w-3 h-3 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white dark:bg-dark-card rounded-[3rem] border border-dashed border-slate-200 dark:border-dark-border">
            <p className="text-slate-400 italic">No academic tracks found yet.</p>
          </div>
        )}
      </section>

      {/* Payment Modal Simulation */}
      <AnimatePresence>
        {selectedPaidQuiz && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPaidQuiz(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm shadow-2xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white dark:bg-dark-card w-full max-w-md rounded-[2.5rem] p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] text-center space-y-6"
            >
              <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600 mx-auto">
                <Target className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Premium Content</h3>
                <p className="text-slate-500 text-sm">You are unlocking <b>{selectedPaidQuiz.name}</b></p>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-200 dark:border-dark-border">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Access Fee</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">৳{selectedPaidQuiz.price}</p>
              </div>
              <div className="flex gap-4 pt-4">
                 <button onClick={confirmPaidQuiz} className="flex-1 btn-primary py-4 rounded-xl">Confirm & Pay</button>
                 <button onClick={() => setSelectedPaidQuiz(null)} className="flex-1 bg-slate-100 dark:bg-slate-800 font-bold py-4 rounded-xl">Cancel</button>
              </div>
              <p className="text-[10px] text-slate-400">Secure simulated transaction processing powered by Smart Pay (Mockup)</p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* International Style: Global Scholars Section */}
      <section className="py-20 bg-slate-900 rounded-[3rem] overflow-hidden relative">
        <div className="absolute top-0 right-0 w-full h-full bg-primary-600/5 opacity-20 pointer-events-none" />
        <div className="relative z-10 px-10 md:px-20 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-primary-500 text-[10px] font-black uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/5">Recognition Program</span>
            <h2 className="text-4xl md:text-5xl font-sans font-bold text-white mt-4 tracking-tight leading-tight">Meet Our <span className="text-primary-600 italic">Distinguished Scholars</span> from across Bangladesh</h2>
            <p className="text-slate-400 mt-6 leading-relaxed max-w-md">Our leaderboard isn't just about scores; it's about the grit, curiosity, and persistence of students from all 64 districts reaching for excellence.</p>
            <div className="flex gap-4 mt-10">
               <button onClick={() => navigate('/leaderboard')} className="btn-primary py-5 px-10 rounded-2xl">View Hall of Fame</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <motion.div 
                key={i} 
                whileHover={{ scale: 1.05 }}
                className="aspect-square bg-white/5 border border-white/10 rounded-[2.5rem] p-6 flex flex-col items-center justify-center text-center gap-4 group"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-primary-500 group-hover:bg-primary-600 group-hover:text-white transition-all">
                  <User className="w-8 h-8" />
                </div>
                <div>
                   <h4 className="text-white font-bold text-sm">Scholar Full Name</h4>
                   <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest mt-1">District: Dhaka</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card-geometric p-8 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Global Rank</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">#42</h3>
          </div>
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center text-amber-500">
            <Trophy className="w-6 h-6" />
          </div>
        </div>

        <div className="card-geometric p-8 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Learning</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">76%</h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-500">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        <div className="card-geometric p-8 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Streak</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">12 Days</h3>
          </div>
          <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center text-green-500">
            <Play className="w-6 h-6" />
          </div>
        </div>

        <div className="card-geometric p-8 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Community</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">+5k</h3>
          </div>
          <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
            <Globe className="w-6 h-6" />
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default Home;
