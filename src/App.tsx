import React, { useState, useEffect } from 'react';
import { Subject, QuestNode, LearnerKnowledgeState, UserStats, Badge } from './types';
import { DEFAULT_SUBJECTS, INITIAL_USER_STATS, INITIAL_KNOWLEDGE_STATE, INITIAL_BADGES } from './services/knowledgeEngine';
import { HeaderNavbar } from './components/HeaderNavbar';
import { QuestMap } from './components/QuestMap';
import { KnowledgeDashboard } from './components/KnowledgeDashboard';
import { QuestModal } from './components/QuestModal';
import { CustomSubjectModal } from './components/CustomSubjectModal';
import { OfflineBanner } from './components/OfflineBanner';
import { soundManager } from './services/audioService';

export const App: React.FC = () => {
  // Saved state with localStorage fallback
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('cogni_subjects');
    return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
  });

  const [activeSubjectId, setActiveSubjectId] = useState<string>(subjects[0].id);

  const [knowledgeState, setKnowledgeState] = useState<LearnerKnowledgeState>(() => {
    const saved = localStorage.getItem('cogni_knowledge');
    return saved ? JSON.parse(saved) : INITIAL_KNOWLEDGE_STATE;
  });

  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('cogni_stats');
    return saved ? JSON.parse(saved) : INITIAL_USER_STATS;
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
    const saved = localStorage.getItem('cogni_badges');
    return saved ? JSON.parse(saved) : INITIAL_BADGES;
  });

  // UI State
  const [activeTab, setActiveTab] = useState<'map' | 'brain' | 'badges'>('map');
  const [selectedNode, setSelectedNode] = useState<{ node: QuestNode; subject: Subject } | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [micActive, setMicActive] = useState<boolean>(true);
  const [showOfflineBanner, setShowOfflineBanner] = useState<boolean>(false);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('cogni_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('cogni_knowledge', JSON.stringify(knowledgeState));
  }, [knowledgeState]);

  useEffect(() => {
    localStorage.setItem('cogni_stats', JSON.stringify(userStats));
  }, [userStats]);

  useEffect(() => {
    localStorage.setItem('cogni_badges', JSON.stringify(badges));
  }, [badges]);

  // Handle Node Completion & Progress Unlock
  const handleQuestCompleted = (nodeId: string, stars: number, xpGained: number, gemsGained: number) => {
    // 1. Update node status & star rating
    setSubjects(prevSubjects => {
      return prevSubjects.map(subj => {
        const nodeIndex = subj.nodes.findIndex(n => n.id === nodeId);
        if (nodeIndex === -1) return subj;

        const updatedNodes = [...subj.nodes];
        updatedNodes[nodeIndex] = {
          ...updatedNodes[nodeIndex],
          status: 'completed',
          stars: Math.max(updatedNodes[nodeIndex].stars, stars)
        };

        // Unlock next node if exists
        if (nodeIndex < updatedNodes.length - 1 && updatedNodes[nodeIndex + 1].status === 'locked') {
          updatedNodes[nodeIndex + 1] = {
            ...updatedNodes[nodeIndex + 1],
            status: 'available'
          };
        }

        return { ...subj, nodes: updatedNodes };
      });
    });

    // 2. Update User Stats (XP, Gems, Level)
    setUserStats(prev => {
      const newXp = prev.xp + xpGained;
      const newLevel = Math.floor(newXp / 150) + 1;
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        gems: prev.gems + gemsGained,
        completedQuests: prev.completedQuests + 1
      };
    });

    // 3. Update Knowledge State Matrix
    setKnowledgeState(prev => {
      const newMastery = Math.min(100, prev.overallMastery + 4);
      return {
        ...prev,
        overallMastery: newMastery,
        correctAnswersCount: prev.correctAnswersCount + 3,
        totalQuestionsAnswered: prev.totalQuestionsAnswered + 3
      };
    });

    // Close Modal
    setSelectedNode(null);
  };

  // Handle Heart Loss
  const handleHeartLost = () => {
    setUserStats(prev => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1)
    }));
  };

  // Handle Custom Subject Generation
  const handleCustomSubjectCreated = (newSubject: Subject) => {
    setSubjects(prev => [newSubject, ...prev]);
    setActiveSubjectId(newSubject.id);
    setIsCustomModalOpen(false);
  };

  // Handle Practice Weak Spot Trigger
  const handlePracticeWeakSpot = (conceptId: string) => {
    setActiveTab('map');
    const targetSubject = subjects.find(s => s.nodes.some(n => n.type === 'quiz' || n.type === 'boss')) || subjects[0];
    const targetNode = targetSubject.nodes.find(n => n.status !== 'locked') || targetSubject.nodes[0];
    setSelectedNode({ node: targetNode, subject: targetSubject });
  };

  return (
    <div className="min-h-screen bg-cream-50 text-slate-800 flex flex-col font-sans relative selection:bg-mint-200">
      
      {/* Background Soothing Ambient Glow Circles */}
      <div className="fixed top-12 left-1/4 w-96 h-96 rounded-full bg-sage-200/40 blur-3xl pointer-events-none -z-10 animate-float"></div>
      <div className="fixed bottom-24 right-1/4 w-96 h-96 rounded-full bg-lavender-200/40 blur-3xl pointer-events-none -z-10 animate-float" style={{ animationDelay: '2s' }}></div>

      {/* Sticky Header Navbar */}
      <HeaderNavbar
        stats={userStats}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
        cameraActive={cameraActive}
        micActive={micActive}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {activeTab === 'map' ? (
          <QuestMap
            subjects={subjects}
            activeSubjectId={activeSubjectId}
            onSelectSubject={id => setActiveSubjectId(id)}
            onSelectNode={(node, subject) => setSelectedNode({ node, subject })}
            onOpenCustomModal={() => setIsCustomModalOpen(true)}
          />
        ) : (
          <KnowledgeDashboard
            knowledgeState={knowledgeState}
            userStats={userStats}
            badges={badges}
            onPracticeWeakSpot={handlePracticeWeakSpot}
          />
        )}
      </main>

      {/* Active Quest Modal */}
      {selectedNode && (
        <QuestModal
          node={selectedNode.node}
          subject={selectedNode.subject}
          learnerState={knowledgeState}
          onComplete={handleQuestCompleted}
          onHeartLost={handleHeartLost}
          onClose={() => setSelectedNode(null)}
        />
      )}

      {/* Custom AI Subject Modal */}
      {isCustomModalOpen && (
        <CustomSubjectModal
          onSubjectCreated={handleCustomSubjectCreated}
          onClose={() => setIsCustomModalOpen(false)}
        />
      )}

      {/* Offline / API Quota Banner */}
      <OfflineBanner
        show={showOfflineBanner}
        onDismiss={() => setShowOfflineBanner(false)}
      />

      {/* Footer */}
      <footer className="py-6 text-center text-xs font-semibold text-slate-400 border-t border-cream-200 bg-white/50">
        <p>CogniQuest AI • Gamified Adaptive Learning Intelligence • Powered by Groq, ElevenLabs & Pollinations</p>
      </footer>

    </div>
  );
};
