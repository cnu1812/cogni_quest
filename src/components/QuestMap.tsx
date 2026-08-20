import React from 'react';
import { Subject, QuestNode } from '../types';
import { Star, Lock, Play, CheckCircle2, Swords, Mic, Camera, BookOpen, Brain, Sparkles, Trophy } from 'lucide-react';
import { soundManager } from '../services/audioService';
import { LumiMascot } from './LumiMascot';

interface QuestMapProps {
  subjects: Subject[];
  activeSubjectId: string;
  onSelectSubject: (subjectId: string) => void;
  onSelectNode: (node: QuestNode, subject: Subject) => void;
  onOpenCustomModal: () => void;
}

export const QuestMap: React.FC<QuestMapProps> = ({
  subjects,
  activeSubjectId,
  onSelectSubject,
  onSelectNode,
  onOpenCustomModal
}) => {
  const currentSubject = subjects.find(s => s.id === activeSubjectId) || subjects[0];

  const getNodeIcon = (type: string, status: string) => {
    if (status === 'locked') return <Lock className="w-5 h-5 text-slate-400" />;
    switch (type) {
      case 'story': return <BookOpen className="w-5 h-5" />;
      case 'quiz': return <Brain className="w-5 h-5" />;
      case 'voice': return <Mic className="w-5 h-5 text-purple-600" />;
      case 'camera': return <Camera className="w-5 h-5 text-indigo-600" />;
      case 'boss': return <Swords className="w-6 h-6 text-amber-500 animate-pulse" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const getStarRating = (stars: number) => {
    return (
      <div className="flex items-center gap-0.5 justify-center mt-1">
        {[1, 2, 3].map((starIdx) => (
          <Star
            key={starIdx}
            className={`w-3.5 h-3.5 ${
              starIdx <= stars
                ? 'text-amber-400 fill-amber-400 drop-shadow-sm'
                : 'text-slate-300 fill-slate-100'
            }`}
          />
        ))}
      </div>
    );
  };

  // Calculate subject progress %
  const completedCount = currentSubject.nodes.filter(n => n.status === 'completed' || n.status === 'mastered').length;
  const progressPercent = Math.round((completedCount / currentSubject.nodes.length) * 100);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Subject Tabs Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {subjects.map((subj) => (
          <button
            key={subj.id}
            onClick={() => {
              soundManager.playClick();
              onSelectSubject(subj.id);
            }}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl font-bold text-sm whitespace-nowrap transition-all border ${
              subj.id === activeSubjectId
                ? 'bg-sage-500 text-white border-sage-600 shadow-soft-3d'
                : 'bg-white text-slate-600 hover:bg-cream-100 border-cream-200 shadow-sm'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>{subj.title}</span>
            {subj.isCustom && (
              <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-md uppercase font-extrabold">
                Custom
              </span>
            )}
          </button>
        ))}

        <button
          onClick={onOpenCustomModal}
          className="btn-3d-lavender text-xs px-3.5 py-2 rounded-2xl font-bold flex items-center gap-1.5 whitespace-nowrap ml-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>+ Create AI Topic</span>
        </button>
      </div>

      {/* Subject Overview Card with Soothing Aesthetic */}
      <div className="glass-card-soothing rounded-3xl p-6 border border-white/80 shadow-card-soothing relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-mint-100 text-sage-800 border border-mint-200">
              {currentSubject.category}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {currentSubject.nodes.length} Adaptive Modules
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 font-rounded">
            {currentSubject.title}
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            {currentSubject.description}
          </p>

          {/* Progress Bar */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-xs font-bold text-slate-600">
              <span>Path Mastery</span>
              <span>{progressPercent}% Complete</span>
            </div>
            <div className="w-full h-3 bg-cream-200 rounded-full overflow-hidden p-0.5 border border-cream-300">
              <div
                className="h-full bg-gradient-to-r from-sage-400 to-mint-400 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Mascot Greeting */}
        <LumiMascot
          mood={progressPercent > 50 ? 'celebrate' : 'encouraging'}
          speechBubbleText={`Welcome to ${currentSubject.title}! I'll guide you step by step with personalized hints.`}
        />
      </div>

      {/* Duolingo-style Winding Adventure Path */}
      <div className="relative py-12 flex flex-col items-center space-y-16">
        
        {/* Background Winding SVG Path */}
        <div className="absolute inset-0 pointer-events-none flex justify-center">
          <svg className="w-full max-w-md h-full" viewBox="0 0 400 800" fill="none">
            <path
              d="M 200 40 C 320 120, 320 220, 200 300 C 80 380, 80 480, 200 560 C 320 640, 320 720, 200 780"
              stroke="#D1FAE5"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="8 8"
            />
          </svg>
        </div>

        {/* Quest Nodes */}
        {currentSubject.nodes.map((node, index) => {
          // Calculate horizontal zig-zag offset
          const offsetClasses = [
            'translate-x-0',
            'translate-x-12 sm:translate-x-24',
            'translate-x-0',
            '-translate-x-12 sm:-translate-x-24',
            'translate-x-0'
          ];
          const offsetClass = offsetClasses[index % offsetClasses.length];

          const isCompleted = node.status === 'completed' || node.status === 'mastered';
          const isAvailable = node.status === 'available';
          const isLocked = node.status === 'locked';

          return (
            <div key={node.id} className={`relative z-10 flex flex-col items-center group transition-transform ${offsetClass}`}>
              
              {/* Pulsing Aura if Available */}
              {isAvailable && (
                <div className="absolute -inset-3 rounded-full bg-sage-400/30 animate-ping pointer-events-none"></div>
              )}

              {/* Main Node Button */}
              <button
                disabled={isLocked}
                onClick={() => {
                  soundManager.playClick();
                  onSelectNode(node, currentSubject);
                }}
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center font-bold transition-all transform ${
                  isCompleted
                    ? 'bg-gradient-to-tr from-sage-500 to-mint-400 text-white shadow-soft-3d hover:scale-105'
                    : isAvailable
                    ? 'bg-gradient-to-tr from-mint-400 to-sage-400 text-white shadow-soft-3d hover:scale-110 ring-4 ring-mint-200'
                    : node.type === 'boss'
                    ? 'bg-gradient-to-tr from-purple-600 to-lavender-500 text-white shadow-lavender-3d hover:scale-105'
                    : 'bg-cream-200 text-slate-400 border-2 border-cream-300 shadow-inner'
                }`}
              >
                {/* Node Icon */}
                <div className="mb-0.5">
                  {getNodeIcon(node.type, node.status)}
                </div>

                <span className="text-[10px] sm:text-xs tracking-wider uppercase font-rounded">
                  Lvl {node.level}
                </span>

                {/* Stars */}
                {isCompleted && getStarRating(node.stars)}
              </button>

              {/* Title Card Badge Below Node */}
              <div className="mt-3 text-center bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-cream-200 shadow-sm max-w-[180px]">
                <h4 className="font-rounded font-bold text-xs text-slate-800 truncate">
                  {node.title}
                </h4>
                <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500 mt-0.5">
                  <span className="capitalize font-semibold text-sage-700">{node.type}</span>
                  <span>•</span>
                  <span className="text-peach-600 font-bold">+{node.xpReward} XP</span>
                </div>
              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
};
