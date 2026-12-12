import { RotateCcw, X } from 'lucide-react';
import { CONDITION_OPTIONS, DAMAGE_STATUS_OPTIONS } from './model';

import { useSheet } from './context';

export function ConditionsSection() {
  const { active, updateActive, conditions, newCondition, setNewCondition, addCondition, updateCondition, removeCondition, advanceRound, concentrationDraft, setConcentrationDraft, handleConcentrationTest, blankPrint } = useSheet();

  return (
    <>
          <div
            id="conditions-panel"
            className="print-card md:col-span-2 rounded-lg border border-slate-800 bg-slate-950/60 p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Condições e Concentração
              </h3>
              <button
                type="button"
                onClick={advanceRound}
                className="no-print flex items-center gap-1 rounded-md border border-amber-700/60 bg-amber-950/40 px-2 py-0.5 text-[11px] font-semibold text-amber-300 hover:bg-amber-900/50"
                title="Decrementa os turnos das condições e inicia a próxima rodada"
              >
                <RotateCcw className="h-3 w-3" /> Avançar rodada (Rodada {active.round ?? 1})
              </button>
            </div>
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Condições ativas
                </span>
                <div className="no-print flex items-center gap-1.5">
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-100"
                  >
                    <option value="">Adicionar condição...</option>
                    <optgroup label="Condições">
                      {CONDITION_OPTIONS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Dano contínuo">
                      {DAMAGE_STATUS_OPTIONS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <button
                    type="button"
                    onClick={() => addCondition(newCondition)}
                    className="rounded bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Adicionar
                  </button>
                </div>
              </div>

              {blankPrint ? (
                <div className="mt-2 space-y-1.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="print-blank-line" />
                  ))}
                </div>
              ) : conditions.length === 0 ? (
                <p className="mt-2 text-[11px] text-slate-500">
                  Nenhuma condição ativa.
                </p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {conditions.map((c) => (
                    <div
                      key={c.id}
                      className={`flex flex-wrap items-center gap-2 rounded border px-2 py-1 text-xs ${
                        c.suppressed
                          ? 'border-slate-700 bg-slate-950/40 opacity-70'
                          : 'border-slate-700 bg-slate-950/60'
                      }`}
                    >
                      <span
                        className={`min-w-20 font-semibold ${
                          c.suppressed
                            ? 'text-slate-500 line-through'
                            : 'text-slate-100'
                        }`}
                      >
                        {c.name}
                      </span>
                      <input
                        type="text"
                        value={c.duration}
                        onChange={(e) =>
                          updateCondition(c.id, { duration: e.target.value })
                        }
                        placeholder="Duração"
                        className="print-input w-24 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[11px] text-slate-200"
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-semibold text-slate-500">
                          Turnos
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={c.remaining ?? ''}
                          onChange={(e) => {
                            const value = e.target.value.trim();
                            updateCondition(c.id, {
                              remaining:
                                value === ''
                                  ? undefined
                                  : Math.max(0, Number(value)),
                            });
                          }}
                          placeholder="—"
                          className="print-input w-14 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-center text-[11px] font-semibold text-slate-200"
                          title="Turnos restantes; o botão Avançar rodada reduz e remove ao chegar a 0"
                        />
                      </div>
                      <label className="flex items-center gap-1 text-[10px] font-semibold text-amber-300">
                        <input
                          type="checkbox"
                          checked={c.suppressed}
                          onChange={(e) =>
                            updateCondition(c.id, {
                              suppressed: e.target.checked,
                            })
                          }
                          className="rounded border-slate-700 text-amber-500 focus:ring-0"
                        />
                        Suprimida
                      </label>
                      <button
                        type="button"
                        onClick={() => removeCondition(c.id)}
                        className="no-print rounded p-0.5 text-slate-500 hover:bg-rose-950/60 hover:text-rose-400"
                        title="Remover condição"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                Suprimir não remove: a condição continua contando para a
                duração e volta a valer quando a supressão terminar.
              </p>
            </div>

            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Concentração
                </span>
                <span className="no-print text-[10px] text-slate-500">
                  Teste automático ao aplicar dano
                </span>
              </div>

              {blankPrint ? (
                <div className="mt-2 print-blank-line" />
              ) : active.concentration ? (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={active.concentration.name}
                    onChange={(e) =>
                      updateActive({
                        concentration: {
                          ...active.concentration,
                          name: e.target.value,
                        },
                      })
                    }
                    placeholder="Poder concentrado"
                    className="print-input min-w-0 flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleConcentrationTest(0)}
                    className="no-print rounded bg-sky-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sky-600"
                    title="Teste de concentração com meta 10"
                  >
                    Testar (meta 10)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateActive({ concentration: null })}
                    className="no-print rounded bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Encerrar
                  </button>
                </div>
              ) : (
                <div className="no-print mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={concentrationDraft}
                    onChange={(e) => setConcentrationDraft(e.target.value)}
                    placeholder="Nenhuma concentração ativa"
                    className="print-input min-w-0 flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const name = concentrationDraft.trim();
                      if (!name) return;
                      updateActive({ concentration: { name } });
                      setConcentrationDraft('');
                    }}
                    className="rounded bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Ativar
                  </button>
                </div>
              )}
              <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                Ao sofrer dano, teste Espírito contra 10 + metade do dano. Falha
                encerra o efeito.
              </p>
            </div>

          </div>
    </>
  );
}
