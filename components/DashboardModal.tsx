import React, { useState, useEffect } from 'react';
import { UserProfile, DashboardInsights, Message } from '../types';
import { X, Trophy, TrendingUp, BookOpen, Target, Loader2, Sparkles, Code, ExternalLink, Flame, Search, Globe, Award, Zap } from 'lucide-react';
import { generateDashboardInsights } from '../services/geminiService';

interface DashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  history: Message[];
}

const DashboardModal: React.FC<DashboardModalProps> = ({ isOpen, onClose, user, history }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'learn' | 'projects'>('overview');
  const [insights, setInsights] = useState<DashboardInsights | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [domain, setDomain] = useState('');
  const [inputDomain, setInputDomain] = useState('');

  // Calculate generic stats
  const totalQuizzes = user.quizHistory?.length || 0;
  const avgScore = totalQuizzes > 0 
    ? Math.round((user.quizHistory.reduce((acc, curr) => acc + (curr.score / curr.totalQuestions), 0) / totalQuizzes) * 100)
    : 0;

  useEffect(() => {
    if (isOpen && !insights) {
      handleGenerateInsights();
    }
  }, [isOpen]);

  const handleGenerateInsights = async () => {
    setIsLoading(true);
    try {
      const result = await generateDashboardInsights(history, user, inputDomain || undefined);
      setInsights(result);
      if (inputDomain) setDomain(inputDomain);
    } catch (error) {
      console.error("Failed to generate insights", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDomainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputDomain.trim()) return;
    handleGenerateInsights();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-brand-cream dark:bg-brand-slate w-full max-w-5xl rounded-3xl shadow-2xl border border-white/40 dark:border-brand-navy overflow-hidden flex flex-col h-[85vh] animate-slide-up">
        
        {/* Header */}
        <div className="p-6 border-b border-brand-sage/20 dark:border-brand-navy flex justify-between items-center bg-white/50 dark:bg-brand-navy/30">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-brand-sage/20 rounded-xl">
               <Trophy className="text-brand-sage dark:text-brand-cream" size={24} />
             </div>
             <div>
               <h2 className="text-xl font-bold text-brand-navy dark:text-white">Student Dashboard</h2>
               <p className="text-xs text-brand-slate dark:text-gray-300">
                  {user.name}'s Learning Journey
               </p>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Domain Input */}
             <form onSubmit={handleDomainSubmit} className="hidden md:flex items-center relative">
                <input 
                  type="text" 
                  value={inputDomain}
                  onChange={(e) => setInputDomain(e.target.value)}
                  placeholder="Focus Domain (e.g. AI, Physics)"
                  className="pl-9 pr-4 py-2 rounded-full bg-white dark:bg-brand-navy/50 border border-brand-sage/30 dark:border-brand-navy text-sm focus:ring-2 focus:ring-brand-sage outline-none w-64 text-brand-navy dark:text-white"
                />
                <Search className="absolute left-3 w-4 h-4 text-brand-slate opacity-60" />
                <button type="submit" className="absolute right-1.5 p-1 bg-brand-sage/20 rounded-full text-brand-navy dark:text-white hover:bg-brand-sage/40 transition-colors">
                    <Zap size={14} />
                </button>
             </form>
             
             <button onClick={onClose} className="p-2 hover:bg-brand-sage/20 rounded-full transition-colors text-brand-slate">
               <X size={20} />
             </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-brand-sage/20 dark:border-brand-navy bg-white/30 dark:bg-brand-slate/50 px-6 overflow-x-auto">
           <button 
             onClick={() => setActiveTab('overview')}
             className={`px-4 py-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'overview' ? 'border-brand-sage text-brand-navy dark:text-white' : 'border-transparent text-brand-slate/70 hover:text-brand-navy dark:hover:text-white'}`}
           >
             <TrendingUp size={16} /> Progress & Trends
           </button>
           <button 
             onClick={() => setActiveTab('learn')}
             className={`px-4 py-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'learn' ? 'border-brand-sage text-brand-navy dark:text-white' : 'border-transparent text-brand-slate/70 hover:text-brand-navy dark:hover:text-white'}`}
           >
             <BookOpen size={16} /> Courses & Hackathons
           </button>
           <button 
             onClick={() => setActiveTab('projects')}
             className={`px-4 py-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'projects' ? 'border-brand-sage text-brand-navy dark:text-white' : 'border-transparent text-brand-slate/70 hover:text-brand-navy dark:hover:text-white'}`}
           >
             <Code size={16} /> Projects
           </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-white/40 dark:bg-brand-navy/40">
          
          {isLoading && !insights ? (
             <div className="flex flex-col items-center justify-center h-full text-brand-slate dark:text-gray-400">
               <Loader2 className="animate-spin mb-4 text-brand-sage" size={32} />
               <p>Curating recommendations for your domain...</p>
             </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Domain Analysis */}
                  {insights?.domainAnalysis && (
                    <div className="bg-gradient-to-r from-brand-navy to-brand-slate p-6 rounded-2xl shadow-lg text-white">
                      <div className="flex items-start gap-3">
                         <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                            <Sparkles size={20} className="text-brand-cream" />
                         </div>
                         <div>
                            <h3 className="font-bold text-lg mb-1 text-brand-cream">
                                {domain ? `Analysis: ${domain}` : 'Learning Path Analysis'}
                            </h3>
                            <p className="text-gray-200 text-sm leading-relaxed opacity-90">
                                {insights.domainAnalysis}
                            </p>
                         </div>
                      </div>
                    </div>
                  )}

                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-brand-slate p-5 rounded-2xl border border-brand-sage/20 dark:border-brand-navy shadow-sm">
                      <p className="text-brand-slate dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Quizzes</p>
                      <p className="text-3xl font-bold text-brand-navy dark:text-white">{totalQuizzes}</p>
                    </div>
                    <div className="bg-white dark:bg-brand-slate p-5 rounded-2xl border border-brand-sage/20 dark:border-brand-navy shadow-sm">
                      <p className="text-brand-slate dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Average Score</p>
                      <p className={`text-3xl font-bold ${avgScore >= 80 ? 'text-green-600' : avgScore >= 60 ? 'text-yellow-600' : 'text-red-500'}`}>{avgScore}%</p>
                    </div>
                    <div className="bg-white dark:bg-brand-slate p-5 rounded-2xl border border-brand-sage/20 dark:border-brand-navy shadow-sm">
                      <p className="text-brand-slate dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Current Streak</p>
                      <div className="flex items-center gap-2">
                        <Flame className="text-orange-500 fill-orange-500" size={24} />
                        <p className="text-3xl font-bold text-brand-navy dark:text-white">{user.streak}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Suggested Quizzes */}
                    <div className="bg-white dark:bg-brand-slate p-6 rounded-2xl border border-brand-sage/20 dark:border-brand-navy shadow-sm">
                        <div className="flex items-center gap-2 mb-4 text-brand-navy dark:text-brand-cream">
                            <Target size={20} />
                            <h3 className="font-bold text-brand-navy dark:text-white">Recommended Quizzes</h3>
                        </div>
                        <ul className="space-y-3">
                            {insights?.suggestedQuizTopics.map((topic, i) => (
                                <li key={i} className="flex items-center gap-3 p-3 rounded-xl bg-brand-cream/50 dark:bg-brand-navy/30 hover:bg-brand-sage/20 transition-colors">
                                    <div className="w-8 h-8 rounded-full bg-brand-sage/20 flex items-center justify-center text-brand-navy dark:text-brand-sage font-bold text-xs">
                                        {i+1}
                                    </div>
                                    <span className="text-sm font-medium text-brand-slate dark:text-gray-200">{topic}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Global Trends */}
                    <div className="bg-white dark:bg-brand-slate p-6 rounded-2xl border border-brand-sage/20 dark:border-brand-navy shadow-sm">
                        <div className="flex items-center gap-2 mb-4 text-brand-sage">
                            <Globe size={20} />
                            <h3 className="font-bold text-brand-navy dark:text-white">Global Trends in Domain</h3>
                        </div>
                        <div className="space-y-4">
                            {insights?.globalTrends.map((trend, i) => (
                                <div key={i} className="relative pl-4 border-l-2 border-brand-sage/40">
                                    <h4 className="text-sm font-bold text-brand-navy dark:text-white">{trend.topic}</h4>
                                    <p className="text-xs text-brand-slate dark:text-gray-400 mt-0.5">{trend.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'learn' && (
                <div className="space-y-8 animate-fade-in">
                  
                  {/* Courses Grid */}
                  <div>
                    <h3 className="text-lg font-bold text-brand-navy dark:text-white mb-4 flex items-center gap-2">
                        <BookOpen size={20} className="text-brand-sage" />
                        Curated Courses
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Free Courses */}
                        <div className="space-y-4">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-brand-sage mb-2">Free Resources</h4>
                            {insights?.freeCourses.map((course, i) => (
                                <div key={i} className="bg-white dark:bg-brand-slate p-4 rounded-xl border border-brand-sage/20 dark:border-brand-navy shadow-sm hover:border-brand-sage transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-bold bg-green-100 text-green-800 px-2 py-0.5 rounded-full">FREE</span>
                                            <h5 className="font-bold text-brand-navy dark:text-white mt-2">{course.title}</h5>
                                            <p className="text-xs text-brand-slate dark:text-gray-400 mt-1">{course.provider}</p>
                                        </div>
                                        <ExternalLink size={16} className="text-gray-400" />
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                         {/* Paid Courses */}
                         <div className="space-y-4">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-brand-navy dark:text-brand-cream mb-2">Professional Certifications (Paid)</h4>
                            {insights?.paidCourses.map((course, i) => (
                                <div key={i} className="bg-white dark:bg-brand-slate p-4 rounded-xl border border-brand-sage/20 dark:border-brand-navy shadow-sm hover:border-brand-navy transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-bold bg-brand-navy/10 text-brand-navy dark:bg-white/10 dark:text-white px-2 py-0.5 rounded-full">PAID CERTIFICATION</span>
                                            <h5 className="font-bold text-brand-navy dark:text-white mt-2">{course.title}</h5>
                                            <p className="text-xs text-brand-slate dark:text-gray-400 mt-1">{course.provider}</p>
                                        </div>
                                        <ExternalLink size={16} className="text-gray-400" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                  </div>

                  {/* Hackathons */}
                  <div>
                    <h3 className="text-lg font-bold text-brand-navy dark:text-white mb-4 flex items-center gap-2">
                        <Award size={20} className="text-orange-500" />
                        Upcoming Hackathons & Competitions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {insights?.hackathons.map((hack, i) => (
                            <div key={i} className="bg-gradient-to-br from-brand-slate to-brand-navy text-white p-5 rounded-2xl shadow-lg relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-sage/20 rounded-full blur-2xl group-hover:bg-brand-sage/30 transition-colors"></div>
                                <h4 className="font-bold text-lg relative z-10">{hack.name}</h4>
                                <span className="inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] font-medium mt-1 mb-2 border border-white/10">{hack.focusArea}</span>
                                <p className="text-sm text-gray-300 relative z-10">{hack.description}</p>
                            </div>
                        ))}
                    </div>
                  </div>

                </div>
              )}

              {activeTab === 'projects' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                  {insights?.projects.map((proj, i) => (
                    <div key={i} className="bg-white dark:bg-brand-slate p-6 rounded-2xl border border-brand-sage/20 dark:border-brand-navy shadow-sm hover:shadow-md transition-shadow flex flex-col">
                       <div className="flex items-center justify-between mb-3">
                         <div className="p-2 bg-brand-sage/20 rounded-lg text-brand-navy dark:text-white">
                           <Target size={20} />
                         </div>
                         <span className="text-xs font-semibold px-2 py-1 bg-gray-100 dark:bg-brand-navy text-gray-600 dark:text-gray-300 rounded">
                           {proj.difficulty}
                         </span>
                       </div>
                       <h4 className="text-lg font-bold text-brand-navy dark:text-white mb-2">{proj.title}</h4>
                       <p className="text-sm text-brand-slate dark:text-gray-300 mb-4 flex-1">{proj.description}</p>
                       
                       <div className="flex flex-wrap gap-2 mt-auto">
                         {proj.technologies.map((tech, t) => (
                           <span key={t} className="text-[10px] font-medium px-2 py-1 bg-gray-100 dark:bg-brand-navy/50 text-gray-600 dark:text-gray-400 rounded-md">
                             {tech}
                           </span>
                         ))}
                       </div>
                    </div>
                  ))}
                  <div className="col-span-full">
                     <button 
                      onClick={handleGenerateInsights} 
                      className="w-full py-3 text-sm font-bold text-brand-navy hover:bg-brand-cream dark:text-white dark:hover:bg-brand-navy rounded-xl transition-colors border border-dashed border-brand-slate"
                    >
                      Generate New Project Ideas
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardModal;