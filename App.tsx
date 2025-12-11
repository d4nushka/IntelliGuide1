import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import MessageBubble from './components/MessageBubble';
import InputArea from './components/InputArea';
import AuthModal from './components/AuthModal';
import NotesSidebar from './components/NotesSidebar';
import QuizModal from './components/QuizModal';
import DashboardModal from './components/DashboardModal';
import { Message, Role, Difficulty, UserProfile, Quiz, QuizResult } from './types';
import { sendMessage, analyzeImage, initChat, generateQuizFromContext } from './services/geminiService';
import { StorageService } from './services/storageService';
import { Loader2 } from 'lucide-react';

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: Role.MODEL,
  text: "**Hello! I'm IntelliGuide.** 🎓\nI'm your personal AI tutor. I can help you learn, take notes, and build projects.\n\nAsk me how to make a model or explain a concept!",
  timestamp: Date.now(),
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  
  // Modal States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialization & "Backend" Loading
  useEffect(() => {
    initChat();
    
    // Load Theme
    if (localStorage.getItem('intelliGuide_theme') === 'dark') {
      setIsDarkMode(true);
    }

    // Load User & Streak logic
    const savedUser = StorageService.getUser();
    if (savedUser) {
      const updatedUser = StorageService.updateStreak(savedUser);
      setUser(updatedUser);
    } else {
      // Trigger auth for new users after a slight delay
      setTimeout(() => {
        const hasSeenAuth = sessionStorage.getItem('hasSeenAuth');
        if (!hasSeenAuth) {
           setIsAuthOpen(true);
           sessionStorage.setItem('hasSeenAuth', 'true');
        }
      }, 2000);
    }

    // Load Chat History
    const savedHistory = StorageService.getHistory();
    if (savedHistory.length > 0) {
      setMessages(savedHistory);
    }
  }, []);

  // Theme Persistence
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('intelliGuide_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('intelliGuide_theme', 'light');
    }
  }, [isDarkMode]);

  // Chat Persistence
  useEffect(() => {
    if (messages.length > 1) { // Don't save just the welcome message
      StorageService.saveHistory(messages);
    }
    scrollToBottom();
  }, [messages, isLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  
  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    StorageService.clearHistory();
    initChat();
  };

  // Auth Handlers
  const handleLogin = (newUser: UserProfile) => {
    // Check if user exists to preserve history/streak, otherwise assume new
    const existing = StorageService.getUser();
    const updatedUser = { 
        ...newUser, 
        lastActiveDate: new Date().toISOString(),
        quizHistory: existing?.quizHistory || [] 
    };
    setUser(updatedUser);
    StorageService.saveUser(updatedUser);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('intelliGuide_user');
  };

  // Quiz Handler - NOW CONTEXT AWARE & PROTECTED
  const handleStartQuiz = async () => {
    if (!user) {
        setIsAuthOpen(true);
        return;
    }

    if (messages.length <= 1) {
       setMessages(prev => [...prev, {
         id: Date.now().toString(),
         role: Role.MODEL,
         text: "I need to know what topic you're studying first! Ask me a question, and then we can take a quiz.",
         timestamp: Date.now()
       }]);
       return;
    }

    setIsLoading(true);
    try {
      const quiz = await generateQuizFromContext(messages, difficulty);
      setCurrentQuiz(quiz);
      setIsQuizOpen(true);
    } catch (error) {
      console.error("Failed to generate quiz", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: Role.MODEL,
        text: "I couldn't generate a quiz right now. Please try continuing the conversation first.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuizClose = (score?: number, total?: number) => {
    setIsQuizOpen(false);
    if (score !== undefined && total !== undefined && user && currentQuiz) {
        const result: QuizResult = {
            id: Date.now().toString(),
            topic: currentQuiz.title,
            score,
            totalQuestions: total,
            date: new Date().toISOString(),
            difficulty
        };
        const updatedUser = StorageService.saveQuizResult(user, result);
        setUser(updatedUser);
    }
  };

  const handleSend = async (text: string, imageBase64?: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: text,
      image: imageBase64,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      let result;
      // Pass the user's name if available for personalization
      const userName = user?.name;

      if (imageBase64) {
        // Image Analysis
        result = await analyzeImage(imageBase64, text, difficulty, userName);
      } else {
        // Text Message (may trigger image generation)
        result = await sendMessage(text, difficulty, userName);
      }

      if (result.newDifficulty && result.newDifficulty !== difficulty) {
        setDifficulty(result.newDifficulty);
      }

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: result.text,
        image: 'image' in result ? result.image : undefined, // Handle generated image
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMsg]);

    } catch (error) {
      console.error("Error processing message:", error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: "I'm sorry, I encountered an error. Please check your connection or API key and try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] transition-colors duration-500
      ${isDarkMode 
        ? 'from-brand-navy via-brand-slate to-[#252a36]' 
        : 'from-brand-cream via-[#fefbec] to-white'}`
    }>
      <div className="absolute inset-0 z-0 opacity-40 dark:opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] invert dark:invert-0"></div>
      
      <Header 
        difficulty={difficulty} 
        setDifficulty={setDifficulty}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        onClearChat={clearChat}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onToggleNotes={() => setIsNotesOpen(true)}
        onStartQuiz={handleStartQuiz}
        onOpenDashboard={() => setIsDashboardOpen(true)}
      />

      <main className="flex-1 overflow-y-auto w-full z-10 scroll-smooth">
        <div className="max-w-3xl mx-auto p-4 md:p-6 pb-32">
          <div className="flex flex-col gap-4">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {isLoading && !isQuizOpen && (
              <div className="flex justify-start animate-fade-in pl-1">
                 <div className="flex items-center gap-2 bg-white/80 dark:bg-brand-slate/80 backdrop-blur-sm px-5 py-3 rounded-2xl rounded-tl-none border border-brand-sage/20 dark:border-brand-navy shadow-sm text-brand-slate dark:text-brand-cream">
                   <Loader2 className="w-4 h-4 animate-spin text-brand-sage" />
                   <span className="text-sm font-medium">IntelliGuide is thinking...</span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>
      </main>

      <InputArea onSend={handleSend} disabled={isLoading} />

      {/* Modals & Overlays */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLogin={handleLogin} 
      />
      
      <NotesSidebar 
        isOpen={isNotesOpen} 
        onClose={() => setIsNotesOpen(false)} 
      />
      
      <QuizModal 
        isOpen={isQuizOpen} 
        onClose={handleQuizClose} 
        quiz={currentQuiz} 
      />

      {user && (
        <DashboardModal 
          isOpen={isDashboardOpen}
          onClose={() => setIsDashboardOpen(false)}
          user={user}
          history={messages}
        />
      )}
    </div>
  );
};

export default App;