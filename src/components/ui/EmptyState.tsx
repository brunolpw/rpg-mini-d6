import type { ReactNode } from 'react';
import { cn } from './cn';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-dashed border-slate-800 px-4 py-6 text-center',
        className
      )}
    >
      {icon && <div className="mb-2 flex justify-center text-slate-600">{icon}</div>}
      <p className="text-xs font-semibold text-slate-300">{title}</p>
      {description && (
        <p className="mt-1 text-[11px] text-slate-400">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
