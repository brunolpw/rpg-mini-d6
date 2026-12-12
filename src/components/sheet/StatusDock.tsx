import { InfoHint } from '../ui/InfoHint';
import { ResourceBar } from '../ui/ResourceBar';
import { useSheet } from './context';

export function StatusDock() {
  const { active, defFisica, defMagica, conditions, setSheetTab } = useSheet();

  return (
    <div className="no-print z-20 mb-4 rounded-xl border border-indigo-900/60 bg-slate-950/95 px-4 py-2.5 shadow-lg backdrop-blur md:sticky md:top-[var(--header-height,57px)]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
        <span className="font-bold text-slate-100">
          {active.name || 'Sem nome'}
        </span>

        <ResourceBar
          className="w-24 sm:w-28"
          label="PV"
          current={active.pvCurrent}
          max={active.pvMax}
          tone="rose"
          hint="pv"
        />
        <ResourceBar
          className="w-24 sm:w-28"
          label="PP"
          current={active.ppCurrent}
          max={active.ppMax}
          tone="sky"
          hint="pp"
        />

        <span className="inline-flex items-center gap-1 text-emerald-300">
          Def <strong>{defFisica}</strong>
          <InfoHint term="defesa-fisica" />
        </span>
        <span className="inline-flex items-center gap-1 text-violet-300">
          Mág <strong>{defMagica}</strong>
          <InfoHint term="defesa-magica" />
        </span>

        <button
          type="button"
          onClick={() => {
            setSheetTab('combat');
            window.setTimeout(
              () =>
                document
                  .getElementById('conditions-panel')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
              80
            );
          }}
          className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-0.5 font-semibold text-amber-300 hover:bg-amber-900/40"
        >
          Rodada {active.round ?? 1} • {conditions.length} condição(ões)
        </button>
        {active.concentration && (
          <span className="inline-flex items-center gap-1 text-amber-200">
            Concentração: <strong>{active.concentration.name}</strong>
            <InfoHint term="concentracao" />
          </span>
        )}
      </div>
    </div>
  );
}
