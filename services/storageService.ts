import { UserProfile, Message, QuizResult } from '../types';

const KEYS = {
  USER: 'intelliGuide_user',
  HISTORY: 'intelliGuide_chat_history',
  NOTES: 'intelliGuide_notes',
  THEME: 'intelliGuide_theme'
};

export const StorageService = {
  // User Management
  getUser: (): UserProfile | null => {
    try {
      const stored = localStorage.getItem(KEYS.USER);
      if (!stored) return null;
      const user = JSON.parse(stored);
      // Ensure quizHistory exists for backward compatibility
      if (!user.quizHistory) user.quizHistory = [];
      return user;
    } catch { return null; }
  },

  saveUser: (user: UserProfile) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  // Smart Streak Calculation
  updateStreak: (user: UserProfile): UserProfile => {
    const today = new Date().toDateString();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate).toDateString() : null;
    
    // If already active today, return current state
    if (lastActive === today) {
        return user;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    let newStreak = 1;
    // If logged in yesterday, increment. Otherwise reset to 1.
    if (lastActive === yesterday.toDateString()) {
      newStreak = user.streak + 1;
    }
    
    const updatedUser = {
      ...user,
      streak: newStreak,
      lastActiveDate: new Date().toISOString()
    };
    
    StorageService.saveUser(updatedUser);
    return updatedUser;
  },

  // Quiz Persistence
  saveQuizResult: (user: UserProfile, result: QuizResult): UserProfile => {
    const updatedUser = {
      ...user,
      quizHistory: [...(user.quizHistory || []), result]
    };
    StorageService.saveUser(updatedUser);
    return updatedUser;
  },

  // Chat Persistence
  getHistory: (): Message[] => {
    try {
      const stored = localStorage.getItem(KEYS.HISTORY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  },

  saveHistory: (messages: Message[]) => {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(messages));
  },
  
  clearHistory: () => {
    localStorage.removeItem(KEYS.HISTORY);
  },

  // Notes Persistence
  getNotes: (): string => {
    return localStorage.getItem(KEYS.NOTES) || '';
  },

  saveNotes: (content: string) => {
    localStorage.setItem(KEYS.NOTES, content);
  }
};