import { create } from 'zustand';
import pairsData from '@/data/flavor-pairs.json';

type Difficulty = 'easy' | 'medium' | 'hard';

interface PairDef {
  id: string;
  a: string;
  b: string;
  whyTheyPair: string;
}

interface CardState {
  cardId: string;
  pairId: string;
  label: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface FlavorPairsState {
  difficulty: Difficulty;
  cards: CardState[];
  flippedCardIds: string[];
  matchedPairIds: Set<string>;
  moves: number;
  startTime: number | null;
  elapsedSeconds: number;
  gamePhase: 'idle' | 'playing' | 'gameover';
  lastMatchExplanation: string | null;
  stars: number;
  score: number;

  setDifficulty: (d: Difficulty) => void;
  startGame: () => void;
  flipCard: (cardId: string) => void;
  tick: () => void;
  resetGame: () => void;
}

function buildCards(pairs: PairDef[]): CardState[] {
  const cards: CardState[] = [];
  for (const pair of pairs) {
    cards.push({ cardId: `${pair.id}-a`, pairId: pair.id, label: pair.a, isFlipped: false, isMatched: false });
    cards.push({ cardId: `${pair.id}-b`, pairId: pair.id, label: pair.b, isFlipped: false, isMatched: false });
  }
  return cards.sort(() => Math.random() - 0.5);
}

function starsFromTime(seconds: number, difficulty: Difficulty): number {
  const thresholds = { easy: [30, 60], medium: [45, 90], hard: [60, 120] };
  const [gold, silver] = thresholds[difficulty];
  if (seconds <= gold) return 3;
  if (seconds <= silver) return 2;
  return 1;
}

export const useFlavorPairsStore = create<FlavorPairsState>()((set, get) => ({
  difficulty: 'easy',
  cards: [],
  flippedCardIds: [],
  matchedPairIds: new Set(),
  moves: 0,
  startTime: null,
  elapsedSeconds: 0,
  gamePhase: 'idle',
  lastMatchExplanation: null,
  stars: 0,
  score: 0,

  setDifficulty: (d) => set({ difficulty: d }),

  startGame: () => {
    const { difficulty } = get();
    const pairs = (pairsData as Record<Difficulty, PairDef[]>)[difficulty];
    const cards = buildCards(pairs);
    set({
      cards,
      flippedCardIds: [],
      matchedPairIds: new Set(),
      moves: 0,
      startTime: Date.now(),
      elapsedSeconds: 0,
      gamePhase: 'playing',
      lastMatchExplanation: null,
      stars: 0,
      score: 0,
    });
  },

  tick: () => {
    const { startTime, gamePhase } = get();
    if (gamePhase === 'playing' && startTime) {
      set({ elapsedSeconds: Math.floor((Date.now() - startTime) / 1000) });
    }
  },

  flipCard: (cardId) => {
    const state = get();
    if (state.flippedCardIds.length >= 2) return;
    const card = state.cards.find((c) => c.cardId === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlipped = [...state.flippedCardIds, cardId];
    const newCards = state.cards.map((c) =>
      c.cardId === cardId ? { ...c, isFlipped: true } : c
    );

    if (newFlipped.length === 2) {
      const [idA, idB] = newFlipped;
      const cardA = newCards.find((c) => c.cardId === idA)!;
      const cardB = newCards.find((c) => c.cardId === idB)!;

      if (cardA.pairId === cardB.pairId) {
        // Match!
        const difficulty = state.difficulty;
        const pairsForDifficulty = (pairsData as Record<Difficulty, PairDef[]>)[difficulty];
        const matchedPair = pairsForDifficulty.find((p) => p.id === cardA.pairId);
        const newMatched = new Set([...state.matchedPairIds, cardA.pairId]);
        const matchedCards = newCards.map((c) =>
          c.pairId === cardA.pairId ? { ...c, isMatched: true } : c
        );
        const isWon = newMatched.size === 6;
        const elapsed = isWon ? Math.floor((Date.now() - (state.startTime ?? Date.now())) / 1000) : state.elapsedSeconds;
        const stars = isWon ? starsFromTime(elapsed, difficulty) : state.stars;
        const score = isWon ? Math.max(1000 - elapsed * 5 + stars * 100, 100) : state.score;

        set({
          cards: matchedCards,
          flippedCardIds: [],
          matchedPairIds: newMatched,
          moves: state.moves + 1,
          lastMatchExplanation: matchedPair?.whyTheyPair ?? null,
          gamePhase: isWon ? 'gameover' : 'playing',
          stars,
          score,
          elapsedSeconds: isWon ? elapsed : state.elapsedSeconds,
        });
      } else {
        // No match — flip back after delay
        set({ cards: newCards, flippedCardIds: newFlipped, moves: state.moves + 1 });
        setTimeout(() => {
          set((s) => ({
            cards: s.cards.map((c) =>
              newFlipped.includes(c.cardId) && !c.isMatched ? { ...c, isFlipped: false } : c
            ),
            flippedCardIds: [],
            lastMatchExplanation: null,
          }));
        }, 900);
      }
    } else {
      set({ cards: newCards, flippedCardIds: newFlipped });
    }
  },

  resetGame: () => set({ gamePhase: 'idle', cards: [], flippedCardIds: [], matchedPairIds: new Set() }),
}));
