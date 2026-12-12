import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, HelpCircle, X } from 'lucide-react';
import { getGlossary } from '../../data/glossary';
import { openManual } from '../../utils/manual';
import { cn } from './cn';

interface InfoHintProps {
  /** Id da entrada em `src/data/glossary.ts`. */
  term: string;
  className?: string;
  /** Rótulo acessível do gatilho; por padrão usa o título do verbete. */
  label?: string;
}

export function InfoHint({ term, className, label }: InfoHintProps) {
  const entry = getGlossary(term);
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'left' | 'right'>('left');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (document.getElementById(panelId)?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open, panelId]);

  if (!entry) return null;

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  return (
    <span className={cn('relative inline-flex', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label ?? `O que é ${entry.title}?`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          if (!open && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setAlign(rect.left > window.innerWidth / 2 ? 'right' : 'left');
          }
          setOpen((value) => !value);
        }}
        className="no-print inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-600 text-slate-400 transition-colors hover:border-indigo-400 hover:text-indigo-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 sm:hidden"
            aria-hidden="true"
            onClick={() => close(false)}
          />
          <div
            id={panelId}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            className={cn(
              'fixed inset-x-0 bottom-0 z-50 max-h-[70vh] overflow-y-auto rounded-t-2xl border border-slate-700 bg-slate-900 p-4 text-left shadow-2xl sm:absolute sm:inset-x-auto sm:top-full sm:bottom-auto sm:mt-2 sm:w-80 sm:rounded-xl',
              align === 'right' ? 'sm:right-0' : 'sm:left-0'
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <h4 id={titleId} className="text-sm font-bold text-slate-100">
                {entry.title}
              </h4>
              <button
                ref={closeRef}
                type="button"
                onClick={() => close()}
                aria-label="Fechar ajuda"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {entry.short}
            </p>
            {entry.details && (
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {entry.details}
              </p>
            )}

            {entry.manualAnchor && (
              <button
                type="button"
                onClick={() => {
                  const anchor = entry.manualAnchor;
                  close(false);
                  if (anchor) openManual(anchor);
                }}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Ver no manual
              </button>
            )}
          </div>
        </>
      )}
    </span>
  );
}
