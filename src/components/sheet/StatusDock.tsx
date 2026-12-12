

import { useSheet } from './context';

export function StatusDock() {
  const { active, defFisica, defMagica, conditions } = useSheet();

  return (
    <>
      <div className="no-print z-20 mb-4 rounded-xl border border-indigo-900/60 bg-slate-950/95 px-4 py-2.5 shadow-lg backdrop-blur md:sticky md:top-[var(--header-height,57px)]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="font-bold text-slate-100">
            {active.name || 'Sem nome'}
          </span>
          <span className="text-rose-300">
            PV <strong>{active.pvCurrent}/{active.pvMax}</strong>
          </span>
          <span className="text-sky-300">
            PP <strong>{active.ppCurrent}/{active.ppMax}</strong>
          </span>
          <span className="text-emerald-300">
            Def <strong>{defFisica}</strong>
          </span>
          <span className="text-violet-300">
            Mág <strong>{defMagica}</strong>
          </span>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('conditions-panel')
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
            className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-0.5 font-semibold text-amber-300 hover:bg-amber-900/40"
          >
            Rodada {active.round ?? 1} • {conditions.length} condição(ões)
          </button>
          {active.concentration && (
            <span className="text-amber-200">
              Concentração: <strong>{active.concentration.name}</strong>
            </span>
          )}
        </div>
      </div>
    </>
  );
}
