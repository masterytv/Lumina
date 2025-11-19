import React from 'react';
import { Sparkles, UserCircle } from 'lucide-react';
import { ViewState, UserProfile } from '../types';

interface NavbarProps {
  reset: () => void;
  currentView: ViewState;
  user: UserProfile | null;
  onOpenProfile: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ reset, currentView, user, onOpenProfile }) => {
  return (
    <nav className="w-full p-4 flex justify-between items-center sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div 
        onClick={reset}
        className="flex items-center gap-2 cursor-pointer hover:text-gold transition-colors duration-300"
      >
        <Sparkles className="w-6 h-6 text-nebula" />
        <span className="font-bold text-xl tracking-wide text-slate-100">Lumina</span>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="hidden md:block text-xs text-slate-400 uppercase tracking-widest mr-4">
          {currentView === ViewState.HOME && 'Begin Journey'}
          {currentView === ViewState.BREATHE && 'Center Yourself'}
          {currentView === ViewState.DRAW && 'Receive'}
          {currentView === ViewState.REFLECT && 'Reflect'}
          {currentView === ViewState.UNITY && 'Connect'}
        </div>

        {user && (
          <button 
            onClick={onOpenProfile}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 hover:border-nebula transition-all group"
          >
             <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-nebula to-mystic flex items-center justify-center text-[10px] font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
             </div>
             <span className="text-sm text-slate-300 group-hover:text-white hidden md:block">{user.name}</span>
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;