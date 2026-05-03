import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { motion } from 'motion/react';
import { 
  User, 
  Trophy, 
  Clock, 
  Medal, 
  Flame, 
  Phone, 
  Home as HomeIcon, 
  School, 
  Facebook, 
  MapPin, 
  Save,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BD_LOCATIONS } from '../constants';

const Profile: React.FC = () => {
  const { profile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    fatherName: profile?.fatherName || '',
    motherName: profile?.motherName || '',
    mobileNumber: profile?.mobileNumber || '',
    whatsappNumber: profile?.whatsappNumber || '',
    address: profile?.address || '',
    division: profile?.division || '',
    district: profile?.district || '',
    schoolName: profile?.schoolName || '',
    facebookLink: profile?.facebookLink || '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        fatherName: profile.fatherName || '',
        motherName: profile.motherName || '',
        mobileNumber: profile.mobileNumber || '',
        whatsappNumber: profile.whatsappNumber || '',
        address: profile.address || '',
        division: profile.division || '',
        district: profile.district || '',
        schoolName: profile.schoolName || '',
        facebookLink: profile.facebookLink || '',
      });
    }
  }, [profile]);

  if (!profile) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (!profile.uid) return;
      await updateDoc(doc(db, 'users', profile.uid), formData);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDivisionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const division = e.target.value;
    setFormData(prev => ({ ...prev, division, district: '' }));
  };

  const districts = formData.division ? (BD_LOCATIONS.districts as any)[formData.division] || [] : [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8 pb-32"
    >
      {/* Header remain same logic but styled better */}
      <div className="bg-accent-900 rounded-[3rem] p-8 md:p-14 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="relative group">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt="Profile" className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] border-4 border-white/20 shadow-2xl relative z-10" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] bg-white text-slate-900 border-4 border-white/20 flex items-center justify-center relative z-10">
                <User className="w-16 h-16" />
              </div>
            )}
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="absolute -bottom-2 -right-2 bg-primary-600 text-white p-3 rounded-2xl border-4 border-accent-900 z-20 hover:scale-110 transition-transform shadow-xl"
            >
              <User className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center md:text-left space-y-4 flex-1">
            <div className="space-y-1">
              <h1 className="text-4xl md:text-6xl font-sans font-bold tracking-tight">{profile.displayName}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-400">
                <span className="flex items-center gap-1 text-sm"><MapPin className="w-4 h-4" /> {profile.district || 'Unset'}, {profile.division || 'Bangladesh'}</span>
                <span className="flex items-center gap-1 text-sm"><School className="w-4 h-4" /> {profile.schoolName || 'Institution Unset'}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="bg-white/10 px-4 py-1.5 rounded-xl border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-md">Tier: Golden Scholar</span>
              <span className="bg-primary-600 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">Verified Student</span>
            </div>
          </div>

          <div className="text-center md:text-right hidden sm:block">
             <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Rank Achievement</p>
             <h3 className="text-6xl font-bold text-primary-600 tracking-tighter">{profile.totalScore} <span className="text-xl opacity-20">XP</span></h3>
          </div>
        </div>
      </div>

      {message && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`p-4 rounded-2xl flex items-center gap-3 font-bold text-sm ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar / Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card-geometric p-8 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" /> Academic Progress
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-sm font-medium">Quizzes Taken</span>
                <span className="font-bold">{profile.quizzesTaken}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-sm font-medium">Daily Streak</span>
                <span className="font-bold flex items-center gap-1">12 <Flame className="w-4 h-4 text-orange-500" /></span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-sm font-medium">Study Hours</span>
                <span className="font-bold flex items-center gap-1">4.5 <Clock className="w-4 h-4 text-blue-500" /></span>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-dark-border">
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-primary-600 w-[65%]" />
              </div>
              <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 mt-2">Next Rank: 65% complete</p>
            </div>
          </div>

          <div className="card-geometric p-8 space-y-6">
             <h3 className="text-lg font-bold">Recent Certificates</h3>
             <div className="grid grid-cols-2 gap-3">
               {[1, 2].map(i => (
                 <div key={i} className="aspect-[3/4] bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-dark-border flex items-center justify-center text-slate-300">
                   <Medal className="w-8 h-8 opacity-20" />
                 </div>
               ))}
             </div>
          </div>
        </div>

        {/* Main Form Area */}
        <div className="lg:col-span-2">
          <div className="card-geometric p-8 md:p-12 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Student Information</h2>
                <p className="text-slate-400 text-sm">Update your academic and personal details</p>
              </div>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="btn-primary"
                >
                  Edit Profile
                </button>
              )}
            </div>

            <form onSubmit={handleUpdate} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Full Name (English)</label>
                  <input 
                    type="text" 
                    className="input-geometric" 
                    value={formData.displayName}
                    onChange={e => setFormData(p => ({ ...p, displayName: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">School / College Name</label>
                  <div className="relative">
                    <School className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      className="input-geometric pl-12" 
                      value={formData.schoolName}
                      onChange={e => setFormData(p => ({ ...p, schoolName: e.target.value }))}
                      disabled={!isEditing}
                      placeholder="Enter school name"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Father's Name</label>
                  <input 
                    type="text" 
                    className="input-geometric" 
                    value={formData.fatherName}
                    onChange={e => setFormData(p => ({ ...p, fatherName: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="Father's name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mother's Name</label>
                  <input 
                    type="text" 
                    className="input-geometric" 
                    value={formData.motherName}
                    onChange={e => setFormData(p => ({ ...p, motherName: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="Mother's name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="tel" 
                      className="input-geometric pl-12" 
                      value={formData.mobileNumber}
                      onChange={e => setFormData(p => ({ ...p, mobileNumber: e.target.value }))}
                      disabled={!isEditing}
                      placeholder="01XXXXXXXXX"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">WhatsApp Number</label>
                  <input 
                    type="tel" 
                    className="input-geometric" 
                    value={formData.whatsappNumber}
                    onChange={e => setFormData(p => ({ ...p, whatsappNumber: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="Same as mobile or other"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Division</label>
                  <select 
                    className="input-geometric appearance-none"
                    value={formData.division}
                    onChange={handleDivisionChange}
                    disabled={!isEditing}
                  >
                    <option value="">Select Division</option>
                    {BD_LOCATIONS.divisions.map(div => (
                      <option key={div} value={div}>{div}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">District</label>
                  <select 
                    className="input-geometric appearance-none"
                    value={formData.district}
                    onChange={e => setFormData(p => ({ ...p, district: e.target.value }))}
                    disabled={!isEditing || !formData.division}
                  >
                    <option value="">Select District</option>
                    {districts.map((dist: string) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Full Address</label>
                <div className="relative">
                  <HomeIcon className="absolute left-4 top-4 w-4 h-4 text-slate-400" />
                  <textarea 
                    className="input-geometric pl-12 min-h-[100px]" 
                    value={formData.address}
                    onChange={e => setFormData(p => ({ ...p, address: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="Enter your detailed address"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Facebook Profile Link</label>
                <div className="relative">
                  <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="url" 
                    className="input-geometric pl-12" 
                    value={formData.facebookLink}
                    onChange={e => setFormData(p => ({ ...p, facebookLink: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="https://facebook.com/yourprofile"
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-4 pt-4">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
                  >
                    {loading ? 'Saving...' : <><Save className="w-4 h-4" /> Save Information</>}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-600 font-bold py-4 rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;

