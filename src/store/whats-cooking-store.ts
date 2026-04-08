import { create } from 'zustand';
import dishesData from '@/data/dishes.json';

interface Dish {
  id: number;
  answer: string;
  alternateNames: string[];
  clues: string[];
}

interface WhatsCookingState {
  dishes: Dish[];
  currentDishIndex: number;
  currentClueIndex: number;
  score: number;
  streak: number;
  round: number;
  totalRounds: number;
  gamePhase: 'playing' | 'correct' | 'revealed' | 'gameover';
  guessInput: string;
  shakeInput: boolean;
  usedDishIds: Set<number>;

  initGame: () => void;
  nextClue: () => void;
  submitGuess: () => void;
  setGuessInput: (val: string) => void;
  nextRound: () => void;
  revealAnswer: () => void;
  resetShake: () => void;
}

function shuffled<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function isCloseEnough(guess: string, answer: string, alts: string[]): boolean {
  const g = guess.toLowerCase().trim();
  const targets = [answer, ...alts].map((s) => s.toLowerCase().trim());
  for (const t of targets) {
    if (g === t) return true;
    const maxDist = Math.floor(t.length * 0.25);
    if (levenshtein(g, t) <= maxDist) return true;
  }
  return false;
}

const POINTS_BY_CLUE = [500, 400, 300, 200, 100];

export const useWhatsCookingStore = create<WhatsCookingState>()((set, get) => ({
  dishes: shuffled(dishesData as Dish[]).slice(0, 10),
  currentDishIndex: 0,
  currentClueIndex: 0,
  score: 0,
  streak: 0,
  round: 1,
  totalRounds: 10,
  gamePhase: 'playing',
  guessInput: '',
  shakeInput: false,
  usedDishIds: new Set(),

  initGame: () => {
    const dishes = shuffled(dishesData as Dish[]).slice(0, 10);
    set({
      dishes,
      currentDishIndex: 0,
      currentClueIndex: 0,
      score: 0,
      streak: 0,
      round: 1,
      gamePhase: 'playing',
      guessInput: '',
      shakeInput: false,
      usedDishIds: new Set(),
    });
  },

  setGuessInput: (val) => set({ guessInput: val }),

  resetShake: () => set({ shakeInput: false }),

  submitGuess: () => {
    const { guessInput, dishes, currentDishIndex, currentClueIndex, score, streak } = get();
    const dish = dishes[currentDishIndex];
    if (!dish) return;

    if (isCloseEnough(guessInput, dish.answer, dish.alternateNames)) {
      const points = POINTS_BY_CLUE[currentClueIndex] ?? 100;
      set({
        score: score + points,
        streak: streak + 1,
        gamePhase: 'correct',
        guessInput: '',
      });
    } else {
      if (currentClueIndex < 4) {
        set({ shakeInput: true, currentClueIndex: currentClueIndex + 1 });
      } else {
        set({ shakeInput: true, gamePhase: 'revealed' });
      }
    }
  },

  nextClue: () => {
    const { currentClueIndex } = get();
    if (currentClueIndex < 4) {
      set({ currentClueIndex: currentClueIndex + 1 });
    }
  },

  revealAnswer: () => set({ gamePhase: 'revealed' }),

  nextRound: () => {
    const { round, totalRounds, currentDishIndex } = get();
    if (round >= totalRounds) {
      set({ gamePhase: 'gameover' });
      return;
    }
    set({
      round: round + 1,
      currentDishIndex: currentDishIndex + 1,
      currentClueIndex: 0,
      gamePhase: 'playing',
      guessInput: '',
    });
  },
}));
