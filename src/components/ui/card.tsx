import { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg';
}

export default function Card({ children, padding = 'md', className = '', ...props }: CardProps) {
  const paddings = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-nourish-border ${paddings[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
