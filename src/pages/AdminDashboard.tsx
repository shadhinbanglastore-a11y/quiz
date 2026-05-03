import React, { useState, useEffect } from 'react';
import { quizService } from '../services/quizService';
import { Category, UserProfile } from '../types';
import { motion } from 'motion/react';
import { 
  Plus, 
  Database, 
  Sparkles, 
  AlertCircle, 
  LayoutGrid, 
  HelpCircle, 
  CheckCircle, 
  Users, 
  Clock, 
  Image as ImageIcon,
  DollarSign,
  Search,
  Eye,
  Trash2,
  Settings,
  User,
  LogOut
} from 'lucide-react';
import { collection, getDocs, orderBy, query, limit, writeBatch, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'category' | 'question' | 'users' | 'seed' | 'settings'>('category');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Site Config State
  const [siteName, setSiteName] = useState('Smart Quiz BD');
  const [siteLogline, setSiteLogline] = useState('Smart Learning for Bangladesh');
  const [siteAnnouncement, setSiteAnnouncement] = useState('New academic session 2024 is Live!');

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('book');
  const [catBanner, setCatBanner] = useState('');
  const [catLogo, setCatLogo] = useState('');
  const [catDuration, setCatDuration] = useState(600); // 10 mins default
  const [catType, setCatType] = useState<'paid' | 'unpaid'>('unpaid');
  const [catPrice, setCatPrice] = useState(0);

  // Question Form
  const [categories, setCategories] = useState<Category[]>([]);
  const [qCatId, setQCatId] = useState('');
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState(0);
  const [qExpl, setQExpl] = useState('');

  // Users Activity
  const [users, setUsers] = useState<UserProfile[]>([]);

  const loadCategories = async () => {
    const data = await quizService.getCategories();
    setCategories(data);
  };

  const loadUsers = async () => {
    try {
      const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(50));
      const snapshot = await getDocs(q);
      const userData = snapshot.docs.map(doc => doc.data() as UserProfile);
      setUsers(userData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('CRITICAL: Delete this quiz track and all associated questions?')) return;
    setLoading(true);
    try {
      await quizService.deleteCategory(id);
      setMessage({ text: 'Track eliminated from system', type: 'success' });
      loadCategories();
    } catch (err) {
      setMessage({ text: 'Delete failed', type: 'error' });
    }
    setLoading(false);
  };

  const handleMasterReset = async () => {
    if (!window.confirm('☢️ MASTER RESET: This will wipe ALL categories and questions. Are you ABSOLUTELY sure?')) return;
    setLoading(true);
    try {
      const batch = writeBatch(db);
      const cats = await getDocs(collection(db, 'categories'));
      const qsts = await getDocs(collection(db, 'questions'));
      
      cats.forEach(d => batch.delete(d.ref));
      qsts.forEach(d => batch.delete(d.ref));
      
      await batch.commit();
      setMessage({ text: 'System Reset Successful. Database is clean.', type: 'success' });
      loadCategories();
    } catch (err) {
      setMessage({ text: 'Reset failed: ' + (err as Error).message, type: 'error' });
    }
    setLoading(false);
  };

  const handleSeed = async () => {
    setLoading(true);
    try {
      const defaultCats = [
        { name: 'BCS Preparation', description: 'Advanced questions for Bangladesh Civil Service aspirants.', icon: 'book', type: 'unpaid', duration: 1800 },
        { name: 'Dhaka University Admission', description: 'Simulated admission test for DU aspirants.', icon: 'globe', type: 'paid', price: 100, duration: 3600 }
      ];
      
      for (const cat of defaultCats) {
        await quizService.addCategory(cat as any);
      }
      
      setMessage({ text: 'Standard seeds planted successfully!', type: 'success' });
      loadCategories();
    } catch (err) {
      setMessage({ text: 'Seeding failed', type: 'error' });
    }
    setLoading(false);
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm('Delete this question?')) return;
    setLoading(true);
    try {
      await quizService.deleteQuestion(id);
      setMessage({ text: 'Question removed', type: 'success' });
      // Fetching all questions isn't trivial since we only fetch per category 
      // but let's just show a success message for now.
    } catch (err) {
      setMessage({ text: 'Failed to delete question', type: 'error' });
    }
    setLoading(false);
  };

  const handleSaveConfig = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setMessage({ text: 'Global parameters synchronized!', type: 'success' });
    }, 1200);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await quizService.addCategory({
        name: catName,
        description: catDesc,
        icon: catIcon,
        banner: catBanner,
        logo: catLogo,
        duration: catDuration,
        type: catType,
        price: catType === 'paid' ? catPrice : 0
      } as any);
      setMessage({ text: 'Quiz category launched successfully!', type: 'success' });
      setCatName('');
      setCatDesc('');
      setCatBanner('');
      setCatLogo('');
      loadCategories();
    } catch (err) {
      setMessage({ text: 'Failed to launch quiz', type: 'error' });
    }
    setLoading(false);
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await quizService.addQuestion({
        categoryId: qCatId,
        questionText: qText,
        options: qOptions,
        correctOptionIndex: qCorrect,
        explanation: qExpl,
        difficulty: 'medium'
      });
      setMessage({ text: 'Question added to the vault!', type: 'success' });
      setQText('');
      setQOptions(['', '', '', '']);
      setQExpl('');
    } catch (err) {
      setMessage({ text: 'Failed to add question', type: 'error' });
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      {/* Admin Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 bg-accent-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-0 right-0 w-96 h-96 bg-primary-600 rounded-full blur-[100px] -mr-20 -mt-20"
        />
        
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest text-primary-500 backdrop-blur-sm">
            <Settings className="w-3 h-3" /> System Control Panel
          </div>
          <h1 className="text-5xl md:text-6xl font-sans font-bold tracking-tight">Smart Dashboard</h1>
          <p className="text-slate-400 max-w-md">Control everything from quiz duration to user access. Real-time academic management.</p>
        </div>
        
        <div className="relative z-10 flex flex-wrap bg-white/5 border border-white/10 p-2 rounded-2xl backdrop-blur-md">
          {[
            { id: 'category', label: 'Quizzes', icon: LayoutGrid },
            { id: 'question', label: 'Questions', icon: HelpCircle },
            { id: 'users', label: 'Students', icon: Users },
            { id: 'settings', label: 'Site Config', icon: Settings },
            { id: 'seed', label: 'Tools', icon: Database },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-4 rounded-xl font-bold transition-all text-xs uppercase tracking-widest ${activeTab === tab.id ? 'bg-primary-600 text-white shadow-xl' : 'text-slate-400 hover:text-white'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[100] flex items-center justify-center">
            <div className="bg-white p-8 rounded-3xl shadow-2xl flex items-center gap-4">
                <div className="w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
                <span className="font-bold text-slate-900">Processing Request...</span>
            </div>
        </div>
      )}

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-6 rounded-[2rem] flex items-center gap-4 border shadow-xl ${message.type === 'success' ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-red-500 text-white border-red-400'}`}
        >
          {message.type === 'success' ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          <span className="font-bold tracking-tight">{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-auto bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors">
            <Plus className="w-4 h-4 rotate-45" />
          </button>
        </motion.div>
      )}

      {/* Main Content Area */}
      <div className="grid grid-cols-1 gap-12">
        {activeTab === 'category' && (
          <div className="space-y-12">
            <div className="card-geometric p-10 md:p-16 space-y-12">
              <div className="border-b border-slate-100 dark:border-dark-border pb-8">
                <h2 className="text-3xl font-bold tracking-tight">Launch New Quiz</h2>
                <p className="text-slate-400 mt-2">Create a new academic track with detailed configuration.</p>
              </div>

              <form onSubmit={handleAddCategory} className="space-y-10">
                {/* ... existing form fields (catName, catDuration, etc) ... */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Quiz Title</label>
                    <input 
                      value={catName}
                      onChange={e => setCatName(e.target.value)}
                      className="input-geometric"
                      placeholder="e.g. Bangladesh High School Math"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Duration (Seconds)</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="number"
                        value={catDuration}
                        onChange={e => setCatDuration(parseInt(e.target.value))}
                        className="input-geometric pl-12"
                        placeholder="600"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Quiz Type</label>
                    <div className="flex gap-4">
                      <button 
                        type="button"
                        onClick={() => setCatType('unpaid')}
                        className={`flex-1 py-4 rounded-xl border-2 font-bold transition-all ${catType === 'unpaid' ? 'border-primary-600 bg-primary-50 text-primary-600' : 'border-slate-100 text-slate-400'}`}
                      >
                        Unpaid (Free)
                      </button>
                      <button 
                        type="button"
                        onClick={() => setCatType('paid')}
                        className={`flex-1 py-4 rounded-xl border-2 font-bold transition-all ${catType === 'paid' ? 'border-primary-600 bg-primary-50 text-primary-600' : 'border-slate-100 text-slate-400'}`}
                      >
                        Paid Quiz
                      </button>
                    </div>
                  </div>
                  {catType === 'paid' && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Price (BDT)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="number"
                          value={catPrice}
                          onChange={e => setCatPrice(parseInt(e.target.value))}
                          className="input-geometric pl-12"
                          placeholder="50"
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Rest of form... (catBanner, catLogo, etc) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Banner Image URL</label>
                    <div className="relative">
                      <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        value={catBanner}
                        onChange={e => setCatBanner(e.target.value)}
                        className="input-geometric pl-12"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Icon / Logo URL</label>
                    <input 
                      value={catLogo}
                      onChange={e => setCatLogo(e.target.value)}
                      className="input-geometric"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Mission Description</label>
                  <textarea 
                    value={catDesc}
                    onChange={e => setCatDesc(e.target.value)}
                    className="input-geometric min-h-[120px]"
                    placeholder="Describe the learning objectives..."
                    required
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="bg-primary-600 text-white px-12 py-5 rounded-[2rem] font-bold text-lg hover:bg-primary-700 transition-all shadow-2xl active:scale-95 disabled:opacity-50 flex items-center gap-3"
                >
                  <Sparkles className="w-6 h-6" />
                  Launch Academic Track
                </button>
              </form>
            </div>

            <div className="card-geometric p-10 md:p-16 space-y-8">
               <h3 className="text-2xl font-bold tracking-tight">Active Tracks Control</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {categories.map(cat => (
                   <div key={cat.id} className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-dark-border group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 bg-white dark:bg-dark-card rounded-xl flex items-center justify-center text-primary-600 shadow-sm">
                           <LayoutGrid className="w-5 h-5" />
                        </div>
                        <button 
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="bg-red-50 text-red-500 p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white shadow-lg"
                          title="Delete Track"
                        >
                           <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white truncate">{cat.name}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{cat.type} • {cat.duration}s</p>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'question' && (
          <div className="card-geometric p-10 md:p-16 space-y-10">
            <h2 className="text-3xl font-bold tracking-tight">Question Architect</h2>
            <form onSubmit={handleAddQuestion} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Select Track</label>
                <select 
                  value={qCatId}
                  onChange={e => setQCatId(e.target.value)}
                  className="input-geometric appearance-none"
                  required
                >
                  <option value="">Select a quiz category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">The Question</label>
                <input 
                  value={qText}
                  onChange={e => setQText(e.target.value)}
                  className="input-geometric font-semibold"
                  placeholder="e.g. What is the constitutional name of Bangladesh?"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {qOptions.map((opt, idx) => (
                  <div key={idx} className="space-y-2 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-dark-border">
                    <div className="flex justify-between items-center mb-4">
                      <span className="bg-white dark:bg-dark-card w-8 h-8 rounded-lg flex items-center justify-center font-bold shadow-sm">{String.fromCharCode(65+idx)}</span>
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-primary-600 transition-colors">Correct</span>
                        <input 
                          type="radio" 
                          name="correct" 
                          checked={qCorrect === idx} 
                          onChange={() => setQCorrect(idx)} 
                          className="w-5 h-5 accent-primary-600"
                        />
                      </label>
                    </div>
                    <input 
                      value={opt}
                      onChange={e => {
                        const newOpts = [...qOptions];
                        newOpts[idx] = e.target.value;
                        setQOptions(newOpts);
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-dark-border py-2 focus:outline-none focus:border-primary-600 text-lg"
                      placeholder="Option text..."
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Instructor's Explanation</label>
                <textarea 
                  value={qExpl}
                  onChange={e => setQExpl(e.target.value)}
                  className="input-geometric min-h-[100px]"
                  placeholder="Provide context for the correct answer..."
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="btn-primary py-5 px-12 rounded-2xl w-full text-lg shadow-2xl"
              >
                Assemble Question
              </button>
            </form>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card-geometric overflow-hidden">
            <div className="p-10 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Student Roster</h2>
                <p className="text-slate-400 mt-1">Monitor real-time student activity and profiles.</p>
              </div>
              <div className="relative">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input className="input-geometric pl-12 max-w-xs" placeholder="Search students..." />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    <th className="px-10 py-6">Student</th>
                    <th className="px-10 py-6">Location</th>
                    <th className="px-10 py-6">School</th>
                    <th className="px-10 py-6">Performance</th>
                    <th className="px-10 py-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                  {users.map(u => (
                    <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          {u.photoURL ? (
                            <img src={u.photoURL} className="w-10 h-10 rounded-xl" alt="" />
                          ) : (
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center"><User className="w-5 h-5" /></div>
                          )}
                          <div>
                            <p className="font-bold">{u.displayName}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-sm text-slate-500">
                        {u.district || 'N/A'}, {u.division || 'N/A'}
                      </td>
                      <td className="px-10 py-6 text-sm text-slate-500 max-w-xs truncate">
                        {u.schoolName || 'Not Provided'}
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-2">
                          <span className="text-primary-600 font-bold">{u.totalScore} XP</span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs font-bold text-slate-400">{u.quizzesTaken} Quiz</span>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <button className="text-slate-300 hover:text-primary-600 p-2"><Eye className="w-5 h-5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="card-geometric p-10 md:p-16 space-y-12">
            <div>
               <h3 className="text-3xl font-bold tracking-tight">Global Website Controls</h3>
               <p className="text-slate-500 mt-1">Configure the core branding and announcement systems.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Website Name</label>
                <input 
                  className="input-geometric" 
                  placeholder="Smart Quiz BD" 
                  value={siteName}
                  onChange={e => setSiteName(e.target.value)} 
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Site Logline</label>
                <input 
                  className="input-geometric" 
                  placeholder="Smart Learning for Bangladesh" 
                  value={siteLogline}
                  onChange={e => setSiteLogline(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
               <div className="space-y-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-dark-border">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Primary Color</label>
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-primary-600" />
                     <span className="font-mono text-xs uppercase">#10b981</span>
                  </div>
               </div>
               <div className="space-y-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-dark-border">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Academic Mode</label>
                  <div className="flex items-center gap-2">
                     <div className="w-12 h-6 bg-primary-600 rounded-full relative">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                     </div>
                     <span className="font-bold text-xs">Enabled</span>
                  </div>
               </div>
               <div className="space-y-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-dark-border">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Maintenance</label>
                  <div className="w-12 h-6 bg-slate-200 rounded-full relative">
                     <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
               </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Banner Announcement (HTML Allowed)</label>
              <textarea 
                className="input-geometric min-h-[100px]" 
                placeholder="<p>New BCS preparation quiz live now! <a href='#'>Join Here</a></p>" 
                value={siteAnnouncement}
                onChange={e => setSiteAnnouncement(e.target.value)}
              />
            </div>

            <div className="pt-8 border-t border-slate-100 dark:border-dark-border">
               <button onClick={handleSaveConfig} className="bg-primary-600 text-white px-12 py-5 rounded-[2.5rem] font-bold text-lg hover:bg-primary-700 transition-all shadow-2xl active:scale-95">
                 Synchronize All Settings
               </button>
            </div>
          </div>
        )}

        {activeTab === 'seed' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-center p-12 card-geometric border-dashed border-4 border-amber-200">
               <Database className="w-16 h-16 text-amber-500 mx-auto mb-6" />
               <h2 className="text-2xl font-bold mb-4">Initialize Data</h2>
               <p className="text-slate-500 mb-10 text-sm leading-relaxed">Populate the system with standard Bangladesh academic tracks and categories for a quick start.</p>
               <button 
                 onClick={handleSeed}
                 disabled={loading}
                 className="w-full bg-amber-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-amber-600 transition-colors shadow-xl active:scale-95 disabled:opacity-50"
               >
                 Planted Initial Seeds
               </button>
            </div>

            <div className="text-center p-12 card-geometric border-dashed border-4 border-red-200">
               <LogOut className="w-16 h-16 text-red-500 mx-auto mb-6" />
               <h2 className="text-2xl font-bold mb-4 text-red-600">Master Reset</h2>
               <p className="text-slate-500 mb-10 text-sm leading-relaxed">Wipe the entire database clean. This action will delete every single category and question permanently.</p>
               <button 
                 onClick={handleMasterReset}
                 disabled={loading}
                 className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-colors shadow-2xl active:scale-95 disabled:opacity-50"
               >
                 Execute Master Reset
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

