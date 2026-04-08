'use client';

import { useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSpeedChopStore } from '@/store/speed-chop-store';
import { useScoresStore } from '@/store/scores-store';
import BackButton from '@/components/ui/back-button';
import Button from '@/components/ui/button';
import ScoreCounter from '@/components/ui/score-counter';

export default function SpeedChopPage() {
  const store = useSpeedChopStore();
  const updateBestScore = useScoresStore((s) => s.updateBestScore);
  const savedRef = useRef(false);

  const {
    rounds, currentRoundIndex, lives, score, streak, multiplier,
    gamePhase, currentItem, lastResult, lastFunFact,
    startGame, sortItem, resetGame,
  } = store;

  const currentRound = rounds[currentRoundIndex % rounds.length];

  useEffect(() => {
    if (gamePhase === 'gameover' && !savedRef.current) {
      savedRef.current = true;
      updateBestScore('speedChop', score);
    }
    if (gamePhase !== 'gameover') {
      savedRef.current = false;
    }
  }, [gamePhase, score, updateBestScore]);

  const handleSort = useCallback((categoryIndex: number) => {
    if (gamePhase !== 'playing') return;
    sortItem(categoryIndex);
  }, [gamePhase, sortItem]);

  // Swipe handler
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      handleSort(dx < 0 ? 0 : 1);
    }
    touchStartX.current = null;
  };

  if (gamePhase === 'idle') {
    return (
      <div className="flex flex-col gap-6">
        <BackButton />
        <div className="text-center pt-4">
          <div className="text-5xl mb-3">🔪</div>
          <h1 className="text-2xl font-bold text-nourish-dark">Speed Chop</h1>
          <p className="text-nourish-subtext text-sm mt-1">Sort ingredients before they pile up</p>
        </div>

        <div className="bg-white rounded-2xl border border-nourish-border p-4 space-y-3 text-sm text-nourish-dark">
          <p className="font-semibold">How to play:</p>
          <ul className="space-y-1 text-nourish-subtext">
            <li>• Tap the left or right zone to sort each ingredient</li>
            <li>• Or swipe left/right on the ingredient</li>
            <li>• 3 lives — wrong sorts cost a life</li>
            <li>• Build a streak for score multipliers (2x at 5, 3x at 10)</li>
          </ul>
        </div>

        <Button onClick={startGame} size="lg" className="w-full">
          Start Chopping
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
          <div className="text-5xl">🥄</div>
          <h2 className="text-2xl font-bold text-nourish-dark">Knife Down!</h2>
          <div className="bg-white rounded-2xl p-5 border border-nourish-border w-full space-y-3">
            <div className="flex justify-between">
              <span className="text-nourish-subtext text-sm">Final Score</span>
              <span className="font-bold text-xl text-nourish-green">{score.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-nourish-subtext text-sm">Longest Streak</span>
              <span className="font-bold text-nourish-dark">{streak}</span>
            </div>
          </div>
          <Button onClick={startGame} size="lg" className="w-full">Play Again</Button>
          <Button variant="secondary" onClick={resetGame} size="sm" className="w-full">Back to Menu</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 select-none" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <BackButton />
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className={i < lives ? 'opacity-100' : 'opacity-20'}>❤️</span>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {multiplier > 1 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full"
              >
                {multiplier}x
              </motion.span>
            )}
            <ScoreCounter value={score} className="text-lg font-bold text-nourish-green" />
          </div>
        </div>
      </div>

      {/* Round label */}
      <div className="text-center">
        <span className="text-xs text-nourish-subtext font-medium bg-white px-3 py-1 rounded-full border border-nourish-border">
          {currentRound?.name}
        </span>
      </div>

      {/* Category zones + ingredient */}
      <div className="relative" style={{ height: '320px' }}>
        {/* Category buttons */}
        <div className="absolute inset-0 flex gap-2">
          {currentRound?.categories.map((cat, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSort(i)}
              className={`flex-1 rounded-2xl border-2 flex flex-col items-center justify-end pb-6 text-base font-bold transition-colors ${
                i === 0
                  ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                  : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
              }`}
            >
              <span className="text-xs mb-1 opacity-60">← Tap</span>
              <span>{cat}</span>
            </motion.button>
          ))}
        </div>

        {/* Floating ingredient */}
        <AnimatePresence mode="wait">
          {currentItem && (
            <motion.div
              key={currentItem.id}
              initial={{ y: -80, opacity: 0, scale: 0.8 }}
              animate={{
                y: [0, -8, 0, -4, 0],
                opacity: 1,
                scale: 1,
                transition: {
                  y: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
                  opacity: { duration: 0.2 },
                  scale: { duration: 0.2 },
                },
              }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
              style={{
                position: 'absolute',
                left: `${currentItem.x}%`,
                top: '30%',
                transform: 'translate(-50%, -50%)',
              }}
              className="flex flex-col items-center gap-1 pointer-events-none z-10"
            >
              <div className="bg-white rounded-2xl shadow-md border border-nourish-border p-3 text-4xl">
                {currentItem.ingredient.emoji}
              </div>
              <span className="text-xs font-semibold text-nourish-dark bg-white px-2 py-0.5 rounded-full shadow-sm border border-nourish-border">
                {currentItem.ingredient.name}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result flash — keyed so it remounts on each new item */}
        <AnimatePresence mode="wait">
          {lastResult && lastFunFact && (
            <motion.div
              key={currentItem?.id ?? 'fact'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
              transition={{ duration: 0.2 }}
              className={`absolute bottom-2 left-0 right-0 mx-4 p-3 rounded-xl text-xs text-center z-20 ${
                lastResult === 'correct'
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : 'bg-red-100 text-red-700 border border-red-200'
              }`}
            >
              <span className="font-bold">{lastResult === 'correct' ? '✓ Nice! ' : '✗ Oops! '}</span>
              {lastFunFact}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Streak bar */}
      {streak > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-nourish-subtext">Streak</span>
          <div className="flex-1 h-1.5 bg-nourish-border rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-orange-400 rounded-full"
              animate={{ width: `${Math.min((streak / 10) * 100, 100)}%` }}
              transition={{ type: 'spring', stiffness: 100 }}
            />
          </div>
          <span className="text-xs font-bold text-orange-500">{streak}</span>
        </div>
      )}
    </div>
  );
}
