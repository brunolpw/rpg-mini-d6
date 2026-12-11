import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { CLASSES, RACES } from '../../data/gameData';
import { ApiError } from '../../api/http';
import { getRoomArchive, type RoomArchive } from '../../api/rooms';
import { RollLog } from './RollLog';

interface RoomArchiveViewProps {
  code: string;
  onExit: () => void;
}

function labelRace(id?: string): string {
  return RACES.find((race) => race.id === id)?.name ?? id ?? '—';
}

function labelClass(id?: string): string {
  return CLASSES.find((cls) => cls.id === id)?.name ?? id ?? '—';
}

export function RoomArchiveView({ code, onExit }: RoomArchiveViewProps) {
  const [data, setData] = useState<RoomArchive | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getRoomArchive(code)
      .then((response) => {
        if (alive) setData(response);
      })
      .catch((loadError) => {
        if (alive) {
          setError(
            loadError instanceof ApiError
              ? loadError.message
              : 'Não foi possível carregar o histórico.'
          );
        }
      });
    return () => {
      alive = false;
    };
  }, [code]);

  const state = data?.snapshot?.state;
  const roster = state?.roster ?? {};
  const combat = state?.combat;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <button
        type="button"
        onClick={onExit}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar para as mesas
      </button>

      {error && (
        <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
          {error}
        </p>
      )}

      {!data && !error && (
        <p className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando histórico…
        </p>
      )}

      {data && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100">
                  {data.room.name}
                </h2>
                <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs tracking-[0.2em] text-slate-300">
                  {data.room.code}
                </span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  encerrada
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Encerrada em{' '}
                {new Date(data.room.closedAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })}{' '}
                · somente leitura
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              <h3 className="text-sm font-bold text-slate-100">Grupo</h3>
              {Object.keys(roster).length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-sm text-slate-500">
                  Nenhum personagem ficou registrado.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(roster).map(([id, entry]) => (
                    <div
                      key={id}
                      className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                    >
                      <p className="truncate text-sm font-bold text-slate-100">
                        {entry.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Nv {entry.summary.level} ·{' '}
                        {labelRace(entry.summary.raceId)} ·{' '}
                        {labelClass(entry.summary.classId)}
                      </p>
                      <p className="mt-2 font-mono text-xs text-slate-300">
                        PV {entry.summary.pv}/{entry.summary.pvMax} · PP{' '}
                        {entry.summary.pp}/{entry.summary.ppMax}
                      </p>
                      {entry.conditions.length > 0 && (
                        <p className="mt-1 text-[11px] text-amber-300">
                          {entry.conditions.join(' · ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <h3 className="pt-2 text-sm font-bold text-slate-100">
                Rolagens e conversa
              </h3>
              <RollLog events={data.events} roster={roster} />
            </div>

            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-100">
                Iniciativa
              </h3>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                {combat && combat.order.length > 0 ? (
                  <>
                    <p className="text-xs text-slate-400">
                      Rodada {combat.round}
                    </p>
                    <ol className="mt-2 space-y-1">
                      {combat.order
                        .filter((id) => roster[id])
                        .map((id, index) => (
                          <li
                            key={id}
                            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                              index === combat.turnIndex
                                ? 'bg-amber-500/15 text-amber-200'
                                : 'text-slate-300'
                            }`}
                          >
                            <span className="w-4 text-right font-mono text-[10px] text-slate-500">
                              {index + 1}
                            </span>
                            {roster[id].name}
                          </li>
                        ))}
                    </ol>
                  </>
                ) : (
                  <p className="text-xs text-slate-400">
                    Sem combate registrado.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
