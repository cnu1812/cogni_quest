import React, { useState, useEffect } from 'react';
import { Subject, QuestNode, QuizQuestion, LearnerKnowledgeState } from '../types';
import { Swords, Heart, Shield, Sparkles, Trophy, ArrowRight, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { soundManager } from '../services/audioService';
import { generateAdaptiveQuestions } from '../services/groqService';
import confetti from 'canvas-confetti';

interface BossBattleProps {
  node: QuestNode;
  subject: Subject;
  learnerState: LearnerKnowledgeState;
  onComplete: (xpGained: number, gemsGained: number) => void;
  onClose: () => void;
}

export const BossBattle: React.FC<BossBattleProps> = ({
  node,
  subject,
  learnerState,
  onComplete,
  onClose
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [userHp, setUserHp] = useState<number>(100);
  const [bossHp, setBossHp] = useState<number>(100);
  const [combo, setCombo] = useState<number>(0);
  const [battleState, setBattleState] = useState<'fighting' | 'won' | 'lost'>('fighting');

  useEffect(() => {
    async function loadBossQuestions() {
      setLoading(true);
      const weakConceptName = learnerState.weakSpotIds[0] || 'Neural Optimization & Entanglement';
      const qList = await generateAdaptiveQuestions(subject.title, weakConceptName, learnerState, 4);
      setQuestions(qList);
      setLoading(false);
    }
    loadBossQuestions();
  }, [subject.title, learnerState]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (isAnswered) return;
    setSelectedOptionId(optionId);
  };

  const handleConfirmAnswer = () => {
    if (!selectedOptionId || isAnswered || !currentQ) return;
    setIsAnswered(true);

    const option = currentQ.options?.find(o => o.id === selectedOptionId);
    const isCorrect = option?.isCorrect ?? false;

    if (isCorrect) {
      soundManager.playCorrect();
      const newCombo = combo + 1;
      setCombo(newCombo);
      
      // Damage Boss!
      const damage = 25 + newCombo * 5;
      const nextBossHp = Math.max(0, bossHp - damage);
      setBossHp(nextBossHp);

      if (nextBossHp === 0 || currentIndex === questions.length - 1) {
        setTimeout(() => {
          setBattleState('won');
          soundManager.playLevelUp();
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }, 1200);
      }
    } else {
      soundManager.playWrong();
      setCombo(0);
      
      // Damage User!
      const nextUserHp = Math.max(0, userHp - 30);
      setUserHp(nextUserHp);

      if (nextUserHp === 0) {
        setTimeout(() => {
          setBattleState('lost');
          soundManager.playHeartLost();
        }, 1000);
      }
    }
  };

  const handleNextQuestion = () => {
    setIsAnswered(false);
    setSelectedOptionId(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
          <Swords className="w-12 h-12 text-purple-600 animate-spin mx-auto" />
          <h3 className="font-rounded font-extrabold text-xl text-slate-800">
            Summoning Weak-Spot Boss...
          </h3>
          <p className="text-xs text-slate-500">
            Groq AI is tailoring questions specifically targeting your knowledge gaps.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 border-2 border-purple-400/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full text-white shadow-2xl space-y-6 animate-fadeIn">
        
        {/* Top Battle Header */}
        <div className="flex items-center justify-between border-b border-purple-800/60 pb-4">
          <div className="flex items-center gap-2">
            <Swords className="w-6 h-6 text-amber-400" />
            <h2 className="font-rounded font-extrabold text-lg sm:text-xl text-purple-200">
              {node.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-xs font-semibold text-purple-300 hover:text-white px-3 py-1 rounded-xl bg-purple-900/60 border border-purple-700"
          >
            Retreat
          </button>
        </div>

        {/* Health Bars HUD */}
        <div className="grid grid-cols-2 gap-4 bg-slate-800/80 p-4 rounded-2xl border border-purple-800/50">
          
          {/* User HP */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>Your Focus HP</span>
              <span className="text-emerald-400">{userHp}/100</span>
            </div>
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${userHp}%` }}
              ></div>
            </div>
          </div>

          {/* Boss HP */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>Weak Spot Boss</span>
              <span className="text-rose-400">{bossHp}/100</span>
            </div>
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${bossHp}%` }}
              ></div>
            </div>
          </div>

        </div>

        {/* Battle Victory Screen */}
        {battleState === 'won' ? (
          <div className="text-center py-8 space-y-4 animate-bounceGentle">
            <Trophy className="w-16 h-16 text-amber-400 mx-auto animate-pulse" />
            <h3 className="font-rounded font-black text-2xl text-amber-300">
              VICTORY! Weak Spot Defeated!
            </h3>
            <p className="text-sm text-purple-200">
              You conquered your weak spots and gained +{node.xpReward} XP & +{node.gemReward} Gems!
            </p>
            <button
              onClick={() => onComplete(node.xpReward, node.gemReward)}
              className="btn-3d-sage text-sm px-6 py-3 rounded-2xl font-bold"
            >
              Claim Rewards & Continue
            </button>
          </div>
        ) : battleState === 'lost' ? (
          <div className="text-center py-8 space-y-4">
            <XCircle className="w-16 h-16 text-rose-500 mx-auto" />
            <h3 className="font-rounded font-extrabold text-xl text-rose-300">
              Defeated... Review Needed
            </h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Lumi will generate remedial practice bites so you can master this weak spot and try again!
            </p>
            <button
              onClick={onClose}
              className="btn-3d-neutral text-xs px-5 py-2.5 rounded-2xl font-bold"
            >
              Back to Quest Map
            </button>
          </div>
        ) : (
          /* Active Question Challenge */
          <div className="space-y-4">
            
            {/* Question Prompt */}
            <div className="p-4 bg-purple-900/40 rounded-2xl border border-purple-700/50 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-purple-300">
                <span>Challenge {currentIndex + 1} of {questions.length}</span>
                {combo > 1 && (
                  <span className="text-amber-400 font-extrabold">🔥 {combo}x Combo!</span>
                )}
              </div>
              <h4 className="font-bold text-base sm:text-lg text-white">
                {currentQ?.prompt}
              </h4>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 gap-2.5">
              {currentQ?.options?.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                let btnStyle = 'bg-slate-800 hover:bg-purple-900/60 border-purple-800 text-slate-200';

                if (isAnswered) {
                  if (opt.isCorrect) {
                    btnStyle = 'bg-emerald-900/80 border-emerald-500 text-emerald-100 font-bold';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle = 'bg-rose-900/80 border-rose-500 text-rose-100';
                  }
                } else if (isSelected) {
                  btnStyle = 'bg-purple-700 border-purple-400 text-white font-bold ring-2 ring-purple-300';
                }

                return (
                  <button
                    key={opt.id}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition-all ${btnStyle}`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center justify-between">
              {isAnswered && (
                <div className="text-xs text-purple-200 italic max-w-sm">
                  {currentQ?.explanation}
                </div>
              )}

              <div className="ml-auto">
                {!isAnswered ? (
                  <button
                    disabled={!selectedOptionId}
                    onClick={handleConfirmAnswer}
                    className="btn-3d-sage text-xs px-5 py-2.5 rounded-xl font-bold disabled:opacity-50"
                  >
                    Strike Boss!
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    className="btn-3d-lavender text-xs px-5 py-2.5 rounded-xl font-bold flex items-center gap-1"
                  >
                    <span>Next Attack</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
