import type { ReactNode } from 'react';
import { InfoHint } from './InfoHint';
import { cn } from './cn';

interface FieldProps {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, htmlFor, children, className }: FieldProps) {
  return (
    <div className={cn(className)}>
      <div className="flex items-center gap-1">
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          {label}
        </label>
        {hint && <InfoHint term={hint} />}
      </div>
      {children}
    </div>
  );
}
