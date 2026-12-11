import { useState } from 'react';
import { ChevronDown, Heart, Shield, Sparkles, Swords, X } from 'lucide-react';
import { CLASSES, RACES } from '../../data/gameData';
import type { RosterEntry, RoomState } from '../../api/rooms';

interface PartyPanelProps {
  roster: Record<string, RosterEntry>;
  combat: RoomState['combat'];
  accountId: string;
  isGm: boolean;
  onDamage: (
    characterId: string,
    payload: {
      pvDelta?: number;
      ppDelta?: number;
      addCondition?: string;
      removeCondition?: string;
    }
  ) => void;
  onOpenSheet: (characterId: string) => void;
}

function labelRace(id: string): string {
  return RACES.find((race) => race.id === id)?.name ?? id;
}

function labelClass(id: string): string {
  return CLASSES.find((cls) => cls.id === id)?.name ?? id;
}

function Bar({
  current,
  max,
  color,
}: {
  current: number;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function PartyPanel({
  roster,
  combat,
  accountId,
  isGm,
  onDamage,
  onOpenSheet,
}: PartyPanelProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [condition, setCondition] = useState<Record<string, string>>({});
  const [amount, setAmount] = useState<Record<string, string>>({});

  const entries = Object.entries(roster);
  const currentId =
    combat.active && combat.order.length > 0
      ? combat.order[combat.turnIndex]
      : null;

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 px-4 py-8 text-center text-sm text-slate-500">
        Nenhum personagem publicado ainda. Escolha uma ficha e clique em
        “Publicar na mesa”.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {entries.map(([id, entry]) => {
        const canEdit = isGm || entry.accountId === accountId;
        const isCurrent = currentId === id;
        const open = expanded === id;
        const quantity = Math.max(
          1,
          Math.min(999, Number(amount[id] ?? 1) || 1)
        );

        return (
          <div
            key={id}
            className={`rounded-xl border bg-slate-900/70 p-3 transition-colors ${
              isCurrent
                ? 'border-amber-500/70 shadow-[0_0_0_1px_rgba(245,158,11,0.35)]'
                : 'border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-100">
                  {entry.name}
                  {isCurrent && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                      turno
                    </span>
                  )}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                  Nv {entry.summary.level} · {labelRace(entry.summary.raceId)} ·{' '}
                  {labelClass(entry.summary.classId)}
                </p>
              </div>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : id)}
                  className="shrink-0 rounded p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200"
                  aria-label="Ajustar personagem"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2">
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Heart className="h-3 w-3 text-rose-400" /> PV
                  </span>
                  <span className="font-mono text-slate-200">
                    {entry.summary.pv}/{entry.summary.pvMax}
                  </span>
                </div>
                <Bar
                  current={entry.summary.pv}
                  max={entry.summary.pvMax}
                  color="bg-rose-500"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-indigo-400" /> PP
                  </span>
                  <span className="font-mono text-slate-200">
                    {entry.summary.pp}/{entry.summary.ppMax}
                  </span>
                </div>
                <Bar
                  current={entry.summary.pp}
                  max={entry.summary.ppMax}
                  color="bg-indigo-500"
                />
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Shield className="h-3 w-3" /> Def {entry.summary.defense}
              </span>
              <span>Def Mág {entry.summary.magicDefense}</span>
              <span className="flex items-center gap-1">
                <Swords className="h-3 w-3" />
                Inic {entry.summary.initiativeBonus >= 0 ? '+' : ''}
                {entry.summary.initiativeBonus}
              </span>
            </div>

            {entry.shareMode === 'full' && (
              <button
                type="button"
                onClick={() => onOpenSheet(id)}
                className="mt-1.5 text-[11px] font-semibold text-sky-300 hover:text-sky-200"
              >
                Ver ficha completa
              </button>
            )}

            {entry.conditions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {entry.conditions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={!canEdit}
                    onClick={() =>
                      onDamage(id, { removeCondition: item })
                    }
                    className={`inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-200 ${
                      canEdit ? 'hover:bg-amber-500/20' : 'cursor-default'
                    }`}
                    title={canEdit ? 'Remover condição' : undefined}
                  >
                    {item}
                    {canEdit && <X className="h-2.5 w-2.5" />}
                  </button>
                ))}
              </div>
            )}

            {open && canEdit && (
              <div className="mt-3 space-y-2 border-t border-slate-800 pt-2">
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={amount[id] ?? '1'}
                    onChange={(event) =>
                      setAmount((previous) => ({
                        ...previous,
                        [id]: event.target.value,
                      }))
                    }
                    aria-label="Quantidade de PV"
                    className="w-14 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-center text-xs text-slate-100 outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => onDamage(id, { pvDelta: -quantity })}
                    className="flex-1 rounded-md border border-rose-500/40 bg-rose-950/40 px-2 py-1 text-xs font-semibold text-rose-200 hover:bg-rose-900/40"
                  >
                    Dano
                  </button>
                  <button
                    type="button"
                    onClick={() => onDamage(id, { pvDelta: quantity })}
                    className="flex-1 rounded-md border border-emerald-500/40 bg-emerald-950/40 px-2 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/40"
                  >
                    Cura
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDamage(id, { ppDelta: -1 })}
                    className="rounded-md border border-indigo-500/40 bg-indigo-950/40 px-2 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-900/40"
                  >
                    −1 PP
                  </button>
                  <button
                    type="button"
                    onClick={() => onDamage(id, { ppDelta: 1 })}
                    className="rounded-md border border-sky-500/40 bg-sky-950/40 px-2 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-900/40"
                  >
                    +1 PP
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={condition[id] ?? ''}
                    onChange={(event) =>
                      setCondition((previous) => ({
                        ...previous,
                        [id]: event.target.value,
                      }))
                    }
                    maxLength={60}
                    placeholder="Condição (ex.: caído)"
                    className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950/60 px-2 py-1 text-xs text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const value = (condition[id] ?? '').trim();
                      if (!value) return;
                      onDamage(id, { addCondition: value });
                      setCondition((previous) => ({ ...previous, [id]: '' }));
                    }}
                    className="rounded-md bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
