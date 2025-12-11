import React, { useState } from 'react';
import { UserProfile } from '../types';
import { X, Mail, Lock, User, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserProfile) => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock Authentication Logic
    setTimeout(() => {
      if (mode === 'forgot') {
        alert('Password reset link sent to ' + email);
        setMode('signin');
        setIsLoading(false);
        return;
      }

      // Determine Name
      let displayName = name;
      
      // Fallback logic if name is somehow empty but required
      if (!displayName) {
          if (email) {
            const prefix = email.split('@')[0];
            displayName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
          } else {
            displayName = "Scholar";
          }
      }

      const mockUser: UserProfile = {
        name: displayName,
        email: email || 'user@example.com',
        streak: 1, 
        quizHistory: [],
      };
      
      onLogin(mockUser);
      setIsLoading(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-brand-cream dark:bg-brand-navy w-full max-w-md rounded-3xl shadow-2xl border-4 border-white/50 dark:border-brand-slate overflow-hidden flex flex-col relative animate-slide-up">
        
        {/* Decorative Top Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-brand-sage via-brand-slate to-brand-navy"></div>

        {/* Header */}
        <div className="p-8 pb-4 text-center relative">
           {mode === 'forgot' && (
             <button onClick={() => setMode('signin')} className="absolute left-6 top-8 text-brand-slate hover:text-brand-navy dark:text-brand-sage transition-colors p-1 rounded-full hover:bg-black/5">
               <ArrowLeft size={20} />
             </button>
           )}
           
           <div className="mx-auto w-16 h-16 bg-white dark:bg-brand-slate rounded-2xl rotate-3 flex items-center justify-center mb-4 shadow-lg border-2 border-brand-sage/20">
             <Sparkles className="text-brand-navy dark:text-brand-cream" size={28} />
           </div>
           
           <h2 className="text-3xl font-bold text-brand-navy dark:text-brand-cream mb-2 tracking-tight">
             {mode === 'signin' ? 'Welcome Back!' : mode === 'signup' ? 'Join EduMind' : 'Reset Password'}
           </h2>
           <p className="text-sm font-medium text-brand-slate dark:text-gray-400">
             {mode === 'signin' ? 'Enter your details to continue.' : mode === 'signup' ? 'Create an account to track your progress.' : 'Enter your email to receive a reset link.'}
           </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 pt-4 flex flex-col gap-4">
          
          {/* Name Field - Visible for BOTH Sign In and Sign Up per request */}
          {(mode === 'signup' || mode === 'signin') && (
            <div className="space-y-1 animate-fade-in">
              <label className="text-xs font-bold text-brand-slate dark:text-brand-sage uppercase tracking-wider ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-slate opacity-50 group-focus-within:opacity-100 group-focus-within:text-brand-navy transition-all" size={18} />
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white dark:bg-brand-slate/30 border-2 border-transparent focus:border-brand-sage/50 bg-brand-sage/5 hover:bg-white transition-all outline-none text-brand-navy dark:text-white placeholder:text-gray-400 font-medium"
                  placeholder="e.g. Alex Student"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-brand-slate dark:text-brand-sage uppercase tracking-wider ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-slate opacity-50 group-focus-within:opacity-100 group-focus-within:text-brand-navy transition-all" size={18} />
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white dark:bg-brand-slate/30 border-2 border-transparent focus:border-brand-sage/50 bg-brand-sage/5 hover:bg-white transition-all outline-none text-brand-navy dark:text-white placeholder:text-gray-400 font-medium"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="space-y-1 animate-fade-in">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-brand-slate dark:text-brand-sage uppercase tracking-wider">Password</label>
                {mode === 'signin' && (
                  <button type="button" onClick={() => setMode('forgot')} className="text-xs font-bold text-brand-navy dark:text-brand-cream hover:underline">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-slate opacity-50 group-focus-within:opacity-100 group-focus-within:text-brand-navy transition-all" size={18} />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white dark:bg-brand-slate/30 border-2 border-transparent focus:border-brand-sage/50 bg-brand-sage/5 hover:bg-white transition-all outline-none text-brand-navy dark:text-white placeholder:text-gray-400 font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="mt-4 w-full bg-brand-navy hover:bg-brand-slate dark:bg-brand-sage dark:hover:bg-brand-sage/80 text-white font-bold py-4 rounded-xl shadow-xl shadow-brand-navy/10 transform active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? <span className="animate-pulse">Processing...</span> : (
              <>
                {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        {/* Footer Actions */}
        <div className="p-6 pt-0 text-center text-sm font-medium text-brand-slate dark:text-gray-400 bg-brand-sage/5 dark:bg-transparent mt-2">
          {mode === 'signin' ? (
            <div className="pt-4">
              <p>Don't have an account? <button onClick={() => setMode('signup')} className="text-brand-navy dark:text-brand-sage font-bold hover:underline">Sign Up</button></p>
            </div>
          ) : mode === 'signup' ? (
            <div className="pt-4">
               <p>Already have an account? <button onClick={() => setMode('signin')} className="text-brand-navy dark:text-brand-sage font-bold hover:underline">Sign In</button></p>
            </div>
          ) : (
             <div className="pt-4">
               <p>Remember your password? <button onClick={() => setMode('signin')} className="text-brand-navy dark:text-brand-sage font-bold hover:underline">Back to Sign In</button></p>
             </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AuthModal;