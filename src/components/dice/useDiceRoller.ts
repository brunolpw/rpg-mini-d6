import { useCallback, useEffect, useRef, useState } from 'react';
import {
  performRoll,
  type RollMode,
  type RollOutcome,
  type RollTagKind,
} from '../../shared/dice';

export interface RollModalState {
  title: string;
  subtitle: string;
  isRolling: boolean;
  dice: number[];
  extraDice?: number[];
  summary: string;
}

export interface RollFeedEntry {
  id: string;
  label: string;
  subtitle?: string;
  detail?: string;
  dice: number[];
  kept: number[];
  dropped?: number;
  total: number;
  tag: string | null;
  tagKind: RollTagKind;
  createdAt: number;
}

export interface RollRequest {
  title: string;
  subtitle?: string;
  mode?: RollMode;
  modifier?: number;
  /** Ajusta o modal e retorna detalhes extras para o feed. */
  finalize?: (result: RollOutcome) => {
    title?: string;
    subtitle?: string;
    summary?: string;
    detail?: string;
    extraDice?: number[];
  };
}

function previewDice(mode: RollMode): number[] {
  if (mode === '1d3') {
    return [1 + Math.floor(Math.random() * 3)];
  }
  const count = mode === 'adv' || mode === 'dis' ? 4 : mode === '1d6' ? 1 : 3;
  return Array.from(
    { length: count },
    () => 1 + Math.floor(Math.random() * 6)
  );
}

function defaultSummary(result: RollOutcome): string {
  const dropped =
    result.dropped !== undefined ? ` (descarta ${result.dropped})` : '';
  const modifier =
    result.modifier !== 0
      ? ` ${result.modifier > 0 ? '+' : '-'} ${Math.abs(result.modifier)}`
      : '';
  const tag = result.tag ? ` • ${result.tag}` : '';
  return `[${result.dice.join(' + ')}]${modifier} = ${result.total}${tag}${dropped}`;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = () => setReduced(media.matches);
    media.addEventListener?.('change', listener);
    return () => media.removeEventListener?.('change', listener);
  }, []);

  return reduced;
}

export function useDiceRoller() {
  const [modal, setModal] = useState<RollModalState | null>(null);
  const [entries, setEntries] = useState<RollFeedEntry[]>([]);
  const timers = useRef<number[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearInterval(timer);
    },
    []
  );

  const pushEntry = useCallback(
    (entry: Omit<RollFeedEntry, 'id' | 'createdAt'> & {
      id?: string;
      createdAt?: number;
    }) => {
      setEntries((previous) =>
        [
          {
            ...entry,
            id: entry.id ?? crypto.randomUUID(),
            createdAt: entry.createdAt ?? Date.now(),
          },
          ...previous,
        ].slice(0, 40)
      );
    },
    []
  );

  const clear = useCallback(() => setEntries([]), []);

  const roll = useCallback(
    (request: RollRequest): Promise<RollOutcome> =>
      new Promise((resolve) => {
        const mode = request.mode ?? '3d6';
        const modifier = request.modifier ?? 0;
        const subtitle = request.subtitle ?? '';

        const finish = (result: RollOutcome) => {
          const overrides = request.finalize?.(result) ?? {};
          setModal({
            title: overrides.title ?? request.title,
            subtitle: overrides.subtitle ?? subtitle,
            isRolling: false,
            dice: result.dice,
            extraDice: overrides.extraDice,
            summary: overrides.summary ?? defaultSummary(result),
          });
          pushEntry({
            label: request.title,
            subtitle: overrides.subtitle ?? subtitle,
            detail: overrides.detail,
            dice: result.dice,
            kept: result.kept,
            dropped: result.dropped,
            total: result.total,
            tag: result.tag,
            tagKind: result.tagKind,
          });
          resolve(result);
        };

        if (reducedMotion) {
          finish(performRoll(mode, modifier));
          return;
        }

        let ticks = 0;
        const timer = window.setInterval(() => {
          ticks += 1;
          if (ticks < 6) {
            setModal({
              title: request.title,
              subtitle,
              isRolling: true,
              dice: previewDice(mode),
              summary: 'Rolando...',
            });
            return;
          }
          window.clearInterval(timer);
          finish(performRoll(mode, modifier));
        }, 60);
        timers.current.push(timer);
      }),
    [pushEntry, reducedMotion]
  );

  return {
    modal,
    setModal,
    entries,
    pushEntry,
    clear,
    roll,
  };
}
