import React from 'react';
import { LearnerKnowledgeState, Badge, UserStats } from '../types';
import { Brain, Sparkles, Trophy, Flame, AlertTriangle, CheckCircle2, RefreshCw, BarChart2, Shield, Layers } from 'lucide-react';
import { calculateSpacedRepetitionDecay } from '../services/knowledgeEngine';
import { soundManager } from '../services/audioService';

interface KnowledgeDashboardProps {
  knowledgeState: LearnerKnowledgeState;
  userStats: UserStats;
  badges: Badge[];
  onPracticeWeakSpot: (conceptId: string) => void;
}

export const KnowledgeDashboard: React.FC<KnowledgeDashboardProps> = ({
  knowledgeState,
  userStats,
  badges,
  onPracticeWeakSpot
}) => {
  const bloomLevels = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="glass-card-soothing rounded-3xl p-6 border border-white shadow-card-soothing flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-lavender-100 text-lavender-800 border border-lavender-200">
              Personalized Brain State
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Real-Time Knowledge Matrix
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 font-rounded">
            Adaptive Knowledge Intelligence
          </h2>
          <p className="text-slate-600 text-sm max-w-xl">
            CogniQuest tracks how your understanding evolves over time, predicting memory decay and adjusting question difficulty dynamically.
          </p>
        </div>

        {/* Overall Mastery Metric Card */}
        <div className="bg-white p-5 rounded-3xl border border-cream-200 shadow-sm flex items-center gap-4 min-w-[220px]">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sage-500 to-mint-300 flex items-center justify-center text-white font-rounded font-black text-xl shadow-md">
            {knowledgeState.overallMastery}%
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold">Overall Mastery</div>
            <div className="font-rounded font-bold text-slate-800 text-sm">
              {knowledgeState.overallMastery > 75 ? 'Master Scholar' : 'Steady Learner'}
            </div>
            <div className="text-[10px] text-sage-600 font-bold mt-0.5">
              Pace: {knowledgeState.learningPace}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Bloom Pyramid & Spaced Repetition */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Bloom's Taxonomy Pyramid Indicator */}
        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-lavender-600" />
              <h3 className="font-rounded font-bold text-slate-800 text-base">
                Bloom's Taxonomy Depth
              </h3>
            </div>
            <span className="text-xs font-bold text-lavender-700 bg-lavender-50 px-2.5 py-1 rounded-xl border border-lavender-200">
              Current: {knowledgeState.currentBloomLevel}
            </span>
          </div>

          {/* Pyramid Visual */}
          <div className="space-y-1.5 pt-2">
            {bloomLevels.map((lvl, index) => {
              const isCurrent = lvl === knowledgeState.currentBloomLevel;
              const isPassed = index <= bloomLevels.indexOf(knowledgeState.currentBloomLevel);
              const widthPercents = [100, 88, 76, 64, 52, 40];

              return (
                <div key={lvl} className="flex items-center justify-center">
                  <div
                    className={`py-2 px-4 rounded-xl text-xs font-bold transition-all text-center border ${
                      isCurrent
                        ? 'bg-lavender-600 text-white border-lavender-700 shadow-md ring-2 ring-lavender-300 scale-105'
                        : isPassed
                        ? 'bg-lavender-100 text-lavender-800 border-lavender-200'
                        : 'bg-cream-100 text-slate-400 border-cream-200'
                    }`}
                    style={{ width: `${widthPercents[index]}%` }}
                  >
                    {lvl}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weak Spots & Remedy Action Card */}
        <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              <h3 className="font-rounded font-bold text-slate-800 text-base">
                Active Weak Spot Targets
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Concepts identified where retention or speed is below optimal threshold.
            </p>

            <div className="space-y-3">
              {Object.values(knowledgeState.concepts)
                .filter(c => c.masteryScore < 70)
                .map(concept => (
                  <div
                    key={concept.conceptId}
                    className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-800">
                        {concept.name}
                      </div>
                      <div className="text-[10px] text-rose-700 font-semibold mt-0.5">
                        Mastery: {concept.masteryScore}% • Bloom: {concept.bloomLevel}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        soundManager.playClick();
                        onPracticeWeakSpot(concept.conceptId);
                      }}
                      className="btn-3d-peach text-[11px] px-3 py-1.5 rounded-xl font-bold whitespace-nowrap"
                    >
                      Practice
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <div className="p-3 bg-mint-50 border border-mint-200 rounded-2xl text-xs text-sage-800 font-semibold flex items-center gap-2 mt-4">
            <Sparkles className="w-4 h-4 text-sage-600 shrink-0" />
            <span>Spaced repetition algorithm will schedule review in 24 hours.</span>
          </div>
        </div>

      </div>

      {/* Memory Decay & Concept Tracker Table */}
      <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-sage-600" />
            <h3 className="font-rounded font-bold text-slate-800 text-base">
              Concept Retention & Memory Decay Curves
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {Object.values(knowledgeState.concepts).map(concept => {
            const decay = calculateSpacedRepetitionDecay(concept.lastReviewed);
            return (
              <div key={concept.conceptId} className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-xs text-slate-800 max-w-[200px]">
                    {concept.name}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-cream-300 text-slate-600">
                    {concept.bloomLevel}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                    <span>Memory Retention</span>
                    <span className={decay < 70 ? 'text-amber-600 font-bold' : 'text-sage-700 font-bold'}>
                      {decay}% Retained
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-cream-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${decay < 70 ? 'bg-amber-500' : 'bg-sage-500'}`}
                      style={{ width: `${decay}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges & Achievements Grid */}
      <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          <h3 className="font-rounded font-bold text-slate-800 text-base">
            Unlocked Achievements & Badges ({badges.filter(b => b.unlocked).length}/{badges.length})
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
          {badges.map(badge => (
            <div
              key={badge.id}
              className={`p-4 rounded-2xl border text-center space-y-2 transition-all ${
                badge.unlocked
                  ? 'bg-gradient-to-b from-amber-50/60 to-orange-50/40 border-amber-200 text-slate-800 shadow-sm'
                  : 'bg-cream-100/60 border-cream-200 text-slate-400 opacity-60'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-white mx-auto flex items-center justify-center shadow-sm text-amber-500 font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="font-rounded font-bold text-xs text-slate-800 truncate">
                {badge.title}
              </div>
              <div className="text-[10px] text-slate-500 leading-tight">
                {badge.description}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
