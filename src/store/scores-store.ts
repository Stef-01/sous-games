import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BestScores {
  whatsCooking: number;
  flavorPairs: number;
  speedChop: number;
  plateItUp: number;
}

interface ScoresState {
  bestScores: BestScores;
  updateBestScore: (game: keyof BestScores, score: number) => void;
}

export const useScoresStore = create<ScoresState>()(
  persist(
    (set, get) => ({
      bestScores: {
        whatsCooking: 0,
        flavorPairs: 0,
        speedChop: 0,
        plateItUp: 0,
      },
      updateBestScore: (game, score) => {
        const current = get().bestScores[game];
        if (score > current) {
          set((state) => ({
            bestScores: { ...state.bestScores, [game]: score },
          }));
        }
      },
    }),
    { name: 'sous-games-scores' }
  )
);
