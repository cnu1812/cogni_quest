import { Subject, LearnerKnowledgeState, UserStats, Badge } from '../types';

export const INITIAL_USER_STATS: UserStats = {
  xp: 340,
  level: 3,
  streakDays: 4,
  hearts: 5,
  maxHearts: 5,
  gems: 120,
  completedQuests: 6,
  badgesUnlocked: 3
};

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'first_step',
    title: 'First Spark',
    description: 'Complete your first adaptive quest',
    icon: 'Sparkles',
    unlocked: true,
    unlockedAt: '2026-08-18'
  },
  {
    id: 'streak_3',
    title: 'Mind Flow',
    description: 'Maintain a 3-day learning streak',
    icon: 'Flame',
    unlocked: true,
    unlockedAt: '2026-08-19'
  },
  {
    id: 'multimodal',
    title: 'Sensory Master',
    description: 'Use camera and voice access during a lesson',
    icon: 'Camera',
    unlocked: true,
    unlockedAt: '2026-08-20'
  },
  {
    id: 'boss_slayer',
    title: 'Weak Spot Conqueror',
    description: 'Defeat an adaptive boss battle targeting your weak spots',
    icon: 'Trophy',
    unlocked: false
  },
  {
    id: 'mastery_100',
    title: 'Grandmaster Scholar',
    description: 'Achieve 100% mastery in any subject',
    icon: 'Crown',
    unlocked: false
  }
];

export const INITIAL_KNOWLEDGE_STATE: LearnerKnowledgeState = {
  userId: 'learner_101',
  overallMastery: 68,
  learningPace: 'Balanced',
  currentBloomLevel: 'Understand',
  preferredStyle: 'Multimodal',
  weakSpotIds: ['gradient_descent', 'quantum_entanglement'],
  masteredSpotIds: ['python_loops', 'bayes_theorem'],
  totalQuestionsAnswered: 42,
  correctAnswersCount: 35,
  averageResponseTimeSec: 8.4,
  concepts: {
    'gradient_descent': {
      conceptId: 'gradient_descent',
      name: 'Gradient Descent & Loss Functions',
      masteryScore: 45,
      retentionScore: 60,
      lastReviewed: new Date(Date.now() - 3 * 86400000).toISOString(),
      reviewCount: 3,
      bloomLevel: 'Understand'
    },
    'quantum_entanglement': {
      conceptId: 'quantum_entanglement',
      name: 'Quantum Entanglement & Superposition',
      masteryScore: 52,
      retentionScore: 65,
      lastReviewed: new Date(Date.now() - 4 * 86400000).toISOString(),
      reviewCount: 2,
      bloomLevel: 'Remember'
    },
    'python_loops': {
      conceptId: 'python_loops',
      name: 'Python Iteration & Control Structures',
      masteryScore: 94,
      retentionScore: 92,
      lastReviewed: new Date(Date.now() - 1 * 86400000).toISOString(),
      reviewCount: 8,
      bloomLevel: 'Apply'
    },
    'bayes_theorem': {
      conceptId: 'bayes_theorem',
      name: 'Bayesian Probability & Inference',
      masteryScore: 88,
      retentionScore: 90,
      lastReviewed: new Date(Date.now() - 2 * 86400000).toISOString(),
      reviewCount: 6,
      bloomLevel: 'Analyze'
    }
  }
};

export const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'ai_mind',
    title: 'Artificial Intelligence & Neural Nets',
    category: 'AI & Data Science',
    icon: 'Brain',
    themeColor: 'sage',
    description: 'Unravel how machines learn, reason, and adapt through neural architectures and optimization.',
    nodes: [
      {
        id: 'node_ai_1',
        title: 'Foundations of Neural Networks',
        description: 'Explore neurons, weights, biases, and activation functions.',
        icon: 'Sparkles',
        level: 1,
        type: 'story',
        status: 'completed',
        stars: 3,
        xpReward: 50,
        gemReward: 10,
        conceptIds: ['neurons_intro'],
        prerequisites: [],
        summaryStory: 'Neural networks are inspired by the human brain. Each artificial neuron takes inputs, weights them according to importance, adds a bias, and passes the sum through an activation function to make a decision.',
        imagePrompt: 'Soft pastel artwork of glowing neural network pathways in a tranquil garden, soothing colors'
      },
      {
        id: 'node_ai_2',
        title: 'Gradient Descent & Loss Functions',
        description: 'Targeted Practice: How AI learns from its mistakes.',
        icon: 'Target',
        level: 2,
        type: 'quiz',
        status: 'available',
        stars: 1,
        xpReward: 80,
        gemReward: 15,
        conceptIds: ['gradient_descent'],
        prerequisites: ['node_ai_1']
      },
      {
        id: 'node_ai_3',
        title: 'Voice Interactive Lab with Lumi',
        description: 'Speak to Lumi to explain Backpropagation in your own words.',
        icon: 'Mic',
        level: 3,
        type: 'voice',
        status: 'available',
        stars: 0,
        xpReward: 100,
        gemReward: 20,
        conceptIds: ['backpropagation'],
        prerequisites: ['node_ai_2']
      },
      {
        id: 'node_ai_4',
        title: 'Vision Camera Focus & Note Scan',
        description: 'Camera check-in: Scan hand-written AI formulas or diagram.',
        icon: 'Camera',
        level: 4,
        type: 'camera',
        status: 'locked',
        stars: 0,
        xpReward: 120,
        gemReward: 25,
        conceptIds: ['matrix_math'],
        prerequisites: ['node_ai_3']
      },
      {
        id: 'node_ai_5',
        title: 'Adaptive Boss Battle: Neural Mastery',
        description: 'High-stakes assessment targeting your exact weak spots!',
        icon: 'Swords',
        level: 5,
        type: 'boss',
        status: 'locked',
        stars: 0,
        xpReward: 250,
        gemReward: 50,
        conceptIds: ['gradient_descent', 'backpropagation', 'matrix_math'],
        prerequisites: ['node_ai_4']
      }
    ]
  },
  {
    id: 'quantum_realm',
    title: 'Quantum Physics & Curiosity',
    category: 'Physics & Nature',
    icon: 'Atom',
    themeColor: 'lavender',
    description: 'Explore the fascinating subatomic universe where particles exist in multiple states at once.',
    nodes: [
      {
        id: 'node_qp_1',
        title: 'Superposition & Schrödinger’s Thought Experiment',
        description: 'Discover how matter can exist in dual states until observed.',
        icon: 'Sparkles',
        level: 1,
        type: 'story',
        status: 'completed',
        stars: 3,
        xpReward: 50,
        gemReward: 10,
        conceptIds: ['superposition'],
        prerequisites: [],
        summaryStory: 'In classical physics, a coin is either heads or tails. In quantum physics, while spinning, it holds possibilities of both until measured.',
        imagePrompt: 'Soothing watercolor illustration of a shimmering quantum wave packet in a cosmic serene pond'
      },
      {
        id: 'node_qp_2',
        title: 'Entanglement & Spooky Action',
        description: 'Targeted Practice: Correlated particles across light years.',
        icon: 'Zap',
        level: 2,
        type: 'quiz',
        status: 'available',
        stars: 0,
        xpReward: 80,
        gemReward: 15,
        conceptIds: ['quantum_entanglement'],
        prerequisites: ['node_qp_1']
      },
      {
        id: 'node_qp_3',
        title: 'Voice Dialogue: Quantum Computing',
        description: 'Debate quantum vs classical bits with Lumi.',
        icon: 'Mic',
        level: 3,
        type: 'voice',
        status: 'locked',
        stars: 0,
        xpReward: 100,
        gemReward: 20,
        conceptIds: ['qubits'],
        prerequisites: ['node_qp_2']
      },
      {
        id: 'node_qp_4',
        title: 'Boss Battle: Quantum Paradox Master',
        description: 'Test your quantum intuition against adaptive AI challenges.',
        icon: 'Swords',
        level: 4,
        type: 'boss',
        status: 'locked',
        stars: 0,
        xpReward: 220,
        gemReward: 45,
        conceptIds: ['superposition', 'quantum_entanglement', 'qubits'],
        prerequisites: ['node_qp_3']
      }
    ]
  },
  {
    id: 'neuro_cognition',
    title: 'Cognitive Science & Memory',
    category: 'Neuroscience',
    icon: 'Sparkle',
    themeColor: 'peach',
    description: 'Learn how your brain forms neural pathways, retains knowledge, and learns effectively.',
    nodes: [
      {
        id: 'node_cog_1',
        title: 'Neuroplasticity & Synaptic Pruning',
        description: 'How practice physically reshapes the structure of your mind.',
        icon: 'BookOpen',
        level: 1,
        type: 'story',
        status: 'available',
        stars: 0,
        xpReward: 60,
        gemReward: 12,
        conceptIds: ['neuroplasticity'],
        prerequisites: [],
        summaryStory: 'Every time you learn something new, neurons build new bridges (synapses). The more you revisit an idea, the thicker and faster those highways become!',
        imagePrompt: 'Soft pastel illustration of glowing brain synapses blossoming like a blossoming spring garden'
      },
      {
        id: 'node_cog_2',
        title: 'Spaced Repetition & Memory Decay Curves',
        description: 'Adaptive Quiz: Optimizing review intervals for permanent memory.',
        icon: 'Clock',
        level: 2,
        type: 'quiz',
        status: 'locked',
        stars: 0,
        xpReward: 90,
        gemReward: 18,
        conceptIds: ['spaced_repetition'],
        prerequisites: ['node_cog_1']
      }
    ]
  }
];

export function calculateSpacedRepetitionDecay(lastReviewedIso: string): number {
  const diffHours = (Date.now() - new Date(lastReviewedIso).getTime()) / (1000 * 3600);
  // Ebbinghaus forgetting curve approximation
  const retentionPercent = Math.max(10, Math.round(100 / (1 + 0.05 * Math.pow(diffHours, 0.7))));
  return retentionPercent;
}
