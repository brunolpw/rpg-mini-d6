import { Dices, RotateCcw } from 'lucide-react';
import type { RollFeedEntry } from './useDiceRoller';

const TAG_STYLES: Record<string, string> = {
  chaotic_crit: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  crit: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  chaotic_fail: 'border-rose-500/50 bg-rose-600/15 text-rose-200',
  fail: 'border-red-500/50 bg-red-500/15 text-red-200',
  feat: 'border-sky-500/50 bg-sky-500/15 text-sky-200',
};

function timeOf(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface RollFeedProps {
  entries: RollFeedEntry[];
  limit?: number;
  onReplay?: (entry: RollFeedEntry) => void;
  emptyText?: string;
}

export function RollFeed({
  entries,
  limit = 5,
  onReplay,
  emptyText = 'Nenhuma rolagem ainda.',
}: RollFeedProps) {
  const visible = entries.slice(0, limit);

  if (visible.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-800 px-3 py-4 text-center text-[11px] text-slate-400">
        {emptyText}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {visible.map((entry) => {
        const droppedIndex =
          entry.dropped !== undefined
            ? entry.dice.indexOf(entry.dropped)
            : -1;

        return (
          <li
            key={entry.id}
            className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="flex min-w-0 items-center gap-1.5">
                <Dices className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <span className="truncate font-semibold text-slate-200">
                  {entry.label}
                </span>
                {entry.subtitle && (
                  <span className="truncate text-slate-400">
                    · {entry.subtitle}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-mono">
                {timeOf(entry.createdAt)}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {entry.dice.map((die, index) => (
                <span
                  key={`${entry.id}-${index}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-md border text-xs font-bold ${
                    index === droppedIndex
                      ? 'border-slate-800 bg-slate-950 text-slate-600 line-through'
                      : 'border-slate-700 bg-slate-950 text-slate-100'
                  }`}
                >
                  {die}
                </span>
              ))}

              {entry.detail ? (
                <span className="ml-1 text-xs font-semibold text-slate-200">
                  {entry.detail}
                </span>
              ) : (
                <span className="ml-1 text-sm font-bold text-slate-100">
                  +{entry.total}
                </span>
              )}

              {entry.tag && (
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                    TAG_STYLES[entry.tagKind ?? ''] ??
                    'border-slate-700 text-slate-300'
                  }`}
                >
                  {entry.tag}
                </span>
              )}

              {onReplay && (
                <button
                  type="button"
                  onClick={() => onReplay(entry)}
                  aria-label={`Rever rolagem ${entry.label}`}
                  className="ml-auto rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-indigo-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
