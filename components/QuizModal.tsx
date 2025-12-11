import React, { useState } from 'react';
import { Quiz, QuizQuestion } from '../types';
import { X, CheckCircle, XCircle, Award, ArrowRight } from 'lucide-react';

interface QuizModalProps {
  quiz: Quiz | null;
  isOpen: boolean;
  onClose: (score?: number, total?: number) => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ quiz, isOpen, onClose }) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  if (!isOpen || !quiz) return null;

  const currentQ = quiz.questions[currentQuestionIdx];

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === currentQ.correctAnswerIndex) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < quiz.questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  const resetQuiz = () => {
    // Pass results back when closing
    onClose(score, quiz.questions.length);
    
    // Reset local state after a small delay to allow animation
    setTimeout(() => {
        setCurrentQuestionIdx(0);
        setSelectedOption(null);
        setIsAnswered(false);
        setScore(0);
        setShowResults(false);
    }, 300);
  };

  const handleClose = () => {
      onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-brand-cream dark:bg-brand-slate w-full max-w-2xl rounded-3xl shadow-2xl border border-white/40 dark:border-brand-navy overflow-hidden flex flex-col relative animate-slide-up max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-brand-sage/20 dark:border-brand-navy flex justify-between items-center bg-white/50 dark:bg-brand-navy/30">
          <div>
            <span className="text-xs font-bold text-brand-sage uppercase tracking-wider">Skill Assessment</span>
            <h2 className="text-xl font-bold text-brand-navy dark:text-white leading-tight mt-1">{quiz.title}</h2>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-brand-sage/20 rounded-full transition-colors text-brand-slate dark:text-gray-300">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {!showResults ? (
            <div className="flex flex-col gap-6">
              
              {/* Progress Bar */}
              <div className="w-full bg-white dark:bg-brand-navy h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-brand-sage h-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIdx + 1) / quiz.questions.length) * 100}%` }}
                />
              </div>

              {/* Question */}
              <div className="space-y-4">
                <span className="text-sm font-medium text-brand-slate dark:text-gray-400">Question {currentQuestionIdx + 1} of {quiz.questions.length}</span>
                <p className="text-lg font-bold text-brand-navy dark:text-white">{currentQ.question}</p>
              </div>

              {/* Options */}
              <div className="grid gap-3">
                {currentQ.options.map((option, idx) => {
                  let styles = "border-brand-sage/30 hover:border-brand-sage dark:border-brand-navy dark:hover:border-brand-cream hover:bg-white dark:hover:bg-brand-navy";
                  
                  if (isAnswered) {
                    if (idx === currentQ.correctAnswerIndex) {
                      styles = "border-green-500 bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300";
                    } else if (idx === selectedOption) {
                      styles = "border-red-500 bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
                    } else {
                      styles = "opacity-50 border-gray-300 dark:border-brand-navy";
                    }
                  } else if (selectedOption === idx) {
                    styles = "border-brand-navy bg-brand-navy/10 dark:border-white dark:bg-white/10";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionClick(idx)}
                      disabled={isAnswered}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all relative flex items-center justify-between group ${styles}`}
                    >
                      <span className="font-medium">{option}</span>
                      {isAnswered && idx === currentQ.correctAnswerIndex && <CheckCircle className="text-green-600 dark:text-green-400" size={20} />}
                      {isAnswered && idx === selectedOption && idx !== currentQ.correctAnswerIndex && <XCircle className="text-red-600 dark:text-red-400" size={20} />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {isAnswered && (
                <div className="bg-brand-sage/20 p-4 rounded-xl border border-brand-sage/30 animate-fade-in">
                  <p className="text-sm text-brand-navy dark:text-white">
                    <span className="font-bold">Explanation:</span> {currentQ.explanation}
                  </p>
                </div>
              )}

            </div>
          ) : (
            <div className="text-center py-8 animate-slide-up">
              <div className="w-24 h-24 bg-brand-cream dark:bg-brand-navy rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Award className="w-12 h-12 text-brand-sage" />
              </div>
              <h3 className="text-2xl font-bold text-brand-navy dark:text-white mb-2">Quiz Completed!</h3>
              <p className="text-brand-slate dark:text-gray-300 mb-6">You scored <strong className="text-brand-sage text-xl">{score}</strong> out of {quiz.questions.length}</p>
              
              <button 
                onClick={resetQuiz}
                className="bg-brand-navy hover:bg-brand-slate text-white px-8 py-3 rounded-xl font-bold transition-colors shadow-lg"
              >
                Close Assessment & Save
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {!showResults && (
          <div className="p-4 border-t border-brand-sage/20 dark:border-brand-navy flex justify-end">
            <button 
              onClick={nextQuestion}
              disabled={!isAnswered}
              className="flex items-center gap-2 bg-brand-navy hover:bg-brand-slate disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 text-white px-6 py-2.5 rounded-xl font-bold transition-all"
            >
              {currentQuestionIdx === quiz.questions.length - 1 ? 'Finish' : 'Next Question'}
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;