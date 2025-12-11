import React, { useState } from 'react';
import { GraduationCap, Moon, Sun, Trash2, ChevronDown, User as UserIcon, LogOut, Flame, FileText, BrainCircuit, LayoutDashboard } from 'lucide-react';
import { Difficulty, UserProfile } from '../types';

interface HeaderProps {
  difficulty: Difficulty;
  setDifficulty: (level: Difficulty) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onClearChat: () => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onToggleNotes: () => void;
  onStartQuiz: () => void;
  onOpenDashboard: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  difficulty, 
  setDifficulty, 
  isDarkMode, 
  toggleTheme,
  onClearChat,
  user,
  onOpenAuth,
  onLogout,
  onToggleNotes,
  onStartQuiz,
  onOpenDashboard
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="glass sticky top-0 z-30 border-b border-brand-sage/20 dark:border-brand-slate shadow-sm px-4 md:px-6 py-3 flex items-center justify-between transition-colors duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-navy dark:bg-brand-sage rounded-xl flex items-center justify-center shadow-md">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <div className="hidden md:block">
          <h1 className="font-bold text-xl text-brand-navy dark:text-brand-cream tracking-tight leading-none">IntelliGuide</h1>
          <p className="text-[10px] text-brand-slate dark:text-brand-sage font-bold tracking-wide mt-0.5">PERSONAL AI TUTOR</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        
        {/* Streak Counter (Gamification) - Only for Logged In Users */}
        {user && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-brand-cream border border-brand-sage/50 text-brand-navy rounded-full mr-2 animate-fade-in shadow-sm">
            <Flame size={14} className="fill-orange-500 text-orange-500" />
            <span className="text-xs font-bold">{user.streak} Day Streak</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center bg-white/50 dark:bg-brand-slate/50 rounded-full p-1 border border-brand-sage/20 dark:border-brand-slate">
          
          <button 
            onClick={onToggleNotes}
            className="p-2 rounded-full text-brand-slate dark:text-brand-cream hover:bg-brand-cream dark:hover:bg-brand-navy shadow-sm transition-all"
            title="Open Notes"
          >
            <FileText size={18} />
          </button>
          
          {/* Dashboard - Only for Logged In Users */}
          {user && (
            <button 
              onClick={onOpenDashboard}
              className="p-2 rounded-full text-brand-navy dark:text-white hover:bg-brand-cream dark:hover:bg-brand-navy shadow-sm transition-all animate-fade-in"
              title="Dashboard & Progress"
            >
              <LayoutDashboard size={18} />
            </button>
          )}
          
          {/* Quiz - Only for Logged In Users */}
          {user ? (
            <button 
              onClick={onStartQuiz}
              className="p-2 rounded-full text-brand-sage hover:bg-brand-cream dark:hover:bg-brand-navy shadow-sm transition-all animate-fade-in"
              title="Take a Quiz"
            >
              <BrainCircuit size={18} />
            </button>
          ) : (
            <button 
              onClick={onOpenAuth}
              className="p-2 rounded-full text-gray-400 hover:text-brand-sage hover:bg-brand-cream dark:hover:bg-brand-navy transition-all opacity-50 hover:opacity-100"
              title="Sign in to take Quizzes"
            >
              <BrainCircuit size={18} />
            </button>
          )}

          <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1"></div>

          <button 
            onClick={onClearChat}
            className="p-2 rounded-full text-gray-500 hover:text-red-600 hover:bg-brand-cream dark:hover:bg-brand-navy dark:text-gray-400 dark:hover:text-red-400 transition-colors"
            title="Clear History"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Level Selector */}
        <div className="relative group hidden sm:block">
          <select 
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="appearance-none pl-3 pr-8 py-1.5 text-xs font-bold uppercase tracking-wide bg-white dark:bg-brand-slate border border-brand-sage/30 dark:border-brand-slate rounded-full text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-sage cursor-pointer transition-colors shadow-sm"
          >
            <option value={Difficulty.BEGINNER}>Beginner</option>
            <option value={Difficulty.INTERMEDIATE}>Intermediate</option>
            <option value={Difficulty.ADVANCED}>Advanced</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
        </div>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full text-brand-slate hover:bg-brand-cream dark:hover:bg-brand-slate dark:text-brand-cream transition-colors"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Profile */}
        <div className="relative ml-1">
          <button 
            onClick={user ? () => setShowProfileMenu(!showProfileMenu) : onOpenAuth}
            className="w-9 h-9 rounded-full bg-brand-sage dark:bg-brand-slate flex items-center justify-center overflow-hidden border-2 border-white dark:border-brand-navy shadow-sm transition-transform hover:scale-105"
          >
            {user ? (
               <span className="font-bold text-white text-sm">{user.name.charAt(0)}</span>
            ) : (
               <UserIcon size={18} className="text-white/80" />
            )}
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && user && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)}></div>
              <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-brand-slate rounded-xl shadow-xl border border-brand-cream dark:border-brand-navy z-20 animate-fade-in overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-brand-navy">
                  <p className="font-bold text-brand-navy dark:text-white truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-300 truncate">{user.email}</p>
                </div>
                <button 
                  onClick={() => {
                    onLogout();
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;