import React, { useState, useEffect } from 'react';
import { X, Save, FileText } from 'lucide-react';
import { Note } from '../types';

interface NotesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotesSidebar: React.FC<NotesSidebarProps> = ({ isOpen, onClose }) => {
  const [noteContent, setNoteContent] = useState('');
  const [savedStatus, setSavedStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('intelliGuide_notes');
    if (saved) setNoteContent(saved);
  }, []);

  const handleSave = () => {
    setSavedStatus('saving');
    setTimeout(() => {
      localStorage.setItem('intelliGuide_notes', noteContent);
      setSavedStatus('saved');
      setTimeout(() => setSavedStatus('idle'), 2000);
    }, 500);
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-brand-navy/30 backdrop-blur-[2px] z-40 transition-opacity"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-full md:w-96 bg-brand-cream dark:bg-brand-slate border-l border-brand-sage/30 dark:border-brand-navy shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          
          <div className="p-4 border-b border-brand-sage/20 dark:border-brand-navy flex items-center justify-between">
            <div className="flex items-center gap-2 text-brand-navy dark:text-white">
              <FileText size={20} />
              <h2 className="font-bold text-lg">Study Notes</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-brand-sage/20 rounded-full transition-colors text-brand-slate dark:text-gray-300">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 p-4">
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Start typing your notes here..."
              className="w-full h-full resize-none bg-white dark:bg-brand-navy/50 rounded-xl p-4 border border-brand-sage/20 dark:border-brand-navy focus:ring-2 focus:ring-brand-sage outline-none text-brand-navy dark:text-white leading-relaxed placeholder:text-gray-400"
            />
          </div>

          <div className="p-4 border-t border-brand-sage/20 dark:border-brand-navy">
            <button 
              onClick={handleSave}
              className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                savedStatus === 'saved' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-brand-navy hover:bg-brand-slate dark:bg-brand-sage dark:hover:bg-brand-sage/80 text-white'
              }`}
            >
              <Save size={18} />
              {savedStatus === 'saving' ? 'Saving...' : savedStatus === 'saved' ? 'Saved!' : 'Save Notes'}
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default NotesSidebar;