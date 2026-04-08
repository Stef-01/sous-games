'use client';

import { motion } from 'framer-motion';
import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'primary', size = 'md', className = '', ...props }, ref) => {
    const base =
      'font-semibold rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-nourish-green disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary: 'bg-nourish-green text-white hover:bg-nourish-dark active:bg-nourish-dark',
      secondary: 'bg-nourish-border text-nourish-dark hover:bg-gray-200 active:bg-gray-300',
      ghost: 'bg-transparent text-nourish-green hover:bg-nourish-green/10',
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.95 }}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
