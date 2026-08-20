import { LearnerKnowledgeState, QuizQuestion, Subject } from '../types';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string;
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

// ─────────────────────────────────────────────────────────────
//  Core API call with retry + rate-limit handling
// ─────────────────────────────────────────────────────────────
async function callGroqAPI(
  messages: Array<{ role: string; content: string }>,
  jsonMode = false,
  retries = 2
): Promise<string> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const bodyPayload: Record<string, unknown> = {
        model: DEFAULT_MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 1200,
      };
      if (jsonMode) bodyPayload.response_format = { type: 'json_object' };

      const response = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyPayload),
      });

      // Rate-limit / quota hit → don't retry, fall through to local fallbacks
      if (response.status === 429 || response.status === 402) {
        console.warn(`Groq API quota/rate-limit hit (${response.status}). Using offline fallback content.`);
        throw new Error('QUOTA_EXCEEDED');
      }

      if (!response.ok) {
        const errText = await response.text();
        console.warn(`Groq API error ${response.status}:`, errText);
        throw new Error(`API_ERROR_${response.status}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content ?? '';
    } catch (error: any) {
      const isQuota = error?.message === 'QUOTA_EXCEEDED';
      const isLast = attempt === retries;

      if (isQuota || isLast) throw error;

      // Brief exponential back-off before retry (network glitch)
      await new Promise(r => setTimeout(r, 600 * (attempt + 1)));
    }
  }
  throw new Error('MAX_RETRIES_EXCEEDED');
}

// ─────────────────────────────────────────────────────────────
//  Curated Offline Fallback Bank  (rich content, no API needed)
// ─────────────────────────────────────────────────────────────
const FALLBACK_QUESTIONS_BANK: Record<string, QuizQuestion[]> = {
  default: [
    {
      id: 'fb_d1',
      type: 'single_choice',
      prompt: 'Which of the following best represents how adaptive learning systems personalize content?',
      options: [
        { id: 'a', text: 'Delivering the same material to every learner at the same pace', isCorrect: false },
        { id: 'b', text: "Adjusting difficulty and topics based on the learner's real-time performance and gaps", isCorrect: true },
        { id: 'c', text: 'Randomly selecting chapters without any learner model', isCorrect: false },
        { id: 'd', text: 'Relying purely on self-reported learning preferences', isCorrect: false },
      ],
      explanation: 'Adaptive systems continuously model a learner\'s knowledge state and dynamically adjust content, pacing, and difficulty to optimise progress.',
      hint: 'Think about what makes one learner different from another, and how a system could respond to those differences.',
      bloomLevel: 'Understand',
      relatedConceptId: 'adaptive_learning',
      difficultyScore: 4,
    },
    {
      id: 'fb_d2',
      type: 'single_choice',
      prompt: 'What does the Ebbinghaus Forgetting Curve tell us about memory retention?',
      options: [
        { id: 'a', text: 'Memory retention remains constant over time without review', isCorrect: false },
        { id: 'b', text: 'Information is forgotten exponentially fast unless actively reviewed', isCorrect: true },
        { id: 'c', text: 'People remember more the longer they wait before reviewing', isCorrect: false },
        { id: 'd', text: 'Short-term and long-term memory are stored in the same location', isCorrect: false },
      ],
      explanation: 'Hermann Ebbinghaus showed that without reinforcement, we forget ~50% of new information within an hour and ~70% within 24 hours. Spaced repetition combats this curve.',
      hint: 'Picture a graph that drops steeply at first – that\'s exactly what happens to your memories without review.',
      bloomLevel: 'Remember',
      relatedConceptId: 'spaced_repetition',
      difficultyScore: 3,
    },
    {
      id: 'fb_d3',
      type: 'single_choice',
      prompt: 'At which level of Bloom\'s Taxonomy does a learner "Apply" a concept?',
      options: [
        { id: 'a', text: 'Simply recalling a fact from memory', isCorrect: false },
        { id: 'b', text: 'Understanding what a concept means', isCorrect: false },
        { id: 'c', text: 'Using acquired knowledge to solve a new, real-world problem', isCorrect: true },
        { id: 'd', text: 'Breaking a concept into its component parts and evaluating each', isCorrect: false },
      ],
      explanation: '"Apply" (level 3) is when you take something you\'ve learned and actually use it in a practical or new situation – moving beyond just knowing or understanding.',
      hint: 'If "Remember" is knowing a recipe and "Understand" is explaining it, what would you be doing if you cooked the dish?',
      bloomLevel: 'Apply',
      relatedConceptId: 'blooms_taxonomy',
      difficultyScore: 5,
    },
  ],
  neural_networks: [
    {
      id: 'fb_nn1',
      type: 'single_choice',
      prompt: 'In a neural network, what is the role of an activation function?',
      options: [
        { id: 'a', text: 'It stores the weights of the network permanently', isCorrect: false },
        { id: 'b', text: 'It introduces non-linearity, allowing the network to learn complex patterns', isCorrect: true },
        { id: 'c', text: 'It calculates the loss between predicted and actual output', isCorrect: false },
        { id: 'd', text: 'It shuffles training data before each epoch', isCorrect: false },
      ],
      explanation: 'Without activation functions, a neural network would just be a series of linear transformations – equivalent to a single linear layer. Non-linear activations (ReLU, Sigmoid, Tanh) allow the model to approximate any complex function.',
      hint: 'Without this function, stacking multiple layers would be mathematically equivalent to just one layer.',
      bloomLevel: 'Understand',
      relatedConceptId: 'neurons_intro',
      difficultyScore: 5,
    },
    {
      id: 'fb_nn2',
      type: 'single_choice',
      prompt: 'What does "gradient descent" optimise in a neural network?',
      options: [
        { id: 'a', text: 'The number of neurons in each hidden layer', isCorrect: false },
        { id: 'b', text: 'The training dataset size', isCorrect: false },
        { id: 'c', text: 'The loss function by adjusting weights in the direction of steepest decrease', isCorrect: true },
        { id: 'd', text: 'The learning rate only, leaving all other parameters unchanged', isCorrect: false },
      ],
      explanation: 'Gradient descent computes the gradient of the loss with respect to each weight and updates the weight in the direction that reduces the loss – like rolling a ball downhill to find the valley.',
      hint: 'Imagine you\'re hiking downhill in dense fog; you can only feel the slope beneath your feet to decide which step reduces your altitude the most.',
      bloomLevel: 'Understand',
      relatedConceptId: 'gradient_descent',
      difficultyScore: 6,
    },
  ],
  quantum_physics: [
    {
      id: 'fb_qp1',
      type: 'single_choice',
      prompt: 'What does quantum superposition mean?',
      options: [
        { id: 'a', text: 'A particle always has a definite position and momentum simultaneously', isCorrect: false },
        { id: 'b', text: 'A quantum system exists in multiple possible states simultaneously until measured', isCorrect: true },
        { id: 'c', text: 'Two particles always have opposite spins regardless of distance', isCorrect: false },
        { id: 'd', text: 'Energy levels in an atom are continuous rather than discrete', isCorrect: false },
      ],
      explanation: 'Superposition is one of quantum mechanics\' most striking principles: a quantum particle (like an electron) exists in a combination of all possible states until an observation collapses it into one definite state.',
      hint: 'Schrödinger\'s famous cat thought experiment illustrates this principle — the cat is both alive and dead until the box is opened.',
      bloomLevel: 'Understand',
      relatedConceptId: 'superposition',
      difficultyScore: 4,
    },
    {
      id: 'fb_qp2',
      type: 'single_choice',
      prompt: 'What makes quantum entanglement "spooky" according to Einstein?',
      options: [
        { id: 'a', text: 'Entangled particles must physically travel to affect each other', isCorrect: false },
        { id: 'b', text: 'Measuring one entangled particle instantly determines the state of its partner, regardless of distance', isCorrect: true },
        { id: 'c', text: 'Entangled particles always occupy the same position in space', isCorrect: false },
        { id: 'd', text: 'Entanglement causes particles to disappear and reappear randomly', isCorrect: false },
      ],
      explanation: 'Einstein called it "spooky action at a distance" because measuring one particle of an entangled pair instantly fixes the state of the other, no matter how far apart they are — seemingly violating locality.',
      hint: 'Think about two magic dice that always show complementary numbers no matter how far apart they are when rolled.',
      bloomLevel: 'Understand',
      relatedConceptId: 'quantum_entanglement',
      difficultyScore: 5,
    },
  ],
};

const FALLBACK_STORIES: Record<string, {
  title: string; storyText: string; analogy: string; keyTakeaways: string[]; imagePrompt: string;
}> = {
  default: {
    title: 'The Art of Learning How to Learn',
    storyText: `Every master was once a beginner. The fascinating science of learning tells us that our brains are not static hard-drives — they are living, dynamic networks that physically reshape themselves every time we practice a skill or revisit an idea.\n\nKnowledge deepens in layers. The first encounter plants a seed. Each review and application grows that seed into a stronger, thicker neural pathway. CogniQuest adapts to exactly where you are in that journey, meeting you at your current level and gently stretching you toward the next.`,
    analogy: 'Think of building a knowledge base like constructing a city. The first time you learn something, you lay a narrow dirt path. Each review paves it a little wider. With enough practice, what was once a footpath becomes a six-lane highway that information flows through effortlessly.',
    keyTakeaways: [
      'Brains physically rewire through repeated practice (neuroplasticity)',
      'Spaced review exponentially slows memory decay',
      'Adaptive difficulty keeps you in the "flow zone" — not too easy, not too hard',
    ],
    imagePrompt: 'Soft pastel watercolor of a glowing neural network blossoming like a spring garden, soothing light',
  },
  neural: {
    title: 'Foundations of Neural Networks',
    storyText: `A neural network is inspired by the human brain's web of interconnected neurons. At its core, each artificial neuron receives a set of numeric inputs, multiplies each by a learned weight (reflecting how important that input is), sums everything up, adds a bias term, and then passes the result through an activation function to decide whether to "fire" — sending a signal forward.\n\nStack thousands of these neurons in layers and train them on labelled examples, and an extraordinary thing happens: the network learns its own internal representations of the world — detecting edges in images, understanding grammar in sentences, predicting the next word in a sequence.`,
    analogy: 'Imagine a relay race where each runner (neuron) passes a baton (signal) only if they judge it worth passing. Early runners detect simple things like "is there a sharp edge here?"; later runners combine those simple signals into complex judgements like "this is a cat."',
    keyTakeaways: [
      'Each neuron = weighted sum of inputs + bias → activation function',
      'Weights are updated via backpropagation & gradient descent',
      'Deep networks learn hierarchical representations automatically',
    ],
    imagePrompt: 'Soft pastel illustration of glowing interconnected neural pathways in a tranquil garden, soothing sage-green tones',
  },
  quantum: {
    title: 'Quantum Superposition & The World of Possibilities',
    storyText: `In classical physics, objects have definite, knowable states. A coin is either heads or tails. But in the quantum realm, particles like electrons do not have definite properties until they are measured. Before observation, they exist in a superposition — a blend of all possible states simultaneously.\n\nWhen we measure a quantum system, the superposition "collapses" into a single definite outcome. This is not just philosophical — it is experimentally verified and is the foundational principle behind quantum computers, which exploit superposition to process vast numbers of possibilities simultaneously.`,
    analogy: 'Imagine spinning a coin. While it is spinning, it is neither heads nor tails — it is both. The moment it lands (is measured), it snaps into one outcome. Quantum particles are always "spinning" until you look.',
    keyTakeaways: [
      'Particles exist in a superposition of states until observed',
      'Measurement "collapses" the wavefunction into one outcome',
      'Superposition is the key power behind quantum computing',
    ],
    imagePrompt: 'Soothing watercolor of shimmering quantum wave functions in a serene cosmic pond, soft lavender and mint tones',
  },
};

const FALLBACK_VOICE_RESPONSES: Array<{ text: string; mood: 'happy' | 'curious' | 'encouraging' | 'thinking' }> = [
  { text: "That's a wonderful observation! How would you explain this concept in your own words to a friend?", mood: 'curious' },
  { text: "You're on the right track! Think about how this connects to what we explored in the story mode.", mood: 'encouraging' },
  { text: "Excellent thinking! Can you give me a real-world example where you'd encounter this?", mood: 'happy' },
  { text: "Hmm, let me think about that together with you... What part feels clearest to you so far?", mood: 'thinking' },
  { text: "Great question! The key insight here is that everything builds on a foundation — you're building yours right now.", mood: 'encouraging' },
  { text: "I love your curiosity! Every question you ask is rewiring your brain's neural pathways. Keep going!", mood: 'happy' },
];

// ─────────────────────────────────────────────────────────────
//  Public API Functions
// ─────────────────────────────────────────────────────────────

/** Generates adaptive quiz questions, with rich local fallback. */
export async function generateAdaptiveQuestions(
  subjectTitle: string,
  conceptName: string,
  learnerState: LearnerKnowledgeState,
  count = 3
): Promise<QuizQuestion[]> {
  const bloom = learnerState.currentBloomLevel || 'Understand';
  const isWeak = learnerState.weakSpotIds.includes(conceptName.toLowerCase().replace(/\s+/g, '_'));

  const prompt = `
You are an adaptive AI learning engine creating a quiz for "${subjectTitle}" → topic "${conceptName}".
Learner Context: Bloom level: ${bloom}, weak spot: ${isWeak ? 'YES' : 'NO'}, pace: ${learnerState.learningPace}.

Return exactly ${count} questions as valid JSON:
{
  "questions": [
    {
      "id": "q1",
      "type": "single_choice",
      "prompt": "...",
      "options": [
        { "id": "a", "text": "...", "isCorrect": false },
        { "id": "b", "text": "...", "isCorrect": true },
        { "id": "c", "text": "...", "isCorrect": false },
        { "id": "d", "text": "...", "isCorrect": false }
      ],
      "explanation": "Clear, encouraging explanation",
      "hint": "Gentle nudge without giving it away",
      "bloomLevel": "${bloom}",
      "relatedConceptId": "${conceptName.toLowerCase().replace(/\s+/g, '_')}",
      "difficultyScore": ${isWeak ? 3 : 6}
    }
  ]
}`;

  try {
    const raw = await callGroqAPI([
      { role: 'system', content: 'Output clean JSON only, matching the provided schema exactly.' },
      { role: 'user', content: prompt },
    ], true);

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.questions) && parsed.questions.length > 0) return parsed.questions;
    throw new Error('Empty questions array');
  } catch {
    // Choose best-matching fallback bank key
    const key = conceptName.toLowerCase().includes('neural') || subjectTitle.toLowerCase().includes('ai')
      ? 'neural_networks'
      : conceptName.toLowerCase().includes('quantum') || subjectTitle.toLowerCase().includes('quantum')
      ? 'quantum_physics'
      : 'default';

    const pool = FALLBACK_QUESTIONS_BANK[key] ?? FALLBACK_QUESTIONS_BANK.default;
    return pool.slice(0, count);
  }
}

/** Generates concept explanation with analogies, with rich local fallback. */
export async function explainConceptAdaptively(
  conceptName: string,
  subjectTitle: string,
  learnerState: LearnerKnowledgeState
): Promise<{ title: string; storyText: string; analogy: string; keyTakeaways: string[]; imagePrompt: string }> {
  const prompt = `
Explain "${conceptName}" in "${subjectTitle}" for a learner who prefers "${learnerState.preferredStyle}" style.
Tone: warm, soothing, encouraging, crystal-clear. Return valid JSON:
{
  "title": "Inspiring title",
  "storyText": "Two clear paragraphs explaining the concept with everyday imagery.",
  "analogy": "A memorable real-world analogy.",
  "keyTakeaways": ["Bullet 1", "Bullet 2", "Bullet 3"],
  "imagePrompt": "Short prompt for pastel watercolor visual art"
}`;

  try {
    const raw = await callGroqAPI([
      { role: 'system', content: 'Output clean JSON only, matching the provided schema exactly.' },
      { role: 'user', content: prompt },
    ], true);
    return JSON.parse(raw);
  } catch {
    // Pick the best-matching offline story
    const key = conceptName.toLowerCase().includes('neural') || conceptName.toLowerCase().includes('gradient')
      ? 'neural'
      : conceptName.toLowerCase().includes('quantum') || conceptName.toLowerCase().includes('superposition')
      ? 'quantum'
      : 'default';

    return FALLBACK_STORIES[key] ?? FALLBACK_STORIES.default;
  }
}

/** Voice tutor (Lumi) response, with rotating local fallback replies. */
export async function getVoiceTutorResponse(
  userMessage: string,
  history: Array<{ sender: string; text: string }>,
  conceptName: string
): Promise<{ text: string; mood: 'happy' | 'curious' | 'encouraging' | 'thinking' }> {
  const conversation = history.slice(-4).map(h => `${h.sender}: ${h.text}`).join('\n');

  const prompt = `
You are Lumi, a warm, encouraging AI learning companion teaching "${conceptName}".
Reply in 2-4 sentences max. Be conversational, kind, and spark curiosity.
Recent conversation:\n${conversation}\nUser: "${userMessage}"
Return JSON: { "text": "...", "mood": "happy"|"curious"|"encouraging"|"thinking" }`;

  try {
    const raw = await callGroqAPI([
      { role: 'system', content: 'Output clean JSON only, matching the provided schema exactly.' },
      { role: 'user', content: prompt },
    ], true);
    return JSON.parse(raw);
  } catch {
    // Cycle through curated fallback responses deterministically (based on message length for variety)
    const idx = (userMessage.length + history.length) % FALLBACK_VOICE_RESPONSES.length;
    return FALLBACK_VOICE_RESPONSES[idx];
  }
}

/** Generates a full custom Subject with 5 adaptive quest nodes. */
export async function generateCustomSubject(topicPrompt: string): Promise<Subject> {
  const prompt = `
Create a gamified 5-node adaptive learning quest for topic: "${topicPrompt}".
Return valid JSON:
{
  "id": "custom_${Date.now()}",
  "title": "Short title",
  "category": "Custom Quest",
  "icon": "Sparkles",
  "themeColor": "sage",
  "description": "Engaging description…",
  "nodes": [
    { "id": "n1", "title": "Level 1: Foundations", "description": "…", "icon": "BookOpen", "level": 1, "type": "story", "status": "available", "stars": 0, "xpReward": 50, "gemReward": 10, "conceptIds": ["c1"], "prerequisites": [], "summaryStory": "…", "imagePrompt": "…" },
    { "id": "n2", "title": "Level 2: Quiz Challenge", "description": "…", "icon": "Brain", "level": 2, "type": "quiz", "status": "locked", "stars": 0, "xpReward": 80, "gemReward": 15, "conceptIds": ["c1","c2"], "prerequisites": ["n1"] },
    { "id": "n3", "title": "Level 3: Voice Lab", "description": "…", "icon": "Mic", "level": 3, "type": "voice", "status": "locked", "stars": 0, "xpReward": 100, "gemReward": 20, "conceptIds": ["c2"], "prerequisites": ["n2"] },
    { "id": "n4", "title": "Level 4: Vision Note Lab", "description": "…", "icon": "Camera", "level": 4, "type": "camera", "status": "locked", "stars": 0, "xpReward": 120, "gemReward": 25, "conceptIds": ["c3"], "prerequisites": ["n3"] },
    { "id": "n5", "title": "Level 5: Boss Battle", "description": "…", "icon": "Swords", "level": 5, "type": "boss", "status": "locked", "stars": 0, "xpReward": 200, "gemReward": 50, "conceptIds": ["c1","c2","c3"], "prerequisites": ["n4"] }
  ]
}`;

  try {
    const raw = await callGroqAPI([
      { role: 'system', content: 'Output clean JSON only, matching the provided schema exactly.' },
      { role: 'user', content: prompt },
    ], true);
    const subject: Subject = JSON.parse(raw);
    subject.isCustom = true;
    return subject;
  } catch {
    // Rich offline fallback subject
    const ts = Date.now();
    return {
      id: `custom_${ts}`,
      title: topicPrompt,
      category: 'Custom Quest',
      icon: 'Sparkles',
      themeColor: 'sage',
      description: `An adaptive learning journey through ${topicPrompt} — tailored to your evolving knowledge state.`,
      isCustom: true,
      nodes: [
        {
          id: `n1_${ts}`,
          title: `Foundations of ${topicPrompt}`,
          description: `Discover the core building blocks of ${topicPrompt}`,
          icon: 'BookOpen',
          level: 1,
          type: 'story',
          status: 'available',
          stars: 0,
          xpReward: 50,
          gemReward: 10,
          conceptIds: ['c1'],
          prerequisites: [],
          summaryStory: `Welcome to your personalised journey through ${topicPrompt}! We'll start by laying a solid foundation, building each concept step by step. Every great mastery begins with curiosity — and you already have that.`,
          imagePrompt: `Soft pastel watercolor artwork of a glowing path through a lush knowledge garden representing ${topicPrompt}`,
        },
        {
          id: `n2_${ts}`,
          title: 'Adaptive Knowledge Check',
          description: 'Test your understanding with AI-generated hints',
          icon: 'Brain',
          level: 2,
          type: 'quiz',
          status: 'locked',
          stars: 0,
          xpReward: 80,
          gemReward: 15,
          conceptIds: ['c1', 'c2'],
          prerequisites: [`n1_${ts}`],
        },
        {
          id: `n3_${ts}`,
          title: 'Voice Dialogue with Lumi',
          description: 'Speak your understanding — Lumi will respond',
          icon: 'Mic',
          level: 3,
          type: 'voice',
          status: 'locked',
          stars: 0,
          xpReward: 100,
          gemReward: 20,
          conceptIds: ['c2'],
          prerequisites: [`n2_${ts}`],
        },
        {
          id: `n4_${ts}`,
          title: 'Camera Vision Note Lab',
          description: 'Snap your handwritten notes for instant AI analysis',
          icon: 'Camera',
          level: 4,
          type: 'camera',
          status: 'locked',
          stars: 0,
          xpReward: 120,
          gemReward: 25,
          conceptIds: ['c3'],
          prerequisites: [`n3_${ts}`],
        },
        {
          id: `n5_${ts}`,
          title: 'Adaptive Boss Battle',
          description: 'Synthesize everything in a tailored challenge targeting your weak spots',
          icon: 'Swords',
          level: 5,
          type: 'boss',
          status: 'locked',
          stars: 0,
          xpReward: 200,
          gemReward: 50,
          conceptIds: ['c1', 'c2', 'c3'],
          prerequisites: [`n4_${ts}`],
        },
      ],
    };
  }
}
