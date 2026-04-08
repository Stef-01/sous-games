'use client';

import { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlateItUpStore } from '@/store/plate-it-up-store';
import { useScoresStore } from '@/store/scores-store';
import BackButton from '@/components/ui/back-button';
import Button from '@/components/ui/button';
import StarRating from '@/components/ui/star-rating';

export default function PlateItUpPage() {
  const store = usePlateItUpStore();
  const updateBestScore = useScoresStore((s) => s.updateBestScore);
  const plateRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{ componentId: string; emoji: string } | null>(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });

  const {
    challenges, currentChallengeIndex, placedItems, gamePhase,
    score, totalScore, stars, round, totalRounds,
    placeItem, removeItem, submitPlating, nextChallenge, initGame,
  } = store;

  const challenge = challenges[currentChallengeIndex];

  const handleDragStart = useCallback((componentId: string, emoji: string, e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    setDragging({ componentId, emoji });
    const pos = 'touches' in e ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
    setDragPos(pos);
  }, []);

  const handleDragMove = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    if (!dragging) return;
    const pos = 'touches' in e ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
    setDragPos(pos);
  }, [dragging]);

  const handleDragEnd = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    if (!dragging || !plateRef.current) {
      setDragging(null);
      return;
    }

    const endPos = 'changedTouches' in e
      ? { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
      : { x: (e as React.MouseEvent).clientX, y: (e as React.MouseEvent).clientY };

    const rect = plateRef.current.getBoundingClientRect();
    const relX = ((endPos.x - rect.left) / rect.width) * 100;
    const relY = ((endPos.y - rect.top) / rect.height) * 100;

    // Check if dropped on plate (circular)
    const cx = relX - 50, cy = relY - 50;
    if (Math.sqrt(cx * cx + cy * cy) <= 52) {
      placeItem(dragging.componentId, dragging.emoji, relX, relY);
    }
    setDragging(null);
  }, [dragging, placeItem]);

  if (gamePhase === 'gameover') {
    const finalStars = totalScore >= 4000 ? 3 : totalScore >= 2500 ? 2 : 1;
    updateBestScore('plateItUp', totalScore);
    return (
      <div className="flex flex-col gap-6">
        <BackButton />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 py-8 text-center"
        >
          <div className="text-5xl">👨‍🍳</div>
          <h2 className="text-2xl font-bold text-nourish-dark">Masterful!</h2>
          <StarRating stars={finalStars} size="lg" />
          <div className="bg-white rounded-2xl p-5 border border-nourish-border w-full">
            <p className="text-nourish-subtext text-sm mb-1">Total Score</p>
            <p className="text-4xl font-bold text-nourish-green">{totalScore.toLocaleString()}</p>
          </div>
          <Button onClick={initGame} size="lg" className="w-full">Play Again</Button>
        </motion.div>
      </div>
    );
  }

  if (gamePhase === 'scored' && challenge) {
    return (
      <div className="flex flex-col gap-4">
        <BackButton />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-5"
        >
          <div className="text-center">
            <h2 className="text-xl font-bold text-nourish-dark">{challenge.name}</h2>
            <p className="text-nourish-subtext text-sm mt-1">Chef&apos;s verdict</p>
          </div>

          <StarRating stars={stars} size="lg" />

          {/* Your plating */}
          <div>
            <p className="text-xs font-semibold text-nourish-subtext mb-2">Your Plating</p>
            <PlateDisplay placedItems={placedItems} interactive={false} />
          </div>

          {/* Chef tip */}
          <div className="bg-nourish-green/10 rounded-xl p-4">
            <p className="text-xs font-semibold text-nourish-green mb-1">👨‍🍳 Chef&apos;s Tip</p>
            <p className="text-sm text-nourish-dark">{challenge.chefTip}</p>
            <p className="text-xs text-nourish-subtext mt-1">Ideal: {challenge.idealLayout}</p>
          </div>

          <div className="flex justify-between items-center bg-white rounded-xl p-4 border border-nourish-border">
            <span className="text-nourish-subtext text-sm">Round Score</span>
            <span className="font-bold text-xl text-nourish-green">{score.toLocaleString()}</span>
          </div>

          <Button onClick={nextChallenge} size="lg" className="w-full">
            {round < totalRounds ? 'Next Dish →' : 'See Final Score'}
          </Button>
        </motion.div>
      </div>
    );
  }

  if (!challenge) return null;

  const placedComponentIds = new Set(placedItems.map((p) => p.componentId));

  return (
    <div
      className="flex flex-col gap-4"
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onTouchMove={handleDragMove}
      onTouchEnd={handleDragEnd}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <BackButton />
        <span className="text-xs text-nourish-subtext font-medium">
          {round}/{totalRounds} · {totalScore.toLocaleString()} pts
        </span>
      </div>

      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-nourish-dark">{challenge.name}</h2>
        <p className="text-sm text-nourish-subtext">{challenge.description}</p>
      </div>

      {/* Plate area */}
      <PlateDisplay
        placedItems={placedItems}
        interactive={true}
        plateRef={plateRef}
        onRemove={removeItem}
      />

      {/* Ingredient tray */}
      <div>
        <p className="text-xs text-nourish-subtext font-medium mb-2">
          Drag onto the plate · {placedItems.length}/{challenge.components.length} placed
        </p>
        <div className="flex flex-wrap gap-2">
          {challenge.components.map((comp) => {
            const isPlaced = placedComponentIds.has(comp.id);
            return (
              <motion.div
                key={comp.id}
                onMouseDown={(e) => !isPlaced && handleDragStart(comp.id, comp.emoji, e)}
                onTouchStart={(e) => !isPlaced && handleDragStart(comp.id, comp.emoji, e)}
                whileTap={{ scale: isPlaced ? 1 : 0.9 }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 cursor-grab active:cursor-grabbing text-center ${
                  isPlaced
                    ? 'border-nourish-border bg-nourish-border/30 opacity-40'
                    : 'border-nourish-border bg-white hover:border-nourish-green'
                }`}
                style={{ minWidth: '60px' }}
              >
                <span className="text-2xl">{comp.emoji}</span>
                <span className="text-xs text-nourish-subtext leading-tight">{comp.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Submit */}
      <Button
        onClick={submitPlating}
        size="lg"
        className="w-full"
        disabled={placedItems.length === 0}
      >
        Submit Plating
      </Button>

      {/* Drag ghost */}
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ scale: 1.2, opacity: 0.8 }}
            animate={{ scale: 1.1, opacity: 0.9 }}
            exit={{ scale: 0, opacity: 0 }}
            style={{
              position: 'fixed',
              left: dragPos.x - 24,
              top: dragPos.y - 24,
              pointerEvents: 'none',
              zIndex: 999,
            }}
            className="text-4xl"
          >
            {dragging.emoji}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PlateDisplay({
  placedItems,
  interactive,
  plateRef,
  onRemove,
}: {
  placedItems: { id: string; componentId: string; emoji: string; x: number; y: number }[];
  interactive: boolean;
  plateRef?: React.RefObject<HTMLDivElement | null>;
  onRemove?: (id: string) => void;
}) {
  return (
    <div
      ref={plateRef}
      className="relative mx-auto"
      style={{ width: '240px', height: '240px' }}
    >
      {/* Plate shadow */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at 40% 35%, #fff 60%, #e8e0d8 100%)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 2px 8px rgba(0,0,0,0.04)',
          border: '3px solid #e8e0d8',
        }}
      />
      {/* Plate rim */}
      <div
        className="absolute rounded-full"
        style={{
          inset: '6px',
          border: '1px solid rgba(0,0,0,0.06)',
          borderRadius: '50%',
        }}
      />
      {/* Placed items */}
      {placedItems.map((item) => (
        <motion.div
          key={item.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          style={{
            position: 'absolute',
            left: `${item.x}%`,
            top: `${item.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
          className="text-2xl cursor-pointer hover:scale-110 transition-transform z-10"
          onClick={() => interactive && onRemove?.(item.id)}
          title={interactive ? 'Tap to remove' : undefined}
        >
          {item.emoji}
        </motion.div>
      ))}
    </div>
  );
}
