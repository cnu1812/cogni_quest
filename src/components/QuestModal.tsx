import React, { useState, useEffect } from 'react';
import { QuestNode, Subject, QuizQuestion, LearnerKnowledgeState } from '../types';
import { X, Sparkles, Volume2, Mic, Camera, CheckCircle2, ArrowRight, Lightbulb, Heart, RotateCcw, Brain, ShieldAlert } from 'lucide-react';
import { soundManager } from '../services/audioService';
import { explainConceptAdaptively, generateAdaptiveQuestions, getVoiceTutorResponse } from '../services/groqService';
import { speechService } from '../services/elevenLabsService';
import { getPollinationsImageUrl, getFallbackConceptImage } from '../services/pollinationsService';
import { LumiMascot } from './LumiMascot';
import { CameraVisionOverlay } from './CameraVisionOverlay';
import { BossBattle } from './BossBattle';
import confetti from 'canvas-confetti';

interface QuestModalProps {
  node: QuestNode;
  subject: Subject;
  learnerState: LearnerKnowledgeState;
  onComplete: (nodeId: string, stars: number, xpGained: number, gemsGained: number) => void;
  onHeartLost: () => void;
  onClose: () => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({
  node,
  subject,
  learnerState,
  onComplete,
  onHeartLost,
  onClose
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  
  // Concept Breakdown State
  const [storyContent, setStoryContent] = useState<{
    title: string;
    storyText: string;
    analogy: string;
    keyTakeaways: string[];
    imagePrompt: string;
  } | null>(null);

  // Quiz State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState<number>(0);

  // Voice State
  const [voiceMessages, setVoiceMessages] = useState<Array<{ id: string; sender: 'user' | 'lumi'; text: string }>>([
    { id: '1', sender: 'lumi', text: `Hello! I'm Lumi. Ask me anything about ${node.title} or explain your thoughts!` }
  ]);
  const [voiceInputText, setVoiceInputText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [mascotMood, setMascotMood] = useState<'happy' | 'curious' | 'encouraging' | 'thinking' | 'celebrate'>('happy');

  // Camera State
  const [scannedNoteText, setScannedNoteText] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const conceptName = node.title;

      if (node.type === 'story') {
        const story = await explainConceptAdaptively(conceptName, subject.title, learnerState);
        setStoryContent(story);
      } else if (node.type === 'quiz') {
        const qList = await generateAdaptiveQuestions(subject.title, conceptName, learnerState, 3);
        setQuestions(qList);
      }
      setLoading(false);
    }
    loadData();
  }, [node, subject, learnerState]);

  // Handle Quiz Confirmation
  const handleConfirmQuizAnswer = () => {
    if (!selectedOptId || isAnswered) return;
    setIsAnswered(true);

    const currentQ = questions[currentQIndex];
    const option = currentQ?.options?.find(o => o.id === selectedOptId);
    const isCorrect = option?.isCorrect ?? false;

    if (isCorrect) {
      soundManager.playCorrect();
      setCorrectCount(prev => prev + 1);
      setMascotMood('celebrate');
    } else {
      soundManager.playWrong();
      onHeartLost();
      setMascotMood('encouraging');
    }
  };

  const handleNextQuizQuestion = () => {
    setIsAnswered(false);
    setSelectedOptId(null);
    setShowHint(false);
    setMascotMood('happy');

    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      // Quiz Finished!
      const stars = correctCount >= 3 ? 3 : correctCount >= 2 ? 2 : 1;
      soundManager.playLevelUp();
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      onComplete(node.id, stars, node.xpReward, node.gemReward);
    }
  };

  // Handle Voice Tutor Dialogue
  const handleSendVoiceMessage = async (textToSend?: string) => {
    const text = textToSend || voiceInputText;
    if (!text.trim()) return;

    soundManager.playClick();
    const userMsg = { id: `u_${Date.now()}`, sender: 'user' as const, text };
    setVoiceMessages(prev => [...prev, userMsg]);
    setVoiceInputText('');
    setMascotMood('thinking');

    const lumiResp = await getVoiceTutorResponse(text, voiceMessages, node.title);
    
    const lumiMsg = { id: `l_${Date.now()}`, sender: 'lumi' as const, text: lumiResp.text };
    setVoiceMessages(prev => [...prev, lumiMsg]);
    setMascotMood(lumiResp.mood);

    // Speak Lumi's response
    speechService.speakText(
      lumiResp.text,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  // Speak Text Trigger
  const handleSpeakText = (text: string) => {
    speechService.speakText(
      text,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  // Render Boss Mode
  if (node.type === 'boss') {
    return (
      <BossBattle
        node={node}
        subject={subject}
        learnerState={learnerState}
        onComplete={(xp, gems) => onComplete(node.id, 3, xp, gems)}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-cream-50 border border-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-fadeIn">
        
        {/* Top Header */}
        <div className="px-6 py-4 bg-white/90 border-b border-cream-200 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-2xl bg-mint-100 text-sage-700">
              <Brain className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[10px] uppercase font-bold text-sage-600 tracking-wider">
                {subject.title} • Module {node.level}
              </span>
              <h3 className="font-rounded font-extrabold text-base sm:text-lg text-slate-800">
                {node.title}
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              speechService.stopSpeaking();
              onClose();
            }}
            className="p-2 rounded-full hover:bg-cream-200 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-sage-500 animate-spin mx-auto" />
              <p className="text-sm font-bold text-slate-600">
                Groq AI is preparing your personalized module...
              </p>
            </div>
          ) : node.type === 'story' ? (
            
            /* Story / Concept Breakdown Mode */
            <div className="space-y-6">
              
              {/* Pollinations AI Concept Image */}
              <div className="relative rounded-3xl overflow-hidden shadow-md aspect-video max-h-64 border border-white">
                <img
                  src={storyContent?.imagePrompt ? getPollinationsImageUrl(storyContent.imagePrompt) : getFallbackConceptImage(subject.category)}
                  alt={node.title}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => handleSpeakText(storyContent?.storyText || '')}
                  className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl font-bold text-xs text-sage-700 shadow-md flex items-center gap-1.5 hover:bg-white transition-colors"
                >
                  <Volume2 className="w-4 h-4 text-sage-600" />
                  <span>Listen Explanation</span>
                </button>
              </div>

              {/* Story Narrative */}
              <div className="space-y-3">
                <h4 className="font-rounded font-bold text-xl text-slate-800">
                  {storyContent?.title || node.title}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {storyContent?.storyText || node.summaryStory}
                </p>
              </div>

              {/* Analogy Box */}
              {storyContent?.analogy && (
                <div className="p-4 rounded-2xl bg-lavender-50 border border-lavender-200 text-xs sm:text-sm text-lavender-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-lavender-700">
                    <Lightbulb className="w-4 h-4" />
                    <span>Real-World Analogy</span>
                  </div>
                  <p className="italic text-slate-700">{storyContent.analogy}</p>
                </div>
              )}

              {/* Key Takeaways */}
              {storyContent?.keyTakeaways && (
                <div className="space-y-2">
                  <h5 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Key Takeaways</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {storyContent.keyTakeaways.map((takeaway, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-2xl border border-cream-200 text-xs text-slate-700 font-medium shadow-sm flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-sage-500 shrink-0 mt-0.5" />
                        <span>{takeaway}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Complete Story Action */}
              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => {
                    soundManager.playLevelUp();
                    confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
                    onComplete(node.id, 3, node.xpReward, node.gemReward);
                  }}
                  className="btn-3d-sage text-xs sm:text-sm px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
                >
                  <span>Complete Concept & Claim +{node.xpReward} XP</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          ) : node.type === 'quiz' ? (

            /* Adaptive Quiz Mode */
            <div className="space-y-6">
              
              {/* Mascot & Pacing Banner */}
              <div className="flex items-center justify-between">
                <LumiMascot
                  mood={mascotMood}
                  speechBubbleText={`Question ${currentQIndex + 1} of ${questions.length}: Target Bloom Level ${questions[currentQIndex]?.bloomLevel || 'Understand'}`}
                  compact
                />

                <div className="text-xs font-bold text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-cream-200">
                  {correctCount}/{questions.length} Correct
                </div>
              </div>

              {/* Question Box */}
              <div className="p-5 bg-white rounded-3xl border border-cream-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-sage-600 uppercase tracking-wider">
                    Question {currentQIndex + 1}
                  </span>
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{showHint ? 'Hide AI Hint' : 'AI Hint'}</span>
                  </button>
                </div>

                <h4 className="font-bold text-base sm:text-lg text-slate-800 leading-snug">
                  {questions[currentQIndex]?.prompt}
                </h4>

                {showHint && questions[currentQIndex]?.hint && (
                  <p className="text-xs text-amber-800 bg-amber-50/80 p-3 rounded-xl border border-amber-200/60 italic animate-fadeIn">
                    💡 Hint: {questions[currentQIndex].hint}
                  </p>
                )}
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 gap-3">
                {questions[currentQIndex]?.options?.map((opt) => {
                  const isSelected = selectedOptId === opt.id;
                  let style = 'bg-white hover:bg-cream-100 border-cream-200 text-slate-700';

                  if (isAnswered) {
                    if (opt.isCorrect) {
                      style = 'bg-mint-100 border-mint-400 text-sage-900 font-bold shadow-sm';
                    } else if (isSelected && !opt.isCorrect) {
                      style = 'bg-rose-50 border-rose-300 text-rose-800 font-bold';
                    }
                  } else if (isSelected) {
                    style = 'bg-sage-50 border-sage-400 text-sage-900 font-bold ring-2 ring-sage-300 shadow-sm';
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isAnswered}
                      onClick={() => setSelectedOptId(opt.id)}
                      className={`p-4 rounded-2xl border text-left text-xs sm:text-sm transition-all ${style}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Action Footer */}
              <div className="pt-3 flex items-center justify-between">
                {isAnswered && (
                  <p className="text-xs text-slate-600 max-w-md italic">
                    {questions[currentQIndex]?.explanation}
                  </p>
                )}

                <div className="ml-auto">
                  {!isAnswered ? (
                    <button
                      disabled={!selectedOptId}
                      onClick={handleConfirmQuizAnswer}
                      className="btn-3d-sage text-xs sm:text-sm px-6 py-2.5 rounded-2xl font-bold disabled:opacity-50"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuizQuestion}
                      className="btn-3d-lavender text-xs sm:text-sm px-6 py-2.5 rounded-2xl font-bold flex items-center gap-1.5"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

            </div>

          ) : node.type === 'voice' ? (

            /* Voice Interactive Tutor Mode */
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <LumiMascot
                  mood={mascotMood}
                  isSpeaking={isSpeaking}
                  speechBubbleText="Speak or type your questions below! I'll respond out loud."
                  compact
                />
              </div>

              {/* Chat Thread */}
              <div className="bg-white rounded-3xl p-4 border border-cream-200 h-64 overflow-y-auto space-y-3">
                {voiceMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex gap-2 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className={`p-3 rounded-2xl text-xs sm:text-sm ${
                      msg.sender === 'user'
                        ? 'bg-sage-500 text-white font-medium rounded-tr-none'
                        : 'bg-cream-100 text-slate-700 rounded-tl-none border border-cream-200'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Control Bar */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={voiceInputText}
                  onChange={e => setVoiceInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendVoiceMessage()}
                  placeholder="Type your message or voice input..."
                  className="flex-1 px-4 py-3 rounded-2xl border border-cream-300 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sage-400"
                />
                
                <button
                  onClick={() => handleSendVoiceMessage()}
                  className="btn-3d-sage px-4 py-3 rounded-2xl text-xs font-bold"
                >
                  Send
                </button>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    soundManager.playLevelUp();
                    onComplete(node.id, 3, node.xpReward, node.gemReward);
                  }}
                  className="btn-3d-lavender text-xs px-5 py-2.5 rounded-2xl font-bold"
                >
                  Complete Voice Lab (+{node.xpReward} XP)
                </button>
              </div>
            </div>

          ) : (

            /* Camera Vision Mode */
            <div className="space-y-6">
              <CameraVisionOverlay
                onScanNote={text => setScannedNoteText(text)}
              />

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    soundManager.playLevelUp();
                    onComplete(node.id, 3, node.xpReward, node.gemReward);
                  }}
                  className="btn-3d-sage text-xs px-6 py-3 rounded-2xl font-bold"
                >
                  Complete Vision Lab (+{node.xpReward} XP)
                </button>
              </div>
            </div>

          )}

        </div>

      </div>
    </div>
  );
};
