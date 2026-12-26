import { Dices, Heart, Shield, Sparkles } from 'lucide-react';

import { InfoHint } from '../ui/InfoHint';
import { SectionHeader } from '../ui/SectionHeader';
import { useSheet } from './context';
import { CREATION_PP_BONUS, CREATION_PV_BONUS } from '../../shared/rules';

function signed(value: number): string {
  return `${value >= 0 ? '+' : ''}${value}`;
}

export function CombatStatusSection() {
  const { active, updateActive, selectedClass, totalEspirito, naturalPhysRes, naturalMagicRes, totalPhysRes, totalMagicRes, defFisica, defMagica, defenseAttr, defenseBaseValue, externalDefense, externalMagicDefense, totalIniciativa, handleRollPvPp, handleRollAttribute, handleDeathSave, printDataHidden } = useSheet();
  const armorMagicDefense = Math.max(0, active.armorMagicDefBonus ?? 0);
  const shieldMagicDefense = Math.max(0, active.shieldMagicDefBonus ?? 0);
  const extraMagicDefense = Math.max(0, active.magicDefenseBonus ?? 0);
  const armorMagicRes = Math.max(0, active.armorMagicResBonus ?? 0);
  const shieldMagicRes = Math.max(0, active.shieldMagicResBonus ?? 0);
  const shieldRes = Math.max(0, active.shieldResBonus ?? 0);

  return (
    <>
          {/* Combate, PV e PP */}
          <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <SectionHeader
              title="Status de Combate"
              hint="combate"
              actions={
                <button
                  type="button"
                  onClick={handleRollPvPp}
                  className="no-print flex items-center gap-1 rounded-md border border-sky-700/60 bg-sky-950/60 px-2 py-0.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-900/60"
                >
                  <Dices className="h-3 w-3" /> Rolar PV/PP ({selectedClass.name})
                </button>
              }
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-rose-400">
                  <Heart className="h-3.5 w-3.5" /> PV
                  <InfoHint term="pv" />
                </div>
                <div className="mt-1 flex items-center justify-center gap-1">
                  <input
                    type="number"
                    aria-label="PV atual"
                    value={printDataHidden ? '' : active.pvCurrent}
                    onChange={(e) =>
                      updateActive({ pvCurrent: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                  <span className="text-slate-400">/</span>
                  <input
                    type="number"
                    aria-label="PV máximo"
                    value={printDataHidden ? '' : active.pvMax}
                    onChange={(e) =>
                      updateActive({ pvMax: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                </div>
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-400">
                    {selectedClass.pvFormula} + {CREATION_PV_BONUS} de criação
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-sky-400">
                  <Sparkles className="h-3.5 w-3.5" /> PP
                  <InfoHint term="pp" />
                </div>
                <div className="mt-1 flex items-center justify-center gap-1">
                  <input
                    type="number"
                    aria-label="PP atual"
                    value={printDataHidden ? '' : active.ppCurrent}
                    onChange={(e) =>
                      updateActive({ ppCurrent: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                  <span className="text-slate-400">/</span>
                  <input
                    type="number"
                    aria-label="PP máximo"
                    value={printDataHidden ? '' : active.ppMax}
                    onChange={(e) =>
                      updateActive({ ppMax: Number(e.target.value) })
                    }
                    className="print-input w-12 rounded border border-slate-700 bg-slate-950 py-0.5 text-center text-sm font-bold"
                  />
                </div>
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-400">
                    {selectedClass.ppFormula} + {CREATION_PP_BONUS} de criação
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-emerald-400">
                  <Shield className="h-3.5 w-3.5" /> Def. Física
                  <InfoHint term="defesa-fisica" />
                </div>
                <div className="mt-1 text-lg font-extrabold text-slate-100">
                  {printDataHidden ? '\u00A0' : defFisica}
                </div>
                {!printDataHidden && (
                  <>
                    <div className="mt-1 text-[10px] text-slate-400">
                      10 + {defenseAttr === 'mente' ? 'Mente' : 'Corpo'} (
                      {defenseBaseValue}) + externo ({signed(externalDefense)})
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">
                      Armadura {signed(active.armorDefBonus ?? 0)} • Escudo{' '}
                      {signed(active.shieldBonus ?? 0)} • Extras{' '}
                      {signed(active.defenseBonus ?? 0)}
                    </div>
                  </>
                )}
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-violet-400">
                  <Shield className="h-3.5 w-3.5" /> Def. Mágica
                  <InfoHint term="defesa-magica" />
                </div>
                <div className="mt-1 text-lg font-extrabold text-slate-100">
                  {printDataHidden ? '\u00A0' : defMagica}
                </div>
                {!printDataHidden && (
                  <>
                    <div className="mt-1 text-[10px] text-slate-400">
                      10 + Espírito ({totalEspirito}) + externo (
                      {signed(externalMagicDefense)})
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">
                      Armadura {signed(armorMagicDefense)} • Escudo/Foco{' '}
                      {signed(shieldMagicDefense)} • Extras{' '}
                      {signed(extraMagicDefense)}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
              <div>
                <span className="text-slate-400">Escudo/Foco (+Def)</span>
                <input
                  type="number"
                  aria-label="Bônus de escudo ou foco na defesa"
                  value={printDataHidden ? '' : active.shieldBonus}
                  onChange={(e) =>
                    updateActive({ shieldBonus: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-slate-400">Extras Def. Física <InfoHint term="defesa-bonus" /></span>
                <input
                  type="number"
                  aria-label="Extras de defesa física de poderes ou acessórios"
                  value={printDataHidden ? '' : (active.defenseBonus ?? 0)}
                  onChange={(e) =>
                    updateActive({ defenseBonus: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  Res. Física (base) <InfoHint term="resistencia" />
                </span>
                <input
                  type="number"
                  aria-label="Resistência física de armadura, itens ou poderes"
                  value={printDataHidden ? '' : active.armorRes}
                  onChange={(e) =>
                    updateActive({ armorRes: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-500">
                    Armadura +{Math.max(0, active.armorRes)} Res
                    {shieldRes > 0 ? ` • Escudo/Foco +${shieldRes} Res` : ''} •
                    Natural +{naturalPhysRes} • Total {totalPhysRes}
                  </div>
                )}
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  Extras Res. Mágica <InfoHint term="resistencia" />
                </span>
                <input
                  type="number"
                  aria-label="Resistência mágica extra de poderes, acessórios ou efeitos"
                  value={printDataHidden ? '' : (active.magicRes ?? 0)}
                  onChange={(e) =>
                    updateActive({ magicRes: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-500">
                    Armadura +{armorMagicRes} Res
                    {shieldMagicRes > 0
                      ? ` • Escudo/Foco +${shieldMagicRes} Res`
                      : ''}{' '}
                    • Extras +{Math.max(0, active.magicRes ?? 0)} Res • Natural +
                    {naturalMagicRes} • Total {totalMagicRes}
                  </div>
                )}
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-slate-400">Extras Def. Mágica <InfoHint term="defesa-bonus" /></span>
                <input
                  type="number"
                  aria-label="Extras de defesa mágica de poderes ou acessórios"
                  value={printDataHidden ? '' : (active.magicDefenseBonus ?? 0)}
                  onChange={(e) =>
                    updateActive({ magicDefenseBonus: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  Desloc. (m) <InfoHint term="deslocamento" />
                </span>
                <input
                  type="number"
                  aria-label="Deslocamento em metros"
                  min={0}
                  value={printDataHidden ? '' : active.movement}
                  onChange={(e) =>
                    updateActive({ movement: Number(e.target.value) })
                  }
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center font-semibold"
                />
              </div>
              <div>
                <div className="flex items-center justify-center gap-1">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    Iniciativa <InfoHint term="iniciativa" />
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRollAttribute('Iniciativa', totalIniciativa)}
                    className="no-print inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-amber-400 hover:bg-slate-800"
                    aria-label="Rolar iniciativa (3d6 + Mente + bônus)"
                  >
                    <Dices className="h-3 w-3" />
                  </button>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <div
                    className="flex-1 rounded border border-slate-700 bg-slate-950 py-1 text-center font-bold text-amber-300"
                  >
                    {printDataHidden ? '\u00A0' : `+${totalIniciativa}`}
                  </div>
                  <input
                    type="number"
                    aria-label="Bônus de iniciativa"
                    value={printDataHidden ? '' : active.initiativeBonus}
                    onChange={(e) =>
                      updateActive({ initiativeBonus: Number(e.target.value) })
                    }
                    placeholder="Bônus"
                    className="print-input w-10 rounded border border-slate-700 bg-slate-950 py-1 text-center text-xs text-slate-300"
                  />
                </div>
              </div>
            </div>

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
                      className="flex items-center gap-1 rounded bg-rose-700 px-2 py-1 font-semibold text-white hover:bg-rose-600"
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
