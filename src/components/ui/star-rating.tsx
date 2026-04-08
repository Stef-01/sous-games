'use client';

import { motion } from 'framer-motion';

interface StarRatingProps {
  stars: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function StarRating({ stars, maxStars = 3, size = 'md' }: StarRatingProps) {
  const sizes = { sm: 'text-xl', md: 'text-3xl', lg: 'text-4xl' };

  return (
    <div className={`flex gap-1 ${sizes[size]}`}>
      {Array.from({ length: maxStars }, (_, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: i * 0.15,
            type: 'spring',
            stiffness: 300,
            damping: 15,
          }}
          style={{ filter: i < stars ? 'none' : 'grayscale(1) opacity(0.3)' }}
        >
          ⭐
        </motion.span>
      ))}
    </div>
  );
}
