import { create } from 'zustand';
import roundsData from '@/data/speed-chop.json';

interface Ingredient {
  emoji: string;
  name: string;
  category: number;
  isTricky: boolean;
  funFact: string;
}

interface Round {
  id: string;
  name: string;
  categories: string[];
  ingredients: Ingredient[];
}

interface FloatingItem {
  id: string;
  ingredient: Ingredient;
  x: number;
  startY: number;
}

interface SpeedChopState {
  rounds: Round[];
  currentRoundIndex: number;
  lives: number;
  score: number;
  streak: number;
  multiplier: number;
  gamePhase: 'idle' | 'playing' | 'gameover';
  currentItem: FloatingItem | null;
  queue: Ingredient[];
  lastResult: 'correct' | 'wrong' | null;
  lastFunFact: string | null;

  startGame: () => void;
  sortItem: (categoryIndex: number) => void;
  nextItem: () => void;
  resetGame: () => void;
}

function buildQueue(rounds: Round[], roundIndex: number): Ingredient[] {
  const r = rounds[roundIndex % rounds.length];
  return [...r.ingredients].sort(() => Math.random() - 0.5);
}

function newFloating(ingredient: Ingredient, id: string): FloatingItem {
  return {
    id,
    ingredient,
    x: 15 + Math.random() * 70,
    startY: 100,
  };
}

export const useSpeedChopStore = create<SpeedChopState>()((set, get) => ({
  rounds: roundsData as Round[],
  currentRoundIndex: 0,
  lives: 3,
  score: 0,
  streak: 0,
  multiplier: 1,
  gamePhase: 'idle',
  currentItem: null,
  queue: [],
  lastResult: null,
  lastFunFact: null,

  startGame: () => {
    const { rounds } = get();
    const queue = buildQueue(rounds, 0);
    const first = queue.shift()!;
    set({
      currentRoundIndex: 0,
      lives: 3,
      score: 0,
      streak: 0,
      multiplier: 1,
      gamePhase: 'playing',
      currentItem: newFloating(first, `item-0`),
      queue,
      lastResult: null,
      lastFunFact: null,
    });
  },

  sortItem: (categoryIndex) => {
    const { currentItem, queue, score, streak, lives, multiplier, rounds, currentRoundIndex } = get();
    if (!currentItem || get().gamePhase !== 'playing') return;

    const correct = currentItem.ingredient.category === categoryIndex;
    const newStreak = correct ? streak + 1 : 0;
    const newMultiplier = newStreak >= 10 ? 3 : newStreak >= 5 ? 2 : 1;
    const basePoints = 10;
    const newScore = correct ? score + basePoints * multiplier : score;
    const newLives = correct ? lives : lives - 1;
    const funFact = currentItem.ingredient.funFact;

    if (newLives <= 0) {
      set({ gamePhase: 'gameover', score: newScore, lives: 0, lastResult: correct ? 'correct' : 'wrong', lastFunFact: funFact });
      return;
    }

    // Check if queue is empty — advance round
    let newQueue = [...queue];
    let newRoundIndex = currentRoundIndex;
    if (newQueue.length === 0) {
      newRoundIndex = currentRoundIndex + 1;
      newQueue = buildQueue(rounds, newRoundIndex);
    }

    const next = newQueue.shift()!;
    const itemId = `item-${Date.now()}`;

    set({
      score: newScore,
      streak: newStreak,
      multiplier: newMultiplier,
      lives: newLives,
      currentRoundIndex: newRoundIndex,
      currentItem: newFloating(next, itemId),
      queue: newQueue,
      lastResult: correct ? 'correct' : 'wrong',
      lastFunFact: funFact,
    });
  },

  nextItem: () => {
    const { queue, currentRoundIndex, rounds } = get();
    let newQueue = [...queue];
    let newRoundIndex = currentRoundIndex;
    if (newQueue.length === 0) {
      newRoundIndex = currentRoundIndex + 1;
      newQueue = buildQueue(rounds, newRoundIndex);
    }
    const next = newQueue.shift()!;
    set({
      currentItem: newFloating(next, `item-${Date.now()}`),
      queue: newQueue,
      currentRoundIndex: newRoundIndex,
    });
  },

  resetGame: () => set({ gamePhase: 'idle', currentItem: null, queue: [] }),
}));
