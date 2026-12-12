import { InfoHint } from './InfoHint';
import { cn } from './cn';

type ResourceTone = 'rose' | 'sky' | 'emerald' | 'violet' | 'amber';

const TONE: Record<ResourceTone, { bar: string; text: string }> = {
  rose: { bar: 'bg-rose-500', text: 'text-rose-300' },
  sky: { bar: 'bg-sky-500', text: 'text-sky-300' },
  emerald: { bar: 'bg-emerald-500', text: 'text-emerald-300' },
  violet: { bar: 'bg-violet-500', text: 'text-violet-300' },
  amber: { bar: 'bg-amber-500', text: 'text-amber-300' },
};

interface ResourceBarProps {
  label: string;
  current: number;
  max: number;
  tone?: ResourceTone;
  hint?: string;
  className?: string;
}

export function ResourceBar({
  label,
  current,
  max,
  tone = 'rose',
  hint,
  className,
}: ResourceBarProps) {
  const percent = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;
  const colors = TONE[tone];

  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex items-center justify-between gap-1 text-[11px]">
        <span className={cn('flex items-center gap-1 font-semibold', colors.text)}>
          {label}
          {hint && <InfoHint term={hint} />}
        </span>
        <span className="font-bold text-slate-100">
          {current}/{max}
        </span>
      </div>
      <div
        className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={current}
      >
        <div
          className={cn('h-full rounded-full transition-all', colors.bar)}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
