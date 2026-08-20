export type BloomTaxonomy = 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create';

export type LearningStyle = 'Visual' | 'Auditory' | 'Interactive' | 'Multimodal';

export interface ConceptState {
  conceptId: string;
  name: string;
  masteryScore: number; // 0 to 100
  retentionScore: number; // 0 to 100
  lastReviewed: string; // ISO date string
  reviewCount: number;
  bloomLevel: BloomTaxonomy;
}

export interface LearnerKnowledgeState {
  userId: string;
  overallMastery: number;
  learningPace: 'Gentle' | 'Balanced' | 'Accelerated';
  currentBloomLevel: BloomTaxonomy;
  preferredStyle: LearningStyle;
  concepts: Record<string, ConceptState>;
  weakSpotIds: string[];
  masteredSpotIds: string[];
  totalQuestionsAnswered: number;
  correctAnswersCount: number;
  averageResponseTimeSec: number;
}

export type QuestNodeType = 'story' | 'quiz' | 'voice' | 'camera' | 'boss';
export type QuestNodeStatus = 'locked' | 'available' | 'completed' | 'mastered';

export interface QuestNode {
  id: string;
  title: string;
  description: string;
  icon: string;
  level: number;
  type: QuestNodeType;
  status: QuestNodeStatus;
  stars: number; // 0 - 3
  xpReward: number;
  gemReward: number;
  conceptIds: string[];
  prerequisites: string[];
  summaryStory?: string;
  imagePrompt?: string;
  imageUrl?: string;
}

export interface Subject {
  id: string;
  title: string;
  category: string;
  icon: string;
  themeColor: 'sage' | 'lavender' | 'peach' | 'mint';
  description: string;
  nodes: QuestNode[];
  isCustom?: boolean;
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  type: 'single_choice' | 'multiple_choice' | 'fill_blank' | 'concept_match' | 'code_snippet' | 'voice_answer';
  prompt: string;
  options?: QuizOption[];
  correctAnswerText?: string;
  explanation: string;
  hint: string;
  bloomLevel: BloomTaxonomy;
  relatedConceptId: string;
  difficultyScore: number; // 1-10
}

export interface UserStats {
  xp: number;
  level: number;
  streakDays: number;
  hearts: number;
  maxHearts: number;
  gems: number;
  completedQuests: number;
  badgesUnlocked: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'lumi';
  text: string;
  audioUrl?: string;
  timestamp: string;
}

export interface CameraAnalysis {
  isCameraActive: boolean;
  focusScore: number; // 0 - 100
  detectedEmotion: 'focused' | 'curious' | 'confused' | 'sleepy' | 'happy' | 'neutral';
  detectedGesture: 'none' | 'thumbs_up' | 'hand_raised' | 'nod';
  scannedNoteText?: string;
  aiNoteExplanation?: string;
}
