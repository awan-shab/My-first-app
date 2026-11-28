import { Deck, ReviewLog, UserStats } from '../types';

const DECKS_KEY = 'flashmaster_decks_v1';
const LOGS_KEY = 'flashmaster_logs_v1';
const STATS_KEY = 'flashmaster_stats_v1';

const INITIAL_DECKS: Deck[] = [
  {
    id: 'deck-js-1',
    title: 'JavaScript & Modern Web Dev',
    description: 'Master advanced JavaScript concepts, closures, promises, event loops, and React fundamentals.',
    category: 'Programming',
    color: 'from-amber-500 to-orange-600',
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 5,
    cards: [
      {
        id: 'card-js-1',
        front: 'What is a JavaScript Closure?',
        back: 'A closure is the combination of a function bundled together (enclosed) with references to its surrounding state (the lexical environment). It gives inner functions access to an outer function’s scope even after the outer function has closed.',
        hint: 'Think of a function remembering variables from its birthplace.',
        tags: ['javascript', 'closures', 'advanced'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
      {
        id: 'card-js-2',
        front: 'Explain the JavaScript Event Loop.',
        back: 'The event loop is a continuous loop that monitors the Call Stack and the Callback Queue (Task Queue). If the call stack is empty, it takes the first event from the queue and pushes it to the call stack for execution, enabling non-blocking asynchronous behavior in a single-threaded language.',
        hint: 'Call stack, Web APIs, Microtask queue, Callback queue.',
        tags: ['javascript', 'async', 'event-loop'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
      {
        id: 'card-js-3',
        front: 'What are JavaScript Promises and their states?',
        back: 'A Promise represents the eventual completion (or failure) of an asynchronous operation. Its 3 states are:\n1. Pending (initial state)\n2. Fulfilled (operation completed successfully)\n3. Rejected (operation failed)',
        hint: 'Like ordering food delivery: pending, delivered, or canceled.',
        tags: ['javascript', 'promises', 'async'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
      {
        id: 'card-js-4',
        front: 'What is React JSX?',
        back: 'JSX is a syntax extension for JavaScript that allows you to write HTML-like markup inside JavaScript files. It compiles down to standard JavaScript function calls (`React.createElement`).',
        hint: 'HTML meets JS.',
        tags: ['react', 'frontend'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
    ],
  },
  {
    id: 'deck-geo-1',
    title: 'World Capitals & Geography',
    description: 'Test your knowledge of world capitals, continents, and geographical landmarks.',
    category: 'Geography',
    color: 'from-emerald-500 to-teal-700',
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3,
    cards: [
      {
        id: 'card-geo-1',
        front: 'What is the capital of Australia?',
        back: 'Canberra (not Sydney or Melbourne!).',
        hint: 'It was purpose-built between Sydney and Melbourne.',
        tags: ['oceania', 'capitals'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
      {
        id: 'card-geo-2',
        front: 'What is the capital of Canada?',
        back: 'Ottawa',
        hint: 'Located in Ontario, near the border with Quebec.',
        tags: ['north-america', 'capitals'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
      {
        id: 'card-geo-3',
        front: 'Which country has the most natural lakes in the world?',
        back: 'Canada (over 60% of all natural lakes globally are in Canada).',
        hint: 'Land of the maple leaf.',
        tags: ['geography', 'trivia'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
    ],
  },
  {
    id: 'deck-psych-1',
    title: 'Cognitive Biases & Psychology',
    description: 'Understand how human thinking shortcuts lead to systematic decision-making errors.',
    category: 'Psychology',
    color: 'from-purple-500 to-indigo-700',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
    cards: [
      {
        id: 'card-psych-1',
        front: 'What is Confirmation Bias?',
        back: 'The tendency to search for, interpret, favor, and recall information in a way that confirms or supports one\'s prior beliefs or values while ignoring contrary evidence.',
        hint: 'Seeing only what you want to see.',
        tags: ['psychology', 'biases'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
      {
        id: 'card-psych-2',
        front: 'What is the Dunning-Kruger Effect?',
        back: 'A cognitive bias whereby people with low ability, expertise, or experience regarding a certain type of task or area of knowledge tend to overestimate their ability or competence.',
        hint: 'Ignorance begets confidence.',
        tags: ['psychology', 'metacognition'],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new',
      },
    ],
  },
];

export function getStoredDecks(): Deck[] {
  try {
    const data = localStorage.getItem(DECKS_KEY);
    if (!data) {
      localStorage.setItem(DECKS_KEY, JSON.stringify(INITIAL_DECKS));
      return INITIAL_DECKS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load decks:', e);
    return INITIAL_DECKS;
  }
}

export function saveDecks(decks: Deck[]): void {
  try {
    localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
  } catch (e) {
    console.error('Failed to save decks:', e);
  }
}

export function getStoredLogs(): ReviewLog[] {
  try {
    const data = localStorage.getItem(LOGS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load review logs:', e);
    return [];
  }
}

export function saveReviewLog(log: ReviewLog): void {
  try {
    const logs = getStoredLogs();
    logs.push(log);
    // Keep last 1000 logs
    if (logs.length > 1000) logs.shift();
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save review log:', e);
  }
}

export function getStoredStats(): UserStats {
  const defaultStats: UserStats = {
    streak: 1,
    lastStudyDate: new Date().toISOString().split('T')[0],
    totalCardsReviewedToday: 0,
    totalTimeSpentSeconds: 0,
  };
  try {
    const data = localStorage.getItem(STATS_KEY);
    if (!data) return defaultStats;
    const stats: UserStats = JSON.parse(data);
    const today = new Date().toISOString().split('T')[0];
    if (stats.lastStudyDate !== today) {
      // Check if streak continues or resets
      const lastDate = new Date(stats.lastStudyDate);
      const currentDate = new Date(today);
      const diffDays = Math.round((currentDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays > 1) {
        stats.streak = 0;
      }
      stats.totalCardsReviewedToday = 0;
    }
    return stats;
  } catch (e) {
    return defaultStats;
  }
}

export function saveStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats:', e);
  }
}
