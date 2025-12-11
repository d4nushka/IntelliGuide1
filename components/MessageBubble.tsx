import React from 'react';
import { User, Bot, Sparkles } from 'lucide-react';
import { Role, Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  // Improved text formatting
  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => {
      // List items
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const content = line.trim().substring(2);
        return (
          <div key={i} className="flex gap-2 ml-1 mb-1">
            <span className="text-brand-sage dark:text-brand-sage mt-1.5">•</span>
            <span>{processInlineFormatting(content)}</span>
          </div>
        );
      }
      
      // Numbered lists (simple detection)
      if (/^\d+\.\s/.test(line.trim())) {
         return (
          <div key={i} className="ml-1 mb-1">
             {processInlineFormatting(line)}
          </div>
         );
      }

      // Empty lines
      if (!line.trim()) {
        return <div key={i} className="h-2" />;
      }

      return <div key={i} className="min-h-[1.4em] mb-0.5">{processInlineFormatting(line)}</div>;
    });
  };

  const processInlineFormatting = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} className="font-bold text-brand-navy dark:text-white">{part.slice(2, -2)}</strong>;
      }
      return <span key={j}>{part}</span>;
    });
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-pop-in mb-6 group`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 ${
          isUser 
            ? 'bg-brand-navy text-white' 
            : 'bg-brand-sage text-white border border-brand-cream/20'
        }`}>
          {isUser ? <User size={16} /> : <Sparkles size={16} />}
        </div>

        {/* Content */}
        <div className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
          {/* Image if exists */}
          {message.image && (
            <div className="rounded-2xl overflow-hidden border-2 border-white dark:border-brand-slate shadow-lg max-w-xs transition-transform hover:scale-[1.02] duration-300">
              <img 
                src={`data:image/jpeg;base64,${message.image}`} 
                alt="User upload" 
                className="w-full h-auto object-cover"
              />
            </div>
          )}
          
          {/* Text Bubble */}
          <div className={`px-5 py-4 shadow-sm text-[15px] leading-relaxed relative ${
            isUser 
              ? 'bg-brand-navy text-white rounded-[20px] rounded-tr-sm shadow-md' 
              : 'bg-white/90 dark:bg-brand-slate/90 backdrop-blur-sm text-brand-navy dark:text-brand-cream border border-brand-sage/20 dark:border-brand-navy rounded-[20px] rounded-tl-sm shadow-sm'
          }`}>
             <div className="whitespace-pre-wrap font-normal tracking-wide">
               {formatText(message.text)}
             </div>
          </div>
          
          {/* Timestamp */}
          <span className={`text-[10px] font-medium px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
            isUser ? 'text-brand-slate' : 'text-brand-slate dark:text-gray-400'
          }`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

      </div>
    </div>
  );
};

export default MessageBubble;