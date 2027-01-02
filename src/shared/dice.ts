export type RollMode = '3d6' | 'adv' | 'dis' | '1d6' | 'Mm';

export type RollTagKind =
  | 'chaotic_crit'
  | 'crit'
  | 'chaotic_fail'
  | 'fail'
  | 'feat'
  | null;

export interface RollOutcome {
  mode: RollMode;
  dice: number[];
  kept: number[];
  dropped?: number;
  modifier: number;
  total: number;
  tag: string | null;
  tagKind: RollTagKind;
}

const buffer = new Uint32Array(1);

/** Inteiro em [0, maxExclusive) sem viés de módulo. */
function randomInt(maxExclusive: number): number {
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % maxExclusive;
}

export function rollDie(sides = 6): number {
  return randomInt(sides) + 1;
}

export function describeRoll(kept: number[]): {
  tag: string | null;
  tagKind: RollTagKind;
} {
  if (kept.length !== 3) return { tag: null, tagKind: null };

  const sixes = kept.filter((die) => die === 6).length;
  const ones = kept.filter((die) => die === 1).length;

  if (sixes === 3) {
    return { tag: 'CRÍTICO CAÓTICO [6,6,6]!', tagKind: 'chaotic_crit' };
  }
  if (sixes >= 2) {
    return { tag: 'SUCESSO CRÍTICO (dois 6s)!', tagKind: 'crit' };
  }
  if (ones === 3) {
    return { tag: 'DESASTRE CAÓTICO [1,1,1]!', tagKind: 'chaotic_fail' };
  }
  if (ones >= 2) {
    return { tag: 'FALHA CRÍTICA (dois 1s)!', tagKind: 'fail' };
  }
  if (kept[0] === kept[1] && kept[1] === kept[2]) {
    return {
      tag: `PROEZA MENOR [${kept[0]},${kept[1]},${kept[2]}]!`,
      tagKind: 'feat',
    };
  }

  return { tag: null, tagKind: null };
}

export function performRoll(mode: RollMode, modifier = 0): RollOutcome {
  let dice: number[] = [];
  let kept: number[] = [];
  let dropped: number | undefined;

  if (mode === '3d6') {
    dice = [rollDie(), rollDie(), rollDie()];
    kept = [...dice];
  } else if (mode === 'adv') {
    dice = [rollDie(), rollDie(), rollDie(), rollDie()];
    const sorted = [...dice].sort((a, b) => a - b);
    dropped = sorted[0];
    kept = sorted.slice(1);
  } else if (mode === 'dis') {
    dice = [rollDie(), rollDie(), rollDie(), rollDie()];
    const sorted = [...dice].sort((a, b) => a - b);
    dropped = sorted[3];
    kept = sorted.slice(0, 3);
  } else if (mode === '1d6') {
    dice = [rollDie(6)];
    kept = [...dice];
  } else {
    // Mm: 1d6, faces 1-3 valem 1 (menor), 4-6 valem 2 (maior).
    const face = rollDie(6);
    dice = [face];
    kept = [face >= 4 ? 2 : 1];
  }

  const total = kept.reduce((sum, value) => sum + value, 0) + modifier;
  const { tag, tagKind } = describeRoll(kept);

  return { mode, dice, kept, dropped, modifier, total, tag, tagKind };
}
