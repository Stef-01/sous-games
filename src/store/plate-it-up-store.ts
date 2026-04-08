import { create } from 'zustand';
import challengesData from '@/data/plate-it-up.json';

interface Component {
  id: string;
  emoji: string;
  name: string;
  color: string;
}

interface Challenge {
  id: number;
  name: string;
  description: string;
  components: Component[];
  chefTip: string;
  idealLayout: string;
}

interface PlacedItem {
  id: string;
  componentId: string;
  emoji: string;
  x: number; // 0-100 percentage within plate
  y: number;
}

interface PlateItUpState {
  challenges: Challenge[];
  currentChallengeIndex: number;
  placedItems: PlacedItem[];
  gamePhase: 'playing' | 'scored' | 'gameover';
  score: number;
  totalScore: number;
  stars: number;
  round: number;
  totalRounds: number;

  placeItem: (componentId: string, emoji: string, x: number, y: number) => void;
  removeItem: (placedId: string) => void;
  submitPlating: () => void;
  nextChallenge: () => void;
  initGame: () => void;
}

function scoreThePlating(placed: PlacedItem[], total: number): { score: number; stars: number } {
  if (placed.length === 0) return { score: 0, stars: 0 };

  // Coverage: how many components placed
  const coverage = placed.length / total;

  // Balance: center of mass deviation from (50,50)
  const cx = placed.reduce((sum, p) => sum + p.x, 0) / placed.length;
  const cy = placed.reduce((sum, p) => sum + p.y, 0) / placed.length;
  const balanceDist = Math.sqrt((cx - 50) ** 2 + (cy - 50) ** 2);
  const balanceScore = Math.max(0, 1 - balanceDist / 50);

  // Spread: items shouldn't all be on top of each other
  let spread = 0;
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const d = Math.sqrt((placed[i].x - placed[j].x) ** 2 + (placed[i].y - placed[j].y) ** 2);
      spread += d;
    }
  }
  const maxSpread = placed.length * (placed.length - 1) * 30;
  const spreadScore = Math.min(1, spread / maxSpread);

  // Negative space: some of plate should be empty (items shouldn't overflow plate circle)
  // Simple check: count items within plate boundary
  const withinPlate = placed.filter((p) => {
    const dx = p.x - 50, dy = p.y - 50;
    return Math.sqrt(dx * dx + dy * dy) <= 45;
  }).length;
  const plateScore = withinPlate / placed.length;

  const total_score = Math.round(
    (coverage * 300 + balanceScore * 300 + spreadScore * 200 + plateScore * 200)
  );

  const stars = total_score >= 800 ? 3 : total_score >= 500 ? 2 : 1;
  return { score: total_score, stars };
}

export const usePlateItUpStore = create<PlateItUpState>()((set, get) => ({
  challenges: (challengesData as Challenge[]).sort(() => Math.random() - 0.5),
  currentChallengeIndex: 0,
  placedItems: [],
  gamePhase: 'playing',
  score: 0,
  totalScore: 0,
  stars: 0,
  round: 1,
  totalRounds: 5,

  initGame: () => {
    const challenges = (challengesData as Challenge[]).sort(() => Math.random() - 0.5);
    set({
      challenges,
      currentChallengeIndex: 0,
      placedItems: [],
      gamePhase: 'playing',
      score: 0,
      totalScore: 0,
      stars: 0,
      round: 1,
      totalRounds: 5,
    });
  },

  placeItem: (componentId, emoji, x, y) => {
    set((state) => ({
      placedItems: [
        ...state.placedItems.filter((p) => p.componentId !== componentId),
        { id: `placed-${Date.now()}`, componentId, emoji, x, y },
      ],
    }));
  },

  removeItem: (placedId) => {
    set((state) => ({
      placedItems: state.placedItems.filter((p) => p.id !== placedId),
    }));
  },

  submitPlating: () => {
    const { placedItems, challenges, currentChallengeIndex, totalScore } = get();
    const challenge = challenges[currentChallengeIndex];
    const { score, stars } = scoreThePlating(placedItems, challenge.components.length);
    set({ score, stars, totalScore: totalScore + score, gamePhase: 'scored' });
  },

  nextChallenge: () => {
    const { round, totalRounds, currentChallengeIndex } = get();
    if (round >= totalRounds) {
      set({ gamePhase: 'gameover' });
      return;
    }
    set({
      round: round + 1,
      currentChallengeIndex: currentChallengeIndex + 1,
      placedItems: [],
      gamePhase: 'playing',
      score: 0,
      stars: 0,
    });
  },
}));
