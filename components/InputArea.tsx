import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, X, Loader2, Paperclip, Mic, MicOff } from 'lucide-react';
import { fileToBase64 } from '../utils/fileHelpers';

interface InputAreaProps {
  onSend: (text: string, imageBase64?: string) => void;
  disabled: boolean;
}

// Add type for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

const InputArea: React.FC<InputAreaProps> = ({ onSend, disabled }) => {
  const [text, setText] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setText(''); // Optional: Clear text before starting new dictation? Or append? Let's append in logic above.
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSend = () => {
    if ((!text.trim() && !imageBase64) || disabled) return;
    onSend(text, imageBase64 || undefined);
    setText('');
    setImageBase64(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setImageBase64(base64);
      } catch (err) {
        console.error("Failed to read file", err);
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = () => setImageBase64(null);

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-20 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto">
        <div className="flex flex-col gap-2">
          
          {/* Image Preview - Floats above input */}
          {imageBase64 && (
            <div className="self-start relative animate-slide-up">
              <div className="relative w-20 h-20 group">
                <img 
                  src={`data:image/jpeg;base64,${imageBase64}`} 
                  alt="Preview" 
                  className="w-full h-full object-cover rounded-xl border-2 border-white dark:border-brand-slate shadow-lg"
                />
                <button 
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-brand-navy text-white rounded-full p-1 shadow-md hover:bg-red-500 transition-colors transform hover:scale-110"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Floating Input Bar */}
          <div className="bg-white/90 dark:bg-brand-slate/90 backdrop-blur-xl border border-brand-sage/20 dark:border-brand-navy shadow-xl rounded-3xl p-2 pl-4 flex items-end gap-2 ring-1 ring-brand-navy/5 focus-within:ring-brand-sage/40 transition-all duration-300">
            
            <button 
              className="p-2.5 mb-0.5 text-brand-slate dark:text-gray-300 hover:text-brand-sage hover:bg-brand-cream dark:hover:bg-brand-navy/50 rounded-full transition-all duration-200"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              title="Upload Image"
            >
              <Paperclip size={20} className="transform rotate-45" />
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "Listening..." : "Ask anything..."}
              className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 min-h-[52px] py-3.5 text-brand-navy dark:text-brand-cream placeholder:text-gray-400 text-[15px]"
              rows={1}
              disabled={disabled}
            />

            {/* Voice Input Button */}
            <button 
              onClick={toggleListening}
              disabled={disabled}
              className={`p-2.5 mb-0.5 rounded-full transition-all duration-200 ${
                isListening 
                  ? 'bg-red-50 text-red-600 animate-pulse' 
                  : 'text-brand-slate dark:text-gray-300 hover:text-brand-sage hover:bg-brand-cream dark:hover:bg-brand-navy/50'
              }`}
              title="Voice Input"
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>

            {/* Send Button */}
            <button 
              onClick={handleSend}
              disabled={(!text.trim() && !imageBase64) || disabled}
              className={`p-3 mb-0.5 rounded-2xl shadow-sm transition-all duration-300 flex items-center justify-center
                ${(!text.trim() && !imageBase64) || disabled 
                  ? 'bg-gray-200 dark:bg-brand-navy text-gray-400 cursor-not-allowed' 
                  : 'bg-brand-sage text-white hover:bg-brand-slate hover:shadow-lg transform active:scale-95'
                }`}
            >
              {disabled ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
          
          <div className="text-center pb-2 pt-1">
            <p className="text-[10px] text-brand-slate/60 dark:text-gray-500 font-medium">
              EduMind can make mistakes. Consider checking important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputArea;