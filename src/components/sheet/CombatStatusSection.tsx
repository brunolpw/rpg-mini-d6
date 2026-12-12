import { Dices, Heart, Shield, Sparkles } from 'lucide-react';

import { useSheet } from './context';

export function CombatStatusSection() {
  const { active, updateActive, selectedClass, totalCorpo, totalEspirito, defFisica, defMagica, cappedExternalDefense, cappedExternalMagicDefense, externalDefense, externalMagicDefense, totalMente, totalIniciativa, handleRollPvPp, handleRollAttribute, handleDeathSave, blankPrint } = useSheet();

  return (
    <>
          {/* Combate, PV e PP */}
          <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Status de Combate
              </h3>
              <button
                type="button"
                onClick={handleRollPvPp}
                className="no-print flex items-center gap-1 rounded-md border border-sky-700/60 bg-sky-950/60 px-2 py-0.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-900/60"
                title={`Recalcula e rola PV (${selectedClass.pvFormula}) e PP (${selectedClass.ppFormula}) com base no seu Corpo (${totalCorpo}) e Espírito (${totalEspirito})`}
              >
                <Dices className="h-3 w-3" /> Rolar PV/PP ({selectedClass.name})
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-rose-400">
                  <Heart className="h-3.5 w-3.5" /> PV
                </div>
                <div className="mt-1 flex items-center justify-center gap-1">
                  <input
                    type="number"
                    value={blankPrint ? '' : active.pvCurrent}
                    onChange={(e) =>
                      updateActive({ pvCurrent: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                  <span className="text-slate-500">/</span>
                  <input
                    type="number"
                    value={active.pvMax}
                    onChange={(e) =>
                      updateActive({ pvMax: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                </div>
                <div className="mt-1 text-[10px] text-slate-400" title="Fórmula oficial da classe">
                  {selectedClass.pvFormula}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-sky-400">
                  <Sparkles className="h-3.5 w-3.5" /> PP
                </div>
                <div className="mt-1 flex items-center justify-center gap-1">
                  <input
                    type="number"
                    value={blankPrint ? '' : active.ppCurrent}
                    onChange={(e) =>
                      updateActive({ ppCurrent: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                  <span className="text-slate-500">/</span>
                  <input
                    type="number"
                    value={active.ppMax}
                    onChange={(e) =>
                      updateActive({ ppMax: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                </div>
                <div className="mt-1 text-[10px] text-slate-400" title="Fórmula oficial da classe">
                  {selectedClass.ppFormula}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-emerald-400">
                  <Shield className="h-3.5 w-3.5" /> Def. Física
                </div>
                <div className="mt-1 text-lg font-extrabold text-slate-100">
                  {defFisica}
                </div>
                <div className="mt-1 text-[10px] text-slate-400">
                  10 + Corpo ({totalCorpo}) + externo (
                  {cappedExternalDefense}/5)
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-violet-400">
                  <Shield className="h-3.5 w-3.5" /> Def. Mágica
                </div>
                <div className="mt-1 text-lg font-extrabold text-slate-100">
                  {defMagica}
                </div>
                <div className="mt-1 text-[10px] text-slate-400">
                  10 + Espírito ({totalEspirito}) + externo (
                  {cappedExternalMagicDefense}/5)
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
              <div>
                <span className="text-slate-400">Escudo (+Def)</span>
                <input
                  type="number"
                  min={0}
                  value={active.shieldBonus}
                  onChange={(e) =>
                    updateActive({ shieldBonus: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="text-slate-400">Bônus Def. Física</span>
                <input
                  type="number"
                  min={0}
                  value={active.defenseBonus ?? 0}
                  onChange={(e) =>
                    updateActive({ defenseBonus: Number(e.target.value) })
                  }
                  title="Bônus externo de itens e poderes (limite +5)"
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="text-slate-400">Res. Física</span>
                <input
                  type="number"
                  min={0}
                  value={active.armorRes}
                  onChange={(e) =>
                    updateActive({ armorRes: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="text-slate-400">Res. Mágica</span>
                <input
                  type="number"
                  min={0}
                  value={active.magicRes ?? 0}
                  onChange={(e) =>
                    updateActive({ magicRes: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="text-slate-400">Bônus Def. Mágica</span>
                <input
                  type="number"
                  min={0}
                  value={active.magicDefenseBonus ?? 0}
                  onChange={(e) =>
                    updateActive({ magicDefenseBonus: Number(e.target.value) })
                  }
                  title="Bônus externo de itens e poderes (limite +5)"
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="text-slate-400">Desloc. (m)</span>
                <input
                  type="number"
                  min={0}
                  value={active.movement}
                  onChange={(e) =>
                    updateActive({ movement: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <div className="flex items-center justify-center gap-1">
                  <span className="text-slate-400">Iniciativa</span>
                  <button
                    type="button"
                    onClick={() => handleRollAttribute('Iniciativa', totalIniciativa)}
                    className="no-print rounded p-0.5 text-amber-400 hover:bg-slate-800"
                    title={`Rolar Iniciativa: 3d6 + Mente (${totalMente}) + Bônus (${active.initiativeBonus ?? 0}) = 3d6 + ${totalIniciativa}`}
                  >
                    <Dices className="h-3 w-3" />
                  </button>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <div
                    className="flex-1 rounded border border-slate-700 bg-slate-950 py-1 text-center font-bold text-amber-300"
                    title={`Total: Mente (${totalMente}) + Bônus (${active.initiativeBonus ?? 0}) = ${totalIniciativa}`}
                  >
                    +{totalIniciativa}
                  </div>
                  <input
                    type="number"
                    value={active.initiativeBonus}
                    onChange={(e) =>
                      updateActive({ initiativeBonus: Number(e.target.value) })
                    }
                    placeholder="Bônus"
                    title="Bônus adicional de iniciativa (itens, talentos)"
                    className="print-input w-10 rounded border border-slate-700 bg-slate-950 py-1 text-center text-xs text-slate-300"
                  />
                </div>
              </div>
            </div>

            {(externalDefense > 5 || externalMagicDefense > 5) && (
              <p className="mt-2 text-[10px] font-semibold text-amber-400">
                Limite de +5 aplicado aos bônus externos de defesa.
              </p>
            )}

            {active.pvCurrent <= 0 && (
              <div className="no-print mt-3 rounded-lg border border-rose-700/60 bg-rose-950/40 p-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-rose-300">
                    Teste de Morte (Melhor de 5):
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-400">
                      Sucessos: <strong>{active.deathSuccesses ?? 0}/3</strong>
                    </span>
                    <span className="text-rose-400">
                      Falhas: <strong>{active.deathFailures ?? 0}/3</strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleDeathSave}
                      className="flex items-center gap-1 rounded bg-rose-600 px-2 py-1 font-semibold text-white hover:bg-rose-500"
                    >
                      <Dices className="h-3.5 w-3.5" /> Rolar (3d6+Corpo)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
    </>
  );
}
