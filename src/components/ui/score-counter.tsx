'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ScoreCounterProps {
  value: number;
  className?: string;
  prefix?: string;
}

export default function ScoreCounter({ value, className = '', prefix = '' }: ScoreCounterProps) {
  const spring = useSpring(value, { stiffness: 100, damping: 20 });
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString());
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    spring.set(value);
    // Defer state update to next tick to satisfy react-hooks/set-state-in-effect
    const t = setTimeout(() => setAnimKey((k) => k + 1), 0);
    return () => clearTimeout(t);
  }, [value, spring]);

  return (
    <motion.span
      key={animKey}
      className={className}
      initial={{ scale: 1.2 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring' as const, stiffness: 300, damping: 20 }}
    >
      {prefix}
      <motion.span>{display}</motion.span>
    </motion.span>
  );
}
