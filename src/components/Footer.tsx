import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FooterProps {
  onSecretAccess?: () => void;
}

const Footer: React.FC<FooterProps> = ({ onSecretAccess }) => {
  const navigate = useNavigate();

  const handleSecretClick = () => {
    const pass = window.prompt('Enter Admin Password:');
    if (pass === '12345') {
      if (onSecretAccess) onSecretAccess();
      navigate('/admin');
    }
  };

  return (
    <footer className="py-12 px-6 border-t border-slate-200 dark:border-dark-border mt-20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="font-sans font-bold text-slate-900 dark:text-white tracking-tight">
            Smart Quiz <span className="text-primary-600">BD</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Empowering the next generation of Bangladesh.
          </p>
        </div>

        <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <a href="#" className="hover:text-primary-600 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-primary-600 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-primary-600 transition-colors">Contact Us</a>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleSecretClick}
            className="text-slate-300 dark:text-slate-700 hover:text-primary-500 transition-colors"
          >
            <Heart className="w-4 h-4 fill-current" />
          </button>
          <p className="text-[10px] font-bold text-slate-400">© 2024 Smart Quiz BD</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
