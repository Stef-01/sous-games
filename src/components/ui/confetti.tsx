'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const COLORS = ['#2D6A4F', '#52B788', '#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];

interface Particle {
  id: number;
  x: number;
  endX: number;
  color: string;
  size: number;
  startRotation: number;
  endRotation: number;
  duration: number;
  isCircle: boolean;
}

interface ConfettiProps {
  active: boolean;
  onDone?: () => void;
}

function makeParticles(): Particle[] {
  return Array.from({ length: 20 }, (_, i) => {
    const x = 10 + Math.random() * 80;
    const rotation = Math.random() * 360;
    const dir = Math.random() > 0.5 ? 1 : -1;
    return {
      id: i,
      x,
      endX: x + (Math.random() - 0.5) * 20,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: 8 + Math.random() * 8,
      startRotation: rotation,
      endRotation: rotation + 360 * dir,
      duration: 1.5 + Math.random() * 0.5,
      isCircle: Math.random() > 0.5,
    };
  });
}

export default function Confetti({ active, onDone }: ConfettiProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active) return;
    // Use setTimeout to defer setState, satisfying react-hooks/set-state-in-effect
    const t0 = setTimeout(() => setParticles(makeParticles()), 0);
    const t1 = setTimeout(() => {
      setParticles([]);
      onDone?.();
    }, 2000);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
    };
  }, [active, onDone]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: `${p.x}vw`, y: '-5vh', rotate: p.startRotation, opacity: 1 }}
            animate={{
              y: '110vh',
              rotate: p.endRotation,
              opacity: [1, 1, 0],
              x: `${p.endX}vw`,
            }}
            transition={{ duration: p.duration, ease: 'easeIn' }}
            style={{
              position: 'fixed',
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: p.isCircle ? '50%' : '2px',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
