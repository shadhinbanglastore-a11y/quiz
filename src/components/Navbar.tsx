import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useTheme } from '../ThemeContext';
import { signInWithGoogle, logout } from '../lib/firebase';
import { Trophy, User, LogOut, GraduationCap, ShieldCheck, Sun, Moon } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, profile, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 glass">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-primary-600 p-2 rounded-lg group-hover:bg-primary-700 transition-colors shadow-sm">
            <GraduationCap className="text-white w-5 h-5" />
          </div>
          <span className="font-sans text-xl font-bold tracking-tight text-slate-900 dark:text-white hidden sm:block">
            Smart Quiz <span className="text-primary-600">BD</span>
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6">
          <Link to="/leaderboard" className="flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-500 font-semibold text-[10px] transition-colors uppercase tracking-widest leading-none">
            <Trophy className="w-4 h-4" />
            <span className="hidden sm:inline">Leaderboard</span>
          </Link>

          <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              {isAdmin && (
                <Link to="/admin" className="text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-500 font-semibold text-[10px] transition-colors flex items-center gap-2 uppercase tracking-widest leading-none">
                  <ShieldCheck className="w-4 h-4 text-primary-600" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}
              
              <Link to="/profile" className="flex items-center gap-3 group">
                <div className="flex flex-col items-end leading-none">
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">Points</span>
                  <span className="text-primary-600 font-bold text-xs tracking-tight">{profile?.totalScore || 0} XP</span>
                </div>
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="Profile" className="w-9 h-9 rounded-full border border-slate-200 dark:border-dark-border shadow-sm" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-dark-border">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </Link>

              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:bg-primary-700 transition-all shadow-sm active:scale-95"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
