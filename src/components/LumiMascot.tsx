import React from 'react';
import { Volume2, Sparkles, HeartHandshake, Lightbulb, Smile, MessageCircle } from 'lucide-react';

interface LumiMascotProps {
  mood?: 'happy' | 'curious' | 'encouraging' | 'thinking' | 'celebrate';
  speechBubbleText?: string;
  isSpeaking?: boolean;
  onMascotClick?: () => void;
  compact?: boolean;
}

export const LumiMascot: React.FC<LumiMascotProps> = ({
  mood = 'happy',
  speechBubbleText,
  isSpeaking = false,
  onMascotClick,
  compact = false
}) => {

  const getMoodIcon = () => {
    switch (mood) {
      case 'thinking': return <Lightbulb className="w-4 h-4 text-amber-500 animate-pulse" />;
      case 'encouraging': return <HeartHandshake className="w-4 h-4 text-rose-500" />;
      case 'celebrate': return <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />;
      case 'curious': return <MessageCircle className="w-4 h-4 text-lavender-500" />;
      default: return <Smile className="w-4 h-4 text-sage-600" />;
    }
  };

  return (
    <div className={`relative flex items-end gap-3 ${compact ? 'scale-90' : ''}`}>
      
      {/* Lumi's Animated Floating Avatar */}
      <div 
        onClick={onMascotClick}
        className="relative group cursor-pointer animate-float flex-shrink-0"
      >
        {/* Soft Aura Glow */}
        <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-mint-300 via-sage-300 to-lavender-300 blur-md opacity-60 group-hover:opacity-100 transition-opacity"></div>
        
        {/* Lumi Body */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-sage-400 via-mint-300 to-lavender-200 p-1 shadow-lg border-2 border-white flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            {/* Body Shape */}
            <circle cx="50" cy="52" r="38" fill="url(#lumiGrad)" />
            
            {/* Cute Sprout Antenna */}
            <path d="M 50 14 C 45 6, 35 10, 42 20" fill="none" stroke="#2E936D" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 50 14 C 55 6, 65 10, 58 20" fill="none" stroke="#3EB489" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="50" cy="14" r="3.5" fill="#F59E0B" />

            {/* Face Expressions */}
            {mood === 'happy' || mood === 'celebrate' ? (
              <>
                {/* Happy Arc Eyes */}
                <path d="M 33 46 Q 40 38 47 46" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
                <path d="M 53 46 Q 60 38 67 46" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
                {/* Cute Open Mouth */}
                <path d="M 42 58 Q 50 68 58 58 Z" fill="#E11D48" />
              </>
            ) : mood === 'thinking' ? (
              <>
                <circle cx="40" cy="45" r="4" fill="#1E293B" />
                <circle cx="60" cy="42" r="4" fill="#1E293B" />
                <path d="M 44 60 Q 50 56 56 60" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : (
              <>
                {/* Big Curious Eyes */}
                <circle cx="38" cy="45" r="5" fill="#1E293B" />
                <circle cx="62" cy="45" r="5" fill="#1E293B" />
                <circle cx="40" cy="43" r="1.8" fill="#FFFFFF" />
                <circle cx="64" cy="43" r="1.8" fill="#FFFFFF" />
                <path d="M 44 58 Q 50 64 56 58" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}

            {/* Soft Rosy Cheeks */}
            <ellipse cx="30" cy="54" rx="5" ry="3" fill="#FF8A65" opacity="0.6" />
            <ellipse cx="70" cy="54" rx="5" ry="3" fill="#FF8A65" opacity="0.6" />

            {/* Gradient Definition */}
            <defs>
              <linearGradient id="lumiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6F9F2" />
                <stop offset="60%" stopColor="#C3F0E0" />
                <stop offset="100%" stopColor="#94E2C7" />
              </linearGradient>
            </defs>
          </svg>

          {/* Speaking Audio Wave Badge */}
          {isSpeaking && (
            <div className="absolute -bottom-1.5 -right-1.5 bg-lavender-600 text-white p-1 rounded-full shadow-md animate-pulse">
              <Volume2 className="w-3.5 h-3.5" />
            </div>
          )}
        </div>
      </div>

      {/* Speech Bubble */}
      {speechBubbleText && (
        <div className="relative max-w-sm bg-white border border-sage-200/90 rounded-2xl p-3 sm:p-4 shadow-card-soothing text-slate-700 text-xs sm:text-sm font-medium animate-fadeIn">
          {/* Arrow */}
          <div className="absolute -left-2 bottom-4 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-white border-b-8 border-b-transparent"></div>
          
          <div className="flex items-center gap-1.5 font-bold text-sage-700 text-xs mb-1">
            {getMoodIcon()}
            <span>Lumi AI Companion</span>
          </div>

          <p className="leading-relaxed text-slate-600">{speechBubbleText}</p>
        </div>
      )}

    </div>
  );
};
