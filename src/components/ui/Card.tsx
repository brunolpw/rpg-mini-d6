import type { ReactNode } from 'react';
import { cn } from './cn';

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Adiciona o padding padrão de seção. */
  padded?: boolean;
}

export function Card({ children, className, padded = true }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-slate-800 bg-slate-950/60',
        padded && 'p-4',
        className
      )}
    >
      {children}
    </div>
  );
}
