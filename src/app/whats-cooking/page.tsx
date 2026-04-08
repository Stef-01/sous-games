'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWhatsCookingStore } from '@/store/whats-cooking-store';
import { useScoresStore } from '@/store/scores-store';
import BackButton from '@/components/ui/back-button';
import Button from '@/components/ui/button';
import Confetti from '@/components/ui/confetti';
import ScoreCounter from '@/components/ui/score-counter';

export default function WhatsCookingPage() {
  const store = useWhatsCookingStore();
  const updateBestScore = useScoresStore((s) => s.updateBestScore);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    dishes, currentDishIndex, currentClueIndex, score, streak,
    round, totalRounds, gamePhase, guessInput, shakeInput,
    initGame, submitGuess, setGuessInput, nextRound, revealAnswer, resetShake,
  } = store;

  const dish = dishes[currentDishIndex];

  useEffect(() => {
    if (gamePhase === 'gameover') {
      updateBestScore('whatsCooking', score);
    }
  }, [gamePhase, score, updateBestScore]);

  useEffect(() => {
    if (shakeInput) {
      const t = setTimeout(resetShake, 500);
      return () => clearTimeout(t);
    }
  }, [shakeInput, resetShake]);

  useEffect(() => {
    if (gamePhase === 'playing') {
      inputRef.current?.focus();
    }
  }, [gamePhase, round]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guessInput.trim()) submitGuess();
  };

  const pointsForClue = [500, 400, 300, 200, 100];

  // Initial state — show start screen
  if (dishes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="text-6xl">🍳</div>
        <h1 className="text-2xl font-bold text-nourish-dark">What&apos;s Cooking?</h1>
        <Button onClick={initGame} size="lg">Start Game</Button>
      </div>
    );
  }

  if (gamePhase === 'gameover') {
    return (
      <div className="flex flex-col min-h-[60vh]">
        <BackButton />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center flex-1 gap-6 py-12 text-center"
        >
          <div className="text-6xl">🏆</div>
          <h2 className="text-2xl font-bold text-nourish-dark">Game Over!</h2>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-nourish-border w-full">
            <p className="text-nourish-subtext text-sm mb-1">Final Score</p>
            <div className="text-5xl font-bold text-nourish-green">{score.toLocaleString()}</div>
            <p className="text-nourish-subtext text-sm mt-2">Streak: {streak} dishes</p>
          </div>
          <Button onClick={initGame} size="lg" className="w-full">Play Again</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Confetti active={gamePhase === 'correct'} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <BackButton />
        <div className="flex items-center gap-3">
          {streak > 1 && (
            <span className="text-xs font-semibold text-orange-500 bg-orange-50 px-2 py-1 rounded-full">
              🔥 {streak}
            </span>
          )}
          <ScoreCounter value={score} className="text-lg font-bold text-nourish-green" />
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-nourish-subtext font-medium">Round {round}/{totalRounds}</span>
        <div className="flex-1 h-1.5 bg-nourish-border rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-nourish-green rounded-full"
            animate={{ width: `${(round / totalRounds) * 100}%` }}
            transition={{ type: 'spring', stiffness: 100 }}
          />
        </div>
      </div>

      {/* Clues Card */}
      <AnimatePresence mode="wait">
        {dish && (
          <motion.div
            key={currentDishIndex}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            className="bg-white rounded-2xl border border-nourish-border shadow-sm overflow-hidden"
          >
            {/* Clue header */}
            <div className="bg-nourish-green px-4 py-3 flex items-center justify-between">
              <span className="text-white text-sm font-semibold">
                Clue {currentClueIndex + 1} of 5
              </span>
              <span className="text-white/80 text-xs">
                +{pointsForClue[currentClueIndex]} pts if correct
              </span>
            </div>

            {/* Clues list */}
            <div className="p-4 space-y-3">
              {dish.clues.slice(0, currentClueIndex + 1).map((clue, i) => (
                <motion.div
                  key={i}
                  initial={i === currentClueIndex ? { opacity: 0, y: 10 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i === currentClueIndex ? 0.1 : 0 }}
                  className={`text-sm leading-relaxed ${
                    i === currentClueIndex ? 'text-nourish-dark font-medium' : 'text-nourish-subtext'
                  }`}
                >
                  <span className="text-xs font-bold mr-2 text-nourish-green">#{i + 1}</span>
                  {clue}
                </motion.div>
              ))}
            </div>

            {/* Correct / Revealed banner */}
            <AnimatePresence>
              {(gamePhase === 'correct' || gamePhase === 'revealed') && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className={`px-4 py-3 ${gamePhase === 'correct' ? 'bg-green-50 border-t border-green-100' : 'bg-orange-50 border-t border-orange-100'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{gamePhase === 'correct' ? '✅' : '😅'}</span>
                    <div>
                      <p className={`font-bold text-sm ${gamePhase === 'correct' ? 'text-green-700' : 'text-orange-700'}`}>
                        {gamePhase === 'correct' ? 'Correct!' : 'The answer was:'}
                      </p>
                      <p className="text-lg font-bold text-nourish-dark">{dish.answer}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input / Actions */}
      {gamePhase === 'playing' && dish && (
        <div className="space-y-3">
          <form onSubmit={handleSubmit}>
            <motion.div
              animate={shakeInput ? {
                x: [-8, 8, -8, 8, -4, 4, 0],
                transition: { duration: 0.4 }
              } : {}}
            >
              <input
                ref={inputRef}
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                placeholder="What dish is this?"
                className="w-full px-4 py-3 rounded-xl border-2 border-nourish-border bg-white text-nourish-dark placeholder-nourish-subtext/60 focus:outline-none focus:border-nourish-green text-base transition-colors"
                autoComplete="off"
                autoCapitalize="off"
              />
            </motion.div>
            <Button type="submit" className="w-full mt-2" disabled={!guessInput.trim()}>
              Submit Guess
            </Button>
          </form>

          <div className="flex gap-2">
            {currentClueIndex < 4 && (
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => store.nextClue()}
              >
                Next Clue (-{pointsForClue[currentClueIndex] - pointsForClue[currentClueIndex + 1]} pts)
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={revealAnswer}
            >
              Give up
            </Button>
          </div>
        </div>
      )}

      {(gamePhase === 'correct' || gamePhase === 'revealed') && (
        <Button onClick={nextRound} size="lg" className="w-full">
          {round < totalRounds ? 'Next Round →' : 'See Results'}
        </Button>
      )}
    </div>
  );
}
