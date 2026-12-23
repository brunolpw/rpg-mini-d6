export type MonsterRole = 'comum' | 'chefe';
export type MonsterAttackAttr = 'corpo' | 'mente' | 'espirito';
export type MonsterRange = 'corpo' | 'curta' | 'media' | 'longa';

export interface MonsterTier {
  id: string;
  label: string;
  levelMin: number;
  levelMax: number;
  attrMin: number;
  attrMax: number;
  pvMin: number;
  pvMax: number;
  defMin: number;
  defMax: number;
  resMin: number;
  resMax: number;
  atk: string;
  xpMin: number;
  xpMax: number;
  xpLabel: string;
}

/**
 * Tabela do "Gerador de Monstros Express" do manual:
 * - v4.0: faixas de Res já incluem +1;
 * - v4.0: ataque base de Nv 5+ com ajuste gradual por faixa (+1/+2/+3/+4).
 * Os valores são faixas de referência; o mestre pode sair delas de propósito.
 */
export const MONSTER_TIERS: MonsterTier[] = [
  {
    id: 'n1',
    label: 'Nível 1',
    levelMin: 1,
    levelMax: 1,
    attrMin: 7,
    attrMax: 8,
    pvMin: 10,
    pvMax: 15,
    defMin: 9,
    defMax: 12,
    resMin: 2,
    resMax: 3,
    atk: '1d3 + 1 (ou 1d6)',
    xpMin: 2,
    xpMax: 2,
    xpLabel: '2 XP',
  },
  {
    id: 'n2',
    label: 'Nível 2',
    levelMin: 2,
    levelMax: 2,
    attrMin: 8,
    attrMax: 9,
    pvMin: 14,
    pvMax: 20,
    defMin: 11,
    defMax: 14,
    resMin: 3,
    resMax: 4,
    atk: '1d6 + 2 (ou 2d3 + 1)',
    xpMin: 3,
    xpMax: 3,
    xpLabel: '3 XP',
  },
  {
    id: 'n3',
    label: 'Nível 3',
    levelMin: 3,
    levelMax: 3,
    attrMin: 9,
    attrMax: 10,
    pvMin: 18,
    pvMax: 26,
    defMin: 13,
    defMax: 16,
    resMin: 4,
    resMax: 5,
    atk: '2d6 (ou 2d3 + 3)',
    xpMin: 5,
    xpMax: 5,
    xpLabel: '5 XP',
  },
  {
    id: 'n4',
    label: 'Nível 4',
    levelMin: 4,
    levelMax: 4,
    attrMin: 10,
    attrMax: 11,
    pvMin: 26,
    pvMax: 34,
    defMin: 15,
    defMax: 17,
    resMin: 5,
    resMax: 7,
    atk: '2d6 + 2',
    xpMin: 7,
    xpMax: 7,
    xpLabel: '7 XP',
  },
  {
    id: 'n5',
    label: 'Nível 5',
    levelMin: 5,
    levelMax: 5,
    attrMin: 11,
    attrMax: 12,
    pvMin: 36,
    pvMax: 45,
    defMin: 17,
    defMax: 20,
    resMin: 8,
    resMax: 9,
    atk: '2d6 + 7 (ou especial)',
    xpMin: 10,
    xpMax: 10,
    xpLabel: '10 XP',
  },
  {
    id: 'elite',
    label: 'Elite (6–8)',
    levelMin: 6,
    levelMax: 8,
    attrMin: 13,
    attrMax: 15,
    pvMin: 55,
    pvMax: 80,
    defMin: 19,
    defMax: 22,
    resMin: 10,
    resMax: 12,
    atk: '3d6 + 7',
    xpMin: 15,
    xpMax: 20,
    xpLabel: '15 a 20 XP',
  },
  {
    id: 'supremo',
    label: 'Supremo (9–10)',
    levelMin: 9,
    levelMax: 10,
    attrMin: 16,
    attrMax: 18,
    pvMin: 80,
    pvMax: 115,
    defMin: 19,
    defMax: 21,
    resMin: 10,
    resMax: 11,
    atk: '3d6 + 6 a 4d6 + 6',
    xpMin: 30,
    xpMax: 40,
    xpLabel: '30 a 40 XP',
  },
  {
    id: 'lendario',
    label: 'Lendário (11–15)',
    levelMin: 11,
    levelMax: 15,
    attrMin: 19,
    attrMax: 22,
    pvMin: 150,
    pvMax: 220,
    defMin: 24,
    defMax: 27,
    resMin: 13,
    resMax: 16,
    atk: '4d6 + 10 (ou especial)',
    xpMin: 50,
    xpMax: 50,
    xpLabel: '50+ XP',
  },
];

export const MONSTER_TYPES = [
  'Aberração',
  'Besta',
  'Celestial',
  'Construto',
  'Corruptor (Fiend)',
  'Dragão',
  'Elemental',
  'Fada (Fey)',
  'Gigante',
  'Humanoide',
  'Limo (Ooze)',
  'Monstruosidade',
  'Morto-vivo',
  'Planta',
];

export const MONSTER_RANGES: { id: MonsterRange; label: string }[] = [
  { id: 'corpo', label: 'Corpo a corpo (1,5 m)' },
  { id: 'curta', label: 'Curta (6 m)' },
  { id: 'media', label: 'Média (12 m)' },
  { id: 'longa', label: 'Longa (24 m)' },
];

export interface CustomMonster {
  id: string;
  name: string;
  /** Visibilidade no catálogo da conta. */
  visibility?: 'private' | 'public';
  /** Assinatura do autor, ex.: @bruno. */
  authorSignature?: string;
  type: string;
  tierId: string;
  level: number;
  role: MonsterRole;
  corpo: number;
  mente: number;
  espirito: number;
  pv: number;
  def: number;
  mag: number;
  res: number;
  atk: string;
  xp: number;
  attackAttr: MonsterAttackAttr;
  range: MonsterRange;
  multiattack: number;
  description: string;
  special: string;
  loot: string;
  notes: string;
  createdAt: string;
}

export function getMonsterTier(tierId: string): MonsterTier {
  return MONSTER_TIERS.find((tier) => tier.id === tierId) ?? MONSTER_TIERS[0];
}

export function getTierForLevel(level: number): MonsterTier {
  return (
    MONSTER_TIERS.find(
      (tier) => level >= tier.levelMin && level <= tier.levelMax
    ) ?? MONSTER_TIERS[MONSTER_TIERS.length - 1]
  );
}

function randomInt(min: number, max: number): number {
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  return Math.floor(Math.random() * (high - low + 1)) + low;
}

export function suggestMonster(tierId: string): Partial<CustomMonster> {
  const tier = getMonsterTier(tierId);
  const level = randomInt(tier.levelMin, tier.levelMax);
  const corpo = randomInt(tier.attrMin, tier.attrMax);
  const mente = randomInt(tier.attrMin, tier.attrMax);
  const espirito = randomInt(tier.attrMin, tier.attrMax);
  const defBase = level === 1 ? corpo + randomInt(2, 4) : corpo + 5;
  const def = Math.max(tier.defMin, Math.min(tier.defMax, defBase));
  const xp =
    tier.xpMin === tier.xpMax
      ? tier.xpMin
      : randomInt(tier.xpMin, tier.xpMax);

  return {
    tierId: tier.id,
    level,
    corpo,
    mente,
    espirito,
    pv: randomInt(tier.pvMin, tier.pvMax),
    def,
    mag: def + 1,
    res: randomInt(tier.resMin, tier.resMax),
    atk: tier.atk,
    xp,
  };
}

export function suggestLoot(level: number, role: MonsterRole): string {
  const levelSquared = Math.max(1, level) * Math.max(1, level);
  return role === 'chefe'
    ? `1d6 × ${levelSquared} × jogadores PO`
    : `1d6 × ${levelSquared} PO`;
}

export function validateMonster(monster: CustomMonster): string[] {
  const tier = getMonsterTier(monster.tierId);
  const warnings: string[] = [];

  if (monster.level < tier.levelMin || monster.level > tier.levelMax) {
    warnings.push(
      `Nível ${monster.level} fora da faixa ${tier.levelMin}–${tier.levelMax} do tier ${tier.label}.`
    );
  }

  const attrs = [monster.corpo, monster.mente, monster.espirito];
  if (attrs.some((value) => value < tier.attrMin || value > tier.attrMax)) {
    warnings.push(
      `Atributos fora da faixa ${tier.attrMin}–${tier.attrMax} para ${tier.label}.`
    );
  }

  if (monster.pv < tier.pvMin || monster.pv > tier.pvMax) {
    warnings.push(`PV fora da faixa ${tier.pvMin}–${tier.pvMax}.`);
  }

  if (monster.def < tier.defMin || monster.def > tier.defMax) {
    warnings.push(`Defesa fora da faixa ${tier.defMin}–${tier.defMax}.`);
  }

  if (monster.res < tier.resMin || monster.res > tier.resMax) {
    warnings.push(`Resistência fora da faixa ${tier.resMin}–${tier.resMax}.`);
  }

  if (monster.xp < tier.xpMin || monster.xp > tier.xpMax) {
    warnings.push(`XP fora da faixa ${tier.xpLabel}.`);
  }

  const expectedDef = monster.level === 1 ? monster.corpo + 3 : monster.corpo + 5;
  if (Math.abs(monster.def - expectedDef) > 1) {
    warnings.push(
      `Defesa sugerida: ${expectedDef} (${
        monster.level === 1 ? 'Corpo + 2 a +4' : 'Corpo + 5'
      }).`
    );
  }

  if (monster.mag !== monster.def + 1) {
    warnings.push(`Defesa Mágica sugerida: ${monster.def + 1} (Def + 1).`);
  }

  return warnings;
}

export interface EncounterMonsterInput {
  monster: CustomMonster;
  count: number;
}

export interface EncounterResult {
  effectiveCount: number;
  difficulty: 'Sem encontro' | 'Fácil' | 'Médio' | 'Difícil' | 'Mortal';
  xpPerPlayer: number;
  notes: string[];
}

/**
 * Orçamento de encontros do manual:
 * 1 monstro = fácil, 2 = médio, 3–4 = difícil, 5+ = mortal.
 * Monstros um nível acima contam como 2; um nível abaixo, como 1/2.
 * Cada ataque extra conta como um monstro.
 */
export function calculateEncounter(
  partySize: number,
  partyLevel: number,
  inputs: EncounterMonsterInput[]
): EncounterResult {
  let effective = 0;
  let xpPerPlayer = 0;
  let hasHigher = false;
  let hasLower = false;
  let hasMultiattack = false;

  for (const { monster, count } of inputs) {
    if (count <= 0) continue;
    const levelFactor =
      monster.level > partyLevel ? 2 : monster.level < partyLevel ? 0.5 : 1;
    if (monster.level > partyLevel) hasHigher = true;
    if (monster.level < partyLevel) hasLower = true;

    const attacks = Math.max(1, Number(monster.multiattack) || 1);
    if (attacks > 1) hasMultiattack = true;
    const multiattackFactor = attacks;

    effective += count * levelFactor * multiattackFactor;
    xpPerPlayer += count * monster.xp;
  }

  const adjusted = effective + (4 - partySize);
  const difficulty: EncounterResult['difficulty'] =
    effective <= 0
      ? 'Sem encontro'
      : adjusted <= 1
        ? 'Fácil'
        : adjusted <= 2
          ? 'Médio'
          : adjusted <= 4
            ? 'Difícil'
            : 'Mortal';

  const notes: string[] = [];
  if (hasHigher) notes.push('Monstros acima do nível do grupo contam como 2.');
  if (hasLower) notes.push('Monstros abaixo do nível do grupo contam como 1/2.');
  if (hasMultiattack) notes.push('Cada ataque extra conta como um monstro.');
  if (partySize < 4) notes.push('Grupo menor que 4: a dificuldade sobe uma categoria.');
  if (partySize > 4) notes.push('Grupo maior que 4: a dificuldade desce uma categoria.');
  if (effective <= 0) notes.push('Adicione pelo menos um monstro ao encontro.');

  return {
    effectiveCount: Math.round(effective * 10) / 10,
    difficulty,
    xpPerPlayer,
    notes,
  };
}
