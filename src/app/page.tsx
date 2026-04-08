'use client';

import { motion, type Variants } from 'framer-motion';
import Link from 'next/link';
import { useScoresStore } from '@/store/scores-store';

const GAMES = [
  {
    href: '/whats-cooking',
    emoji: '🍳',
    name: "What's Cooking?",
    description: 'Guess the dish from 5 creative clues',
    gradient: 'from-amber-50 to-orange-50',
    accent: '#E8763A',
    scoreKey: 'whatsCooking' as const,
    tag: 'Trivia',
  },
  {
    href: '/flavor-pairs',
    emoji: '🧩',
    name: 'Flavor Pairs',
    description: 'Match ingredients that love each other',
    gradient: 'from-green-50 to-emerald-50',
    accent: '#2D6A4F',
    scoreKey: 'flavorPairs' as const,
    tag: 'Memory',
  },
  {
    href: '/speed-chop',
    emoji: '🔪',
    name: 'Speed Chop',
    description: 'Sort ingredients before they pile up',
    gradient: 'from-red-50 to-rose-50',
    accent: '#E53E3E',
    scoreKey: 'speedChop' as const,
    tag: 'Arcade',
  },
  {
    href: '/plate-it-up',
    emoji: '🍽️',
    name: 'Plate It Up',
    description: 'Drag food onto the plate like a chef',
    gradient: 'from-purple-50 to-indigo-50',
    accent: '#6B46C1',
    scoreKey: 'plateItUp' as const,
    tag: 'Creative',
  },
];

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 200, damping: 20 } },
};

export default function Home() {
  const bestScores = useScoresStore((s) => s.bestScores);

  return (
    <div className="pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 pt-2"
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">👨‍🍳</span>
          <span
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--nourish-green)' }}
          >
            Sous
          </span>
        </div>
        <h1
          className="text-3xl font-bold leading-tight"
          style={{ color: 'var(--nourish-dark)' }}
        >
          The Kitchen Shelf
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--nourish-subtext)' }}>
          Four games. One obsession: food.
        </p>
      </motion.div>

      {/* Game Cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-3"
      >
        {GAMES.map((game) => {
          const best = bestScores[game.scoreKey];
          return (
            <motion.div key={game.href} variants={item}>
              <Link href={game.href} className="block">
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  whileHover={{ scale: 1.01 }}
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${game.gradient} border border-nourish-border p-4 shadow-sm`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-sm"
                      style={{ backgroundColor: 'rgba(255,255,255,0.8)' }}
                    >
                      {game.emoji}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: `${game.accent}20`, color: game.accent }}
                        >
                          {game.tag}
                        </span>
                      </div>
                      <h2
                        className="text-base font-bold leading-tight"
                        style={{ color: 'var(--nourish-dark)' }}
                      >
                        {game.name}
                      </h2>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--nourish-subtext)' }}>
                        {game.description}
                      </p>
                      {best > 0 && (
                        <p
                          className="text-xs mt-1 font-semibold"
                          style={{ color: game.accent }}
                        >
                          Best: {best.toLocaleString()} pts
                        </p>
                      )}
                    </div>

                    {/* Arrow */}
                    <span className="text-xl mt-1" style={{ color: game.accent }}>
                      →
                    </span>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 text-center text-xs"
        style={{ color: 'var(--nourish-subtext)' }}
      >
        Made with 🥗 by Sous
      </motion.p>
    </div>
  );
}
