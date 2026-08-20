import React, { useState } from 'react';
import { X, Sparkles, Wand2, Compass } from 'lucide-react';
import { generateCustomSubject } from '../services/groqService';
import { Subject } from '../types';
import { soundManager } from '../services/audioService';

interface CustomSubjectModalProps {
  onSubjectCreated: (subject: Subject) => void;
  onClose: () => void;
}

export const CustomSubjectModal: React.FC<CustomSubjectModalProps> = ({
  onSubjectCreated,
  onClose
}) => {
  const [promptInput, setPromptInput] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const samplePrompts = [
    'Generative AI Prompt Engineering',
    'Quantum Computing & Qubits',
    'Microeconomics & Market Supply',
    'Rust Memory Safety & Lifetimes',
    'Neurobiology of Sleep & Dreams'
  ];

  const handleGenerate = async (topicStr?: string) => {
    const topic = topicStr || promptInput;
    if (!topic.trim()) return;

    soundManager.playClick();
    setIsGenerating(true);

    try {
      const customSubject = await generateCustomSubject(topic);
      soundManager.playLevelUp();
      onSubjectCreated(customSubject);
    } catch (err) {
      console.error('Failed to generate custom subject:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 animate-fadeIn">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-lavender-100 text-lavender-700">
              <Wand2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-rounded font-extrabold text-lg text-slate-800">
                Generate Custom AI Subject
              </h3>
              <p className="text-xs text-slate-500">
                Groq AI will construct an adaptive 5-node learning map on any topic.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-700 block">
            What do you want to learn today?
          </label>
          <input
            type="text"
            value={promptInput}
            onChange={e => setPromptInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            placeholder="e.g. Astrophysics, Astrophysics, Machine Learning, Organic Chemistry..."
            className="w-full px-4 py-3 rounded-2xl border border-cream-300 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm font-medium"
          />
        </div>

        {/* Preset Sample Badges */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold text-slate-400">Popular AI Topics:</span>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map(prompt => (
              <button
                key={prompt}
                onClick={() => {
                  setPromptInput(prompt);
                  handleGenerate(prompt);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-lavender-100 text-slate-600 hover:text-lavender-800 transition-colors border border-cream-200"
              >
                + {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="pt-2 flex justify-end">
          <button
            disabled={isGenerating || !promptInput.trim()}
            onClick={() => handleGenerate()}
            className="btn-3d-lavender text-xs sm:text-sm px-6 py-3 rounded-2xl font-bold flex items-center gap-2 disabled:opacity-50 w-full justify-center"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Generating Adaptive Quest Map...</span>
              </>
            ) : (
              <>
                <Compass className="w-4 h-4" />
                <span>Build AI Quest Map</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
