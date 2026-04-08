'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function BackButton() {
  return (
    <motion.div whileTap={{ scale: 0.95 }} className="inline-block">
      <Link
        href="/"
        className="flex items-center gap-2 text-nourish-subtext hover:text-nourish-dark transition-colors text-sm font-medium"
      >
        <span className="text-lg">←</span>
        <span>The Shelf</span>
      </Link>
    </motion.div>
  );
}
