'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFlavorPairsStore } from '@/store/flavor-pairs-store';
import { useScoresStore } from '@/store/scores-store';
import BackButton from '@/components/ui/back-button';
import Button from '@/components/ui/button';
import StarRating from '@/components/ui/star-rating';

type Difficulty = 'easy' | 'medium' | 'hard';

const DIFFICULTY_LABELS: Record<Difficulty, { label: string; emoji: string; desc: string }> = {
  easy: { label: 'Easy', emoji: '🥜', desc: 'Classic combos' },
  medium: { label: 'Medium', emoji: '🍫', desc: 'Surprising pairs' },
  hard: { label: 'Hard', emoji: '🦪', desc: 'Chef-level pairings' },
};

export default function FlavorPairsPage() {
  const store = useFlavorPairsStore();
  const updateBestScore = useScoresStore((s) => s.updateBestScore);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    difficulty, cards, matchedPairIds, moves, elapsedSeconds,
    gamePhase, lastMatchExplanation, stars, score,
    setDifficulty, startGame, flipCard, tick, resetGame,
  } = store;

  useEffect(() => {
    if (gamePhase === 'playing') {
      timerRef.current = setInterval(tick, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gamePhase, tick]);

  useEffect(() => {
    if (gamePhase === 'gameover') {
      updateBestScore('flavorPairs', score);
    }
  }, [gamePhase, score, updateBestScore]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (gamePhase === 'idle') {
    return (
      <div className="flex flex-col gap-6">
        <BackButton />
        <div className="text-center pt-4">
          <div className="text-5xl mb-3">🧩</div>
          <h1 className="text-2xl font-bold text-nourish-dark">Flavor Pairs</h1>
          <p className="text-nourish-subtext text-sm mt-1">Match ingredients that belong together</p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-nourish-subtext uppercase tracking-wider">Choose Difficulty</p>
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <motion.button
              key={d}
              whileTap={{ scale: 0.98 }}
              onClick={() => setDifficulty(d)}
              className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                difficulty === d
                  ? 'border-nourish-green bg-green-50'
                  : 'border-nourish-border bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{DIFFICULTY_LABELS[d].emoji}</span>
                <div>
                  <p className="font-bold text-nourish-dark">{DIFFICULTY_LABELS[d].label}</p>
                  <p className="text-xs text-nourish-subtext">{DIFFICULTY_LABELS[d].desc}</p>
                </div>
                {difficulty === d && <span className="ml-auto text-nourish-green">✓</span>}
              </div>
            </motion.button>
          ))}
        </div>

        <Button onClick={startGame} size="lg" className="w-full">
          Start Matching
        </Button>
      </div>
    );
  }

  if (gamePhase === 'gameover') {
    return (
      <div className="flex flex-col gap-6">
        <BackButton />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 py-8 text-center"
        >
          <div className="text-5xl">🎉</div>
          <h2 className="text-2xl font-bold text-nourish-dark">All Matched!</h2>
          <StarRating stars={stars} size="lg" />
          <div className="bg-white rounded-2xl p-5 border border-nourish-border w-full space-y-3">
            <div className="flex justify-between">
              <span className="text-nourish-subtext text-sm">Time</span>
              <span className="font-bold text-nourish-dark">{formatTime(elapsedSeconds)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-nourish-subtext text-sm">Moves</span>
              <span className="font-bold text-nourish-dark">{moves}</span>
            </div>
            <div className="flex justify-between border-t border-nourish-border pt-3">
              <span className="text-nourish-subtext text-sm">Score</span>
              <span className="font-bold text-xl text-nourish-green">{score.toLocaleString()}</span>
            </div>
          </div>
          <Button onClick={resetGame} size="lg" className="w-full">Play Again</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <BackButton />
        <div className="flex items-center gap-3 text-sm text-nourish-subtext">
          <span>⏱ {formatTime(elapsedSeconds)}</span>
          <span>🔀 {moves}</span>
          <span className="font-semibold text-nourish-green">{matchedPairIds.size}/6</span>
        </div>
      </div>

      {/* Toast: why they pair */}
      <AnimatePresence>
        {lastMatchExplanation && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="bg-nourish-green text-white text-xs p-3 rounded-xl leading-relaxed"
          >
            <span className="font-bold">✨ Why they pair: </span>{lastMatchExplanation}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-2">
        {cards.map((card) => (
          <FlipCard
            key={card.cardId}
            label={card.label}
            isFlipped={card.isFlipped}
            isMatched={card.isMatched}
            onFlip={() => flipCard(card.cardId)}
          />
        ))}
      </div>

      <p className="text-center text-xs text-nourish-subtext">
        {DIFFICULTY_LABELS[difficulty].label} · Flip cards to find matching pairs
      </p>
    </div>
  );
}

function FlipCard({
  label, isFlipped, isMatched, onFlip,
}: {
  label: string;
  isFlipped: boolean;
  isMatched: boolean;
  onFlip: () => void;
}) {
  return (
    <motion.div
      className="perspective-card aspect-square cursor-pointer"
      onClick={onFlip}
      animate={isMatched ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: isFlipped || isMatched ? 180 : 0 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 25 }}
      >
        {/* Front (face down) */}
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-center text-2xl shadow-sm"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background: 'linear-gradient(135deg, #2D6A4F, #52B788)',
          }}
        >
          🍃
        </div>

        {/* Back (face up) */}
        <div
          className={`absolute inset-0 rounded-xl flex items-center justify-center p-2 text-center text-xs font-semibold leading-tight shadow-sm ${
            isMatched
              ? 'bg-green-100 border-2 border-green-400 text-green-800'
              : 'bg-amber-50 border-2 border-amber-200 text-nourish-dark'
          }`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          {isMatched && <span className="absolute top-1 right-1 text-xs">✨</span>}
          <span>{label}</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
