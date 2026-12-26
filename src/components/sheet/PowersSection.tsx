import { Info, Plus, X } from 'lucide-react';
import { getEffectivePowerPP } from '../../utils/markdownParser';

import { SectionHeader } from '../ui/SectionHeader';
import { useSheet } from './context';

export function PowersSection() {
  const { active, updateActive, updatePower, classPowers, selectedClass, inspectingPower, setInspectingPower, printDataHidden } = useSheet();
  const displayPowers = printDataHidden
    ? Array.from({ length: Math.max(6, active.powers.length) }, () => ({
        name: '',
        level: 1 as 1 | 2 | 3,
        pp: '',
        notes: '',
      }))
    : active.powers;

  return (
    <>
        {/* Poderes e Habilidades */}
        <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <SectionHeader
            title={
              printDataHidden
                ? 'Poderes e Habilidades'
                : `Poderes e Habilidades (${active.powers.length})`
            }
            hint="slot-poder"
            subtitle={
              printDataHidden
                ? undefined
                : `Selecione da classe (${selectedClass.name}) ou digite livremente`
            }
            actions={
              !active.isLocked ? (
                <button
                  type="button"
                  onClick={() =>
                    updateActive({
                      powers: [
                        ...active.powers,
                        { name: '', level: 1, pp: '0', notes: '' },
                      ],
                    })
                  }
                  className="no-print flex items-center gap-1 rounded-md bg-indigo-600/80 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Adicionar Poder
                </button>
              ) : undefined
            }
          />

          {!printDataHidden && (
            <datalist id={`powers-${active.classId}`}>
              {(classPowers[active.classId] ?? []).map((p) => (
                <option key={p.name} value={p.name} />
              ))}
            </datalist>
          )}

          <div className="grid gap-2 sm:grid-cols-2">
            {displayPowers.map((power, idx) => {
              const allPowers = Object.values(classPowers).flat();
              const matchedPower = printDataHidden
                ? undefined
                : (classPowers[active.classId] ?? []).find(
                    (p) => p.name.toLowerCase() === power.name.trim().toLowerCase()
                  ) ??
                  allPowers.find(
                    (p) => p.name.toLowerCase() === power.name.trim().toLowerCase()
                  );

              return (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/40 p-2"
                >
                  <span className="w-4 text-xs font-bold text-slate-400">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    aria-label={`Nome do poder ${idx + 1}`}
                    disabled={active.isLocked && !printDataHidden}
                    list={`powers-${active.classId}`}
                    placeholder={printDataHidden ? '' : 'Nome do Poder'}
                    value={printDataHidden ? '' : power.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      const match = (classPowers[active.classId] ?? []).find(
                        (p) => p.name.toLowerCase() === val.trim().toLowerCase()
                      );
                      updatePower(
                        idx,
                        match
                          ? {
                              name: match.name,
                              pp: getEffectivePowerPP(match, power.level),
                            }
                          : { name: val }
                      );
                    }}
                    className={`print-input min-w-0 flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100 ${
                      active.isLocked && !printDataHidden ? 'cursor-not-allowed opacity-90' : ''
                    }`}
                  />
                  <select
                    aria-label={`Nível do poder ${idx + 1}`}
                    value={printDataHidden ? '' : power.level}
                    onChange={(e) => {
                      const nextLevel = Number(e.target.value) as 1 | 2 | 3;
                      updatePower(
                        idx,
                        matchedPower
                          ? {
                              level: nextLevel,
                              pp: getEffectivePowerPP(matchedPower, nextLevel),
                            }
                          : { level: nextLevel }
                      );
                    }}
                    className="print-input rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-slate-200"
                  >
                    {printDataHidden ? (
                      <option value=""> </option>
                    ) : (
                      <>
                        <option value={1}>Nv 1</option>
                        <option value={2}>Nv 2</option>
                        <option value={3}>Nv 3</option>
                      </>
                    )}
                  </select>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-semibold uppercase text-sky-400">
                      PP
                    </span>
                    <input
                      type="text"
                      aria-label={`Custo em PP do poder ${idx + 1}`}
                      disabled={active.isLocked && !printDataHidden}
                      placeholder={printDataHidden ? '' : undefined}
                      value={printDataHidden ? '' : power.pp}
                      onChange={(e) => updatePower(idx, { pp: e.target.value })}
                      className="print-input w-9 rounded border border-slate-700 bg-slate-950 px-1 py-1 text-center text-xs text-sky-300"
                    />
                  </div>
                  {matchedPower && (
                    <button
                      type="button"
                      onClick={() =>
                        setInspectingPower({
                          info: matchedPower,
                          currentLevel: power.level,
                        })
                      }
                      className="no-print rounded p-1 text-indigo-400 hover:bg-indigo-950/60 hover:text-indigo-300"
                      aria-label={`Ver descrição de ${power.name || `poder ${idx + 1}`}`}
                      title="Ver descrição do poder"
                    >
                      <Info className="h-4 w-4" />
                    </button>
                  )}
                  {!printDataHidden && !active.isLocked && active.powers.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateActive({
                          powers: active.powers.filter((_, i) => i !== idx),
                        })
                      }
                      className="no-print rounded p-1 text-slate-500 hover:bg-rose-950/60 hover:text-rose-400"
                      aria-label={`Remover poder ${idx + 1}`}
                      title="Remover poder"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal de Consulta Rápida de Poder */}
        {inspectingPower && (
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setInspectingPower(null)}
          >
            <div
              className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-100">
                    {inspectingPower.info.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {inspectingPower.info.type} • Custo:{' '}
                    <span className="font-semibold text-sky-400">
                      {inspectingPower.info.pp} PP
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => setInspectingPower(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <p className="text-slate-200">{inspectingPower.info.effect}</p>

                <div className="space-y-2">
                  {[
                    { lv: 1, text: inspectingPower.info.level1 },
                    { lv: 2, text: inspectingPower.info.level2 },
                    { lv: 3, text: inspectingPower.info.level3 },
                  ].map((item) => (
                    <div
                      key={item.lv}
                      className={`rounded-lg border p-2.5 text-xs ${
                        inspectingPower.currentLevel === item.lv
                          ? 'border-indigo-500 bg-indigo-950/40 text-indigo-100'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      <span className="font-bold uppercase text-indigo-400">
                        Nível {item.lv}:{' '}
                      </span>
                      {item.text || '—'}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
