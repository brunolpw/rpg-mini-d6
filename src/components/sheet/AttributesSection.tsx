import { Dices } from 'lucide-react';

import { SectionHeader } from '../ui/SectionHeader';
import { useSheet } from './context';

export function AttributesSection() {
  const { active, updateActive, selectedClass, humanAttr, raceBonus, totalCorpo, totalMente, totalEspirito, handleRollBaseAttributes, handleRollAttribute, printDataHidden } = useSheet();

  return (
    <>
          {/* Atributos */}
          <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <SectionHeader
              title="Atributos"
              subtitle="Base + racial = total"
              hint="atributo"
              actions={
                !active.isLocked ? (
                  <button
                    type="button"
                    onClick={handleRollBaseAttributes}
                    className="no-print flex items-center gap-1 rounded-md border border-emerald-700/60 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-900/60"
                  >
                    <Dices className="h-3.5 w-3.5" /> Rolar Ficha Inicial (Mm)
                  </button>
                ) : undefined
              }
            />
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                <div className="text-xs font-semibold text-slate-400">Corpo</div>
                <input
                  type="number"
                  aria-label="Corpo (base)"
                  min={1}
                  max={10}
                  disabled={!printDataHidden && active.isLocked}
                  value={printDataHidden ? '' : active.corpo}
                  onChange={(e) =>
                    updateActive({ corpo: Number(e.target.value) })
                  }
                  className={`print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center text-lg font-bold text-slate-100 ${
                    active.isLocked && !printDataHidden ? 'cursor-not-allowed opacity-90' : ''
                  }`}
                />
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-400">
                    Classe: {selectedClass.baseMod.corpo >= 0 ? '+' : ''}
                    {selectedClass.baseMod.corpo} | Raça: +{raceBonus.corpo}
                  </div>
                )}
                {active.raceId === 'humano' && !active.isLocked && (
                  <button
                    type="button"
                    onClick={() => updateActive({ humanBonusAttr: 'corpo' })}
                    className={`no-print mt-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      humanAttr === 'corpo'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    +1 Humano
                  </button>
                )}
                <div className="mt-1 text-xs text-indigo-400">
                  Total: <strong>{printDataHidden ? '\u00A0' : totalCorpo}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => handleRollAttribute('Corpo', totalCorpo)}
                  className="no-print mt-1.5 inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-indigo-600 hover:text-white"
                  title="Testar Corpo (rolar 3d6 + Corpo)"
                >
                  <Dices className="h-3 w-3" /> Testar 3d6
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                <div className="text-xs font-semibold text-slate-400">Mente</div>
                <input
                  type="number"
                  aria-label="Mente (base)"
                  min={1}
                  max={10}
                  disabled={!printDataHidden && active.isLocked}
                  value={printDataHidden ? '' : active.mente}
                  onChange={(e) =>
                    updateActive({ mente: Number(e.target.value) })
                  }
                  className={`print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center text-lg font-bold text-slate-100 ${
                    active.isLocked && !printDataHidden ? 'cursor-not-allowed opacity-90' : ''
                  }`}
                />
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-400">
                    Classe: {selectedClass.baseMod.mente >= 0 ? '+' : ''}
                    {selectedClass.baseMod.mente} | Raça: +{raceBonus.mente}
                  </div>
                )}
                {active.raceId === 'humano' && !active.isLocked && (
                  <button
                    type="button"
                    onClick={() => updateActive({ humanBonusAttr: 'mente' })}
                    className={`no-print mt-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      humanAttr === 'mente'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    +1 Humano
                  </button>
                )}
                <div className="mt-1 text-xs text-indigo-400">
                  Total: <strong>{printDataHidden ? '\u00A0' : totalMente}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => handleRollAttribute('Mente', totalMente)}
                  className="no-print mt-1.5 inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-indigo-600 hover:text-white"
                  title="Testar Mente (rolar 3d6 + Mente)"
                >
                  <Dices className="h-3 w-3" /> Testar 3d6
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                <div className="text-xs font-semibold text-slate-400">
                  Espírito
                </div>
                <input
                  type="number"
                  aria-label="Espírito (base)"
                  min={1}
                  max={10}
                  disabled={!printDataHidden && active.isLocked}
                  value={printDataHidden ? '' : active.espirito}
                  onChange={(e) =>
                    updateActive({ espirito: Number(e.target.value) })
                  }
                  className={`print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1 text-center text-lg font-bold text-slate-100 ${
                    active.isLocked && !printDataHidden ? 'cursor-not-allowed opacity-90' : ''
                  }`}
                />
                {!printDataHidden && (
                  <div className="mt-1 text-[10px] text-slate-400">
                    Classe: {selectedClass.baseMod.espirito >= 0 ? '+' : ''}
                    {selectedClass.baseMod.espirito} | Raça: +{raceBonus.espirito}
                  </div>
                )}
                {active.raceId === 'humano' && !active.isLocked && (
                  <button
                    type="button"
                    onClick={() => updateActive({ humanBonusAttr: 'espirito' })}
                    className={`no-print mt-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      humanAttr === 'espirito'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    +1 Humano
                  </button>
                )}
                <div className="mt-1 text-xs text-indigo-400">
                  Total: <strong>{printDataHidden ? '\u00A0' : totalEspirito}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => handleRollAttribute('Espírito', totalEspirito)}
                  className="no-print mt-1.5 inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-indigo-600 hover:text-white"
                  title="Testar Espírito (rolar 3d6 + Espírito)"
                >
                  <Dices className="h-3 w-3" /> Testar 3d6
                </button>
              </div>
            </div>
          </div>
    </>
  );
}
