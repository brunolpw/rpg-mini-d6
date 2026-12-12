import type { ReactNode } from 'react';
import { InfoHint } from './InfoHint';
import { cn } from './cn';

type StatTone = 'rose' | 'sky' | 'emerald' | 'violet' | 'amber' | 'slate';

const TONE_TEXT: Record<StatTone, string> = {
  rose: 'text-rose-400',
  sky: 'text-sky-400',
  emerald: 'text-emerald-400',
  violet: 'text-violet-400',
  amber: 'text-amber-300',
  slate: 'text-slate-300',
};

interface StatBadgeProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  hint?: string;
  detail?: ReactNode;
  tone?: StatTone;
  className?: string;
}

export function StatBadge({
  label,
  value,
  icon,
  hint,
  detail,
  tone = 'slate',
  className,
}: StatBadgeProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center',
        className
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center gap-1 text-xs',
          TONE_TEXT[tone]
        )}
      >
        {icon}
        <span>{label}</span>
        {hint && <InfoHint term={hint} />}
      </div>
      <div className="mt-1 text-lg font-extrabold text-slate-100">{value}</div>
      {detail && (
        <div className="mt-1 text-[10px] text-slate-400">{detail}</div>
      )}
    </div>
  );
}
