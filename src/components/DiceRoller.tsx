import { useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import {
  performRoll,
  rollDie,
  type RollMode,
  type RollOutcome,
  type RollTagKind,
} from '../shared/dice';

interface DiceRollerProps {
  corpo?: number;
  mente?: number;
  espirito?: number;
}

interface RollResult extends RollOutcome {
  tagColor: string;
}

const TAG_COLORS: Record<NonNullable<RollTagKind> | 'none', string> = {
  chaotic_crit: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  crit: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
  chaotic_fail: 'bg-rose-600/25 text-rose-300 border-rose-500/50',
  fail: 'bg-red-500/20 text-red-300 border-red-500/50',
  feat: 'bg-sky-500/20 text-sky-300 border-sky-500/50',
  none: '',
};

export function DiceRoller({
  corpo = 0,
  mente = 0,
  espirito = 0,
}: DiceRollerProps) {
  const [modifier, setModifier] = useState<number>(0);
  const [result, setResult] = useState<RollResult | null>(null);
  const [isRolling, setIsRolling] = useState<boolean>(false);

  const handleRoll = (mode: RollMode) => {
    if (isRolling) return;
    setIsRolling(true);

    const computeFinal = (): RollResult => {
      const outcome = performRoll(mode, modifier);
      return {
        ...outcome,
        tagColor: TAG_COLORS[outcome.tagKind ?? 'none'],
      };
    };

    const count = mode === '1d6' || mode === '1d3' ? 1 : 3;
    const sides = mode === '1d3' ? 3 : 6;
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      const preview = Array.from({ length: count }, () => rollDie(sides));
      setResult({
        mode,
        dice: preview,
        kept: preview,
        modifier,
        total: preview.reduce((a, b) => a + b, 0) + modifier,
        tag: null,
        tagKind: null,
        tagColor: '',
      });
      if (ticks >= 6) {
        clearInterval(interval);
        setResult(computeFinal());
        setIsRolling(false);
      }
    }, 60);
  };

  return (
    <div className="no-print mb-6 rounded-xl border border-indigo-900/60 bg-slate-900/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Dices className="h-5 w-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Rolador de Dados (Mini-d6)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400">Somar:</span>
          <button
            type="button"
            onClick={() => setModifier(0)}
            className={`rounded px-2 py-1 font-medium ${
              modifier === 0
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            +0
          </button>
          <button
            type="button"
            onClick={() => setModifier(corpo)}
            className={`rounded px-2 py-1 font-medium ${
              modifier === corpo && corpo !== 0
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Corpo ({corpo >= 0 ? `+${corpo}` : corpo})
          </button>
          <button
            type="button"
            onClick={() => setModifier(mente)}
            className={`rounded px-2 py-1 font-medium ${
              modifier === mente && mente !== 0
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Mente ({mente >= 0 ? `+${mente}` : mente})
          </button>
          <button
            type="button"
            onClick={() => setModifier(espirito)}
            className={`rounded px-2 py-1 font-medium ${
              modifier === espirito && espirito !== 0
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Espírito ({espirito >= 0 ? `+${espirito}` : espirito})
          </button>
          <div className="flex items-center gap-1" title="Modificador manual (ex: +2 de bônus ou -1 de penalidade)">
            <span className="text-slate-400">Mod:</span>
            <input
              type="number"
              value={modifier}
              onChange={(e) => setModifier(Number(e.target.value))}
              className="w-14 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-center text-slate-100"
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleRoll('3d6')}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          Rolar 3d6
        </button>
        <button
          type="button"
          onClick={() => handleRoll('adv')}
          className="rounded-lg border border-emerald-700/60 bg-emerald-950/50 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
        >
          4d6 Vantagem
        </button>
        <button
          type="button"
          onClick={() => handleRoll('dis')}
          className="rounded-lg border border-rose-700/60 bg-rose-950/50 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/50"
        >
          4d6 Desvantagem
        </button>
        <button
          type="button"
          onClick={() => handleRoll('1d6')}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          1d6
        </button>
        <button
          type="button"
          onClick={() => handleRoll('1d3')}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          1d3
        </button>

        {result && (
          <button
            type="button"
            onClick={() => setResult(null)}
            className="ml-auto flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Limpar
          </button>
        )}
      </div>

      {result && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5">
            {result.kept.map((d, i) => (
              <span
                key={i}
                className={`flex h-8 w-8 items-center justify-center rounded-md border text-sm font-bold transition-transform ${
                  isRolling
                    ? 'animate-bounce border-indigo-500 bg-indigo-950 text-indigo-200'
                    : 'border-slate-700 bg-slate-800 text-slate-100'
                }`}
              >
                {d}
              </span>
            ))}
            {result.dropped !== undefined && (
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-xs text-slate-500 line-through"
                title="Dado descartado"
              >
                {result.dropped}
              </span>
            )}
          </div>

          <div className="text-sm text-slate-300">
            {result.modifier !== 0 && (
              <span className="mr-1 text-slate-400">
                {result.modifier > 0 ? `+ ${result.modifier}` : `- ${Math.abs(result.modifier)}`} =
              </span>
            )}
            <span className="text-lg font-extrabold text-white">
              {result.total}
            </span>
          </div>

          {result.tag && (
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-bold ${result.tagColor}`}
            >
              {result.tag}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
