import React from 'react';
import { UserStats } from '../types';
import { Flame, Heart, Sparkles, Gem, Volume2, VolumeX, Brain, Camera, Mic, Compass } from 'lucide-react';
import { soundManager } from '../services/audioService';

interface HeaderNavbarProps {
  stats: UserStats;
  activeTab: 'map' | 'brain' | 'badges';
  setActiveTab: (tab: 'map' | 'brain' | 'badges') => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  onOpenCustomModal: () => void;
  cameraActive: boolean;
  micActive: boolean;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  stats,
  activeTab,
  setActiveTab,
  isMuted,
  setIsMuted,
  onOpenCustomModal,
  cameraActive,
  micActive
}) => {
  const handleToggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-cream-200/80 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('map')}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sage-500 to-mint-300 flex items-center justify-center text-white shadow-md shadow-sage-500/20 transform hover:rotate-6 transition-transform">
              <Brain className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-rounded font-extrabold text-xl tracking-tight bg-gradient-to-r from-sage-700 via-sage-600 to-lavender-600 bg-clip-text text-transparent">
                CogniQuest AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-sage-100 text-sage-700 border border-sage-200">
                Adaptive Eye-Feast
              </span>
            </div>
          </div>

          {/* Navigation Pill Switcher */}
          <div className="flex items-center gap-1 bg-cream-100 p-1 rounded-2xl border border-cream-200">
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('map'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'map'
                  ? 'bg-white text-sage-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Quest Map</span>
            </button>
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('brain'); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'brain'
                  ? 'bg-white text-lavender-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Brain Matrix</span>
            </button>
          </div>
        </div>

        {/* Gamified User Status Indicators */}
        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto justify-end overflow-x-auto py-1">
          
          {/* Multimodal Active Status Pills */}
          <div className="hidden lg:flex items-center gap-1.5 mr-2">
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              micActive ? 'bg-mint-100 text-sage-700 border-mint-300' : 'bg-slate-100 text-slate-400 border-slate-200'
            }`}>
              <Mic className="w-3 h-3" />
              <span>Voice</span>
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              cameraActive ? 'bg-lavender-100 text-lavender-700 border-lavender-300' : 'bg-slate-100 text-slate-400 border-slate-200'
            }`}>
              <Camera className="w-3 h-3" />
              <span>Camera Vision</span>
            </div>
          </div>

          {/* XP Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-peach-50 border border-peach-200 shadow-sm">
            <Sparkles className="w-4 h-4 text-peach-500 fill-peach-400 animate-pulse" />
            <span className="font-rounded font-bold text-sm text-peach-700">{stats.xp} XP</span>
          </div>

          {/* Streak Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-orange-50 border border-orange-200 shadow-sm">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-400 animate-bounce" />
            <span className="font-rounded font-bold text-sm text-orange-700">{stats.streakDays} Days</span>
          </div>

          {/* Hearts Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-rose-50 border border-rose-200 shadow-sm">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-400" />
            <span className="font-rounded font-bold text-sm text-rose-700">{stats.hearts}/{stats.maxHearts}</span>
          </div>

          {/* Gems Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-teal-50 border border-teal-200 shadow-sm">
            <Gem className="w-4 h-4 text-teal-500 fill-teal-300" />
            <span className="font-rounded font-bold text-sm text-teal-700">{stats.gems}</span>
          </div>

          {/* Mute Button */}
          <button
            onClick={handleToggleMute}
            className="p-2 rounded-2xl bg-cream-100 hover:bg-cream-200 border border-cream-200 text-slate-600 transition-colors"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-sage-600" />}
          </button>

          {/* Custom Subject Generator Button */}
          <button
            onClick={() => { soundManager.playClick(); onOpenCustomModal(); }}
            className="btn-3d-sage text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>+ AI Quest</span>
          </button>
        </div>

      </div>
    </header>
  );
};
