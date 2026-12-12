import { ChevronLeft, ChevronRight, Play, Square } from 'lucide-react';
import type { RosterEntry, RoomState } from '../../api/rooms';

interface InitiativeTrackerProps {
  combat: RoomState['combat'];
  roster: Record<string, RosterEntry>;
  isGm: boolean;
  onAction: (action: 'start' | 'next' | 'prev' | 'end') => void;
}

export function InitiativeTracker({
  combat,
  roster,
  isGm,
  onAction,
}: InitiativeTrackerProps) {
  const order = combat.order.filter((id) => roster[id]);
  const rosterCount = Object.keys(roster).length;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-100">Iniciativa</h3>
        {combat.active && (
          <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
            Rodada {combat.round}
          </span>
        )}
      </div>

      {!combat.active || order.length === 0 ? (
        <div className="mt-3">
          <p className="text-xs text-slate-400">
            {rosterCount === 0
              ? 'Publique personagens para começar um combate.'
              : 'Nenhum combate em andamento.'}
          </p>
          {isGm && rosterCount > 0 && (
            <button
              type="button"
              onClick={() => onAction('start')}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-600"
            >
              <Play className="h-4 w-4" />
              Iniciar iniciativa
            </button>
          )}
        </div>
      ) : (
        <>
          <ol className="mt-3 space-y-1">
            {order.map((id, index) => {
              const entry = roster[id];
              const current = index === combat.turnIndex;
              return (
                <li
                  key={id}
                  className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs ${
                    current
                      ? 'bg-amber-500/15 text-amber-200'
                      : 'text-slate-300'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-4 shrink-0 text-right font-mono text-[10px] text-slate-500">
                      {index + 1}
                    </span>
                    <span className="truncate">{entry.name}</span>
                  </span>
                  {current && (
                    <span className="shrink-0 text-[10px] font-semibold uppercase">
                      agora
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          {isGm && (
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onAction('prev')}
                className="flex items-center justify-center gap-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Antes
              </button>
              <button
                type="button"
                onClick={() => onAction('next')}
                className="flex items-center justify-center gap-1 rounded-md bg-indigo-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Próximo
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onAction('end')}
                className="flex items-center justify-center gap-1 rounded-md border border-slate-700 px-2 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <Square className="h-3 w-3" />
                Fim
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
