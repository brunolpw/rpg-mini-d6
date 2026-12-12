import type { ReactNode } from 'react';
import { InfoHint } from './InfoHint';
import { cn } from './cn';

interface SectionHeaderProps {
  title: string;
  /** Ícone exibido antes do título. */
  icon?: ReactNode;
  /** Id do verbete do glossário exibido no "(?)". */
  hint?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function SectionHeader({
  title,
  icon,
  hint,
  subtitle,
  actions,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'mb-3 flex flex-wrap items-center justify-between gap-2',
        className
      )}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          {icon}
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {title}
          </h2>
          {hint && <InfoHint term={hint} />}
        </div>
        {subtitle && (
          <span className="block text-xs text-slate-400">{subtitle}</span>
        )}
      </div>
      {actions}
    </div>
  );
}
