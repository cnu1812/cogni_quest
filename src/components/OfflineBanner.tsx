import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, X, Sparkles } from 'lucide-react';

interface OfflineBannerProps {
  show: boolean;
  onDismiss: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ show, onDismiss }) => {
  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[92%] animate-fadeIn">
      <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 shadow-floating text-sm font-medium text-amber-900">
        <WifiOff className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <span className="font-bold block text-amber-800 text-xs uppercase tracking-wide mb-0.5">
            AI running in Offline Mode
          </span>
          <span className="text-xs text-amber-700 leading-snug">
            Groq API quota reached or network unavailable. CogniQuest is using a rich curated offline content bank — all learning continues seamlessly. 🌱
          </span>
        </div>
        <button onClick={onDismiss} className="text-amber-500 hover:text-amber-800 shrink-0 mt-0.5">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
