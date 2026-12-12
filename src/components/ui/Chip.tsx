import type { ReactNode } from 'react';
import { cn } from './cn';

type ChipTone = 'slate' | 'indigo' | 'amber' | 'rose' | 'emerald' | 'sky';

const TONE: Record<ChipTone, string> = {
  slate: 'border-slate-600/60 bg-slate-800/60 text-slate-300',
  indigo: 'border-indigo-500/50 bg-indigo-950/50 text-indigo-300',
  amber: 'border-amber-500/50 bg-amber-950/40 text-amber-300',
  rose: 'border-rose-500/50 bg-rose-950/40 text-rose-300',
  emerald: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
  sky: 'border-sky-500/50 bg-sky-950/40 text-sky-300',
};

interface ChipProps {
  children: ReactNode;
  tone?: ChipTone;
  className?: string;
  title?: string;
}

export function Chip({ children, tone = 'slate', className, title }: ChipProps) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
        TONE[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
