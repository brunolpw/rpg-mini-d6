/**
 * HISTÓRICO — baseline de rodada/versão anterior, com fórmulas congeladas
 * (ex.: piso de dano 1/3, teto externo +5, resistência natural ÷2,
 * monstros anteriores à rodada 4 da v4.0). NÃO usar como evidência das
 * regras vigentes e NÃO editar para "atualizar": o valor dele é a
 * comparabilidade com os relatórios em qa/ e as decisões do docs/DESIGN.md.
 * Fora do `npm test`; rode sob demanda com `npm run test:historico`.
 * O instrumento vigente é tests/playtest/v400-bateria-completa.test.ts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLASSES } from '../../../src/data/gameData';

/**
 * Playtest v3.10 — comparação v3.9 (referência) × v3.10 × v3.10 + ajustes do Bardo.
 *
 * Base: regras v3.9 (dano soma atributo; +5 PV/PP; resistência natural
 * floor(atributo ÷ 4); Res das criaturas já inclui +1 no bestiário).
 *
 * v3.10: cenário A (resistência natural floor(atributo ÷ 2)), ajustes de
 * Chama Sagrada, monstros de Nv 5+ e formas animais. As configurações de
 * cada etapa ficam em `V310_CONFIG` e nas tabelas de monstros/perfis.
 *
 * Ajustes do Bardo (ainda na v3.10): *Zombaria Viciosa* 1d3+2 / 2d3+2 / 3d3+3.
 * Mantém a RM pela metade para Radiante/Psíquico e a Forma Selvagem sem somar
 * Corpo; o harness também modela o controle oficial do Bardo (*Zombaria* com
 * Desvantagem, *Acorde Ressonante* com -2 RF e *Distorção Sonora* com
 * Atordoado) e PvP de equipe.
 *
 * Não altera regras oficiais por si só. Gera resultados em
 * qa/v3.10/resultados-*.json quando WRITE_PLAYTEST_RESULTS=1.
 */

type Attr = 'corpo' | 'mente' | 'espirito';
type Level = 1 | 5 | 10;
type DamageType = 'fisico' | 'elemental' | 'mistico' | 'psiquico' | 'radiante';
type AttrUse = 'weapon' | 'magic' | 'explicit-espirito' | 'explicit-mente' | 'explicit-corpo' | 'none';

interface ChamaConfig {
  ppCost: number;
  diceByRank: [number, number, number];
  fixedByRank: [number, number, number];
}

interface ScenarioRules {
  id: 'v39' | 'v310' | 'v310-bardo';
  label: string;
  naturalDiv: number;
  chama: ChamaConfig;
  monsterSet: 'v39' | 'v310';
  /** Divisor da resistência natural das formas; null = usa só a resistência própria. */
  formNaturalDiv: number | null;
  /**
   * Divisor da Resistência Mágica contra dano psíquico/radiante.
   * 2 = metade (v3.9/v3.10); 1 = RM normal, como os demais danos mágicos (proposta).
   */
  specialMagicDiv: 1 | 2;
  /** Bônus fixo de Zombaria Viciosa por faixa (NP1/NP2/NP3). */
  zombariaFixedByRank: [number, number, number];
  /** Forma Selvagem soma o Corpo da forma ao dano do ataque da forma. */
  formAddsCorpo: boolean;
}

const CHAMA_V39: ChamaConfig = {
  ppCost: 2,
  diceByRank: [1, 2, 3],
  fixedByRank: [0, 0, 0],
};

const V310_CONFIG = {
  naturalDiv: 2,
  chama: {
    ppCost: 3,
    diceByRank: [1, 2, 2] as [number, number, number],
    fixedByRank: [0, 0, 1] as [number, number, number],
  },
  // Formas animais mantêm o divisor ÷ 4 na resistência natural (revisão v3.10).
  formNaturalDiv: 4,
};

const SCENARIOS: ScenarioRules[] = [
  {
    id: 'v39',
    label: 'v3.9 (referência: natural ÷4, Chama 2 PP 1d3/2d3/3d3, monstros v3.9)',
    naturalDiv: 4,
    chama: CHAMA_V39,
    monsterSet: 'v39',
    formNaturalDiv: 4,
    specialMagicDiv: 2,
    zombariaFixedByRank: [0, 0, 0],
    formAddsCorpo: false,
  },
  {
    id: 'v310',
    label: 'v3.10 em construção (natural ÷2 + ajustes)',
    naturalDiv: V310_CONFIG.naturalDiv,
    chama: V310_CONFIG.chama,
    monsterSet: 'v310',
    formNaturalDiv: V310_CONFIG.formNaturalDiv,
    specialMagicDiv: 2,
    zombariaFixedByRank: [0, 0, 0],
    formAddsCorpo: false,
  },
  {
    id: 'v310-bardo',
    label:
      'v3.10 + ajustes do Bardo (Zombaria 1d3+2/2d3+2/3d3+3; mantém RM ÷2 p/ Radiante/Psíquico e Forma sem Corpo)',
    naturalDiv: V310_CONFIG.naturalDiv,
    chama: V310_CONFIG.chama,
    monsterSet: 'v310',
    formNaturalDiv: V310_CONFIG.formNaturalDiv,
    specialMagicDiv: 2,
    zombariaFixedByRank: [2, 2, 3],
    formAddsCorpo: false,
  },
];

interface AttackSpec {
  name: string;
  attr: Attr;
  attackBonus: number;
  vs: 'physical' | 'magic';
  type: DamageType;
  diceCount: number;
  diceSides: 3 | 6;
  fixedBonus: number;
  usesAttr: AttrUse;
  ppCost: number;
  /** Ataque em área simplificado: uma rolagem de ataque/dano contra todos os inimigos vivos. */
  area?: boolean;
  /** Zombaria Viciosa: em acerto, o alvo fica com Desvantagem no próximo ataque. */
  nextAttackDisadvantage?: boolean;
  /** Acorde Ressonante: em acerto, alvo testa Corpo ou sofre penalidade de RF. */
  physicalResistancePenaltyOnHit?: number;
}

interface HealSpec {
  name: string;
  ppCost: number;
  diceCount: number;
  diceSides: 3 | 6;
  addAttr: boolean;
  canSelf: boolean;
  minor: boolean;
}

interface ControlSpec {
  name: string;
  ppCost: number;
  saveMetaBase: number;
  maxTurns: number;
}

interface StunSpec {
  name: string;
  ppCost: number;
  saveMetaBase: number;
  maxTurns: number;
  /** Dano sônico adicional do NP3 (1d3 + Espírito) quando o alvo falha no teste. */
  sonicDice: number;
}

interface WeaponBuffSpec {
  name: string;
  ppCost: number;
  duration: number;
  attackBonus: number;
  damageBonus: number;
  typeOverride?: DamageType;
}

interface InspirationSpec {
  name: string;
  ppCost: number;
  diceSides: 3 | 6;
  bonusFlat: number;
  duration: number;
}

interface BardReactionSpec {
  name: string;
  diceSides: 3 | 6;
  bonusFlat: number;
}

interface DodgeSpec {
  name: string;
  ppCost: number;
  zeroOncePerCombat: boolean;
}

interface GolpeOportunoSpec {
  name: string;
  ppCost: number;
  attackBonus: number;
}

interface AgilidadeSpec {
  name: string;
  ppCost: number;
}

interface EntangleSpec {
  name: string;
  ppCost: number;
  saveMetaBase: number;
  maxTurns: number;
  duration: number;
  periodicDamageDice: number;
}

interface StormSpec {
  name: string;
  ppCost: number;
  duration: number;
  boltPpCost: number;
  diceCount: number;
  diceSides: 6;
  fixedBonus: number;
}

interface WolfPackSpec {
  name: string;
  ppCost: number;
  duration: number;
  count: number;
  attackBonus: number;
  diceCount: number;
  diceSides: 3 | 6;
  fixedBonus: number;
}

interface BerriesSpec {
  name: string;
  ppCost: number;
  count: number;
  healPerBerry: number;
}

interface ActiveBuff {
  name: string;
  attackBonus: number;
  damageBonus: number;
  typeOverride?: DamageType;
  turnsRemaining: number;
}

interface FormSpec {
  name: string;
  attrs: Record<Attr, number>;
  defPhysical: number;
  ownPhysReduction: number;
  tempHp: number;
  diceCount: number;
  diceSides: 3 | 6;
  fixedDamage: number;
}

interface CompanionSpec {
  name: string;
  diceCount: number;
  diceSides: 3 | 6;
  fixedBonus: number;
  attackBonus: number;
}

interface Profile {
  id: string;
  name: string;
  classId: string;
  level: Level;
  attrs: Record<Attr, number>;
  defPhysical: number;
  defMagic: number;
  basePhysReduction: number;
  baseMagicReduction: number;
  attack: AttackSpec;
  alternateAttack?: AttackSpec;
  extraAttacks?: AttackSpec[];
  areaAttacks?: AttackSpec[];
  fallback?: AttackSpec;
  companion?: CompanionSpec;
  form?: FormSpec;
  heal?: HealSpec;
  control?: ControlSpec;
  stun?: StunSpec;
  weaponBuff?: WeaponBuffSpec;
  auraDefMagic?: number;
  inspiration?: InspirationSpec;
  bardReaction?: BardReactionSpec;
  dodge?: DodgeSpec;
  golpeOportuno?: GolpeOportunoSpec;
  agilidade?: AgilidadeSpec;
  sneak?: boolean;
  entangle?: EntangleSpec;
  storm?: StormSpec;
  summonWolves?: WolfPackSpec;
  berries?: BerriesSpec;
  formPolicy?: 'defensive' | 'never' | 'always';
  critThreshold: 5 | 6;
}

interface MonsterSpec {
  id: string;
  name: string;
  level: Level;
  pv: number;
  attrs: Record<Attr, number>;
  defPhysical: number;
  defMagic: number;
  res: number;
  attack: Omit<AttackSpec, 'usesAttr' | 'ppCost'>;
}

interface Actor {
  id: string;
  name: string;
  classId: string;
  level: Level;
  attrs: Record<Attr, number>;
  hp: number;
  hpMax: number;
  pp: number;
  ppMax: number;
  defPhysical: number;
  defMagic: number;
  baseDefMagic: number;
  auraDefMagic: number;
  physReduction: number;
  magicReduction: number;
  attack: AttackSpec;
  alternateAttack?: AttackSpec;
  extraAttacks: AttackSpec[];
  areaAttacks: AttackSpec[];
  fallback?: AttackSpec;
  companion?: CompanionSpec;
  critThreshold: 5 | 6;
  form?: FormSpec;
  formCooldown: number;
  heal?: HealSpec;
  control?: ControlSpec;
  controlUsed: boolean;
  stunSpec?: StunSpec;
  weaponBuff?: WeaponBuffSpec;
  buffs: ActiveBuff[];
  inspiration?: {
    name: string;
    diceSides: 3 | 6;
    bonusFlat: number;
    turnsRemaining: number;
  };
  inspirationSpec?: InspirationSpec;
  bardReaction?: BardReactionSpec;
  dodge?: DodgeSpec;
  dodgeZeroUsed: boolean;
  golpeOportuno?: GolpeOportunoSpec;
  agilidade?: AgilidadeSpec;
  sneak: boolean;
  reactionAvailable: boolean;
  paralyzedTurns: number;
  paralysisDC: number;
  stunnedTurns: number;
  stunDC: number;
  stunImmunityTurns: number;
  nextAttackDisadvantage: boolean;
  physReductionPenalty: number;
  physReductionPenaltyTurns: number;
  impededTurns: number;
  entangleDC: number;
  entangledDamageDice: number;
  entangle?: EntangleSpec;
  stormSpec?: StormSpec;
  summonWolfSpec?: WolfPackSpec;
  berriesSpec?: BerriesSpec;
  wolves?: {
    turnsRemaining: number;
    count: number;
    attackBonus: number;
    diceCount: number;
    diceSides: 3 | 6;
    fixedBonus: number;
  };
  storm?: {
    turnsRemaining: number;
    diceCount: number;
    diceSides: 6;
    fixedBonus: number;
    boltPpCost: number;
  };
  berries?: { count: number; healPerBerry: number };
  concentration?: 'wolves' | 'storm' | 'entangle' | null;
  concentrationTurns: number;
  formPolicy: 'defensive' | 'never' | 'always';
  transformed: boolean;
  tempHp: number;
  normalState?: {
    attrs: Record<Attr, number>;
    defPhysical: number;
    defMagic: number;
    physReduction: number;
    magicReduction: number;
    attack: AttackSpec;
    alternateAttack?: AttackSpec;
  };
}

const CLASS_BY_ID = new Map(CLASSES.map((cls) => [cls.id, cls]));

function melee(
  name: string,
  attr: Attr,
  type: DamageType,
  diceCount: number,
  diceSides: 3 | 6,
  fixedBonus: number,
  extra: Partial<AttackSpec> = {}
): AttackSpec {
  return {
    name,
    attr,
    attackBonus: 0,
    vs: type === 'fisico' ? 'physical' : 'magic',
    type,
    diceCount,
    diceSides,
    fixedBonus,
    usesAttr: 'weapon',
    ppCost: 0,
    ...extra,
  };
}

function spell(
  name: string,
  type: DamageType,
  diceCount: number,
  diceSides: 3 | 6,
  fixedBonus: number,
  ppCost: number,
  extra: Partial<AttackSpec> = {}
): AttackSpec {
  return {
    name,
    attr: 'espirito',
    attackBonus: 0,
    vs: 'magic',
    type,
    diceCount,
    diceSides,
    fixedBonus,
    usesAttr: 'magic',
    ppCost,
    ...extra,
  };
}

const LEVEL_1_PROFILES: Profile[] = [
  {
    id: 'barbaro',
    name: 'Bárbaro',
    classId: 'barbaro',
    level: 1,
    attrs: { corpo: 10, mente: 6, espirito: 4 },
    defPhysical: 20,
    defMagic: 14,
    basePhysReduction: 2, // Couro Simples 1 + Inabalável 1
    baseMagicReduction: 0,
    attack: melee('Martelo de Guerra + Fúria', 'corpo', 'fisico', 2, 3, 4), // 2 da arma + 2 da Fúria
    critThreshold: 6,
  },
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    classId: 'guerreiro',
    level: 1,
    attrs: { corpo: 10, mente: 6, espirito: 4 },
    defPhysical: 22,
    defMagic: 14,
    basePhysReduction: 3, // Couro Trabalhado 2 + Baluarte 1
    baseMagicReduction: 0,
    attack: melee('Espada Curta + Mestre de Armas 1', 'corpo', 'fisico', 1, 3, 2),
    critThreshold: 6,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    classId: 'paladino',
    level: 1,
    attrs: { corpo: 10, mente: 4, espirito: 8 },
    defPhysical: 21,
    defMagic: 19,
    basePhysReduction: 1, // Couro Simples
    baseMagicReduction: 0,
    attack: melee('Maça Cerimonial', 'corpo', 'fisico', 1, 3, 1),
    weaponBuff: {
      name: 'Arma Sagrada NP1',
      ppCost: 3,
      duration: 3,
      attackBonus: 1,
      damageBonus: 1,
    },
    auraDefMagic: 1,
    heal: {
      name: 'Impor Mãos NP1',
      ppCost: 2,
      diceCount: 1,
      diceSides: 3,
      addAttr: true,
      canSelf: false,
      minor: false,
    },
    critThreshold: 6,
  },
  {
    id: 'mago',
    name: 'Mago',
    classId: 'mago',
    level: 1,
    attrs: { corpo: 4, mente: 6, espirito: 10 },
    defPhysical: 20,
    defMagic: 20,
    basePhysReduction: 0,
    baseMagicReduction: 0,
    attack: spell('Rajada Mística (1 PP)', 'mistico', 1, 3, 0, 1),
    areaAttacks: [
      spell('Bola de Fogo NP1 (4 PP)', 'elemental', 1, 3, 1, 4, {
        area: true,
      }),
    ],
    control: {
      name: 'Paralisia NP1',
      ppCost: 2,
      saveMetaBase: 12,
      maxTurns: 2,
    },
    fallback: melee('Adaga', 'mente', 'fisico', 1, 3, 0),
    critThreshold: 6,
  },
  {
    id: 'druida',
    name: 'Druida',
    classId: 'druida',
    level: 1,
    attrs: { corpo: 6, mente: 4, espirito: 10 },
    defPhysical: 20,
    defMagic: 20,
    basePhysReduction: 0,
    baseMagicReduction: 0,
    attack: melee('Foice Druídica (Espírito)', 'espirito', 'fisico', 1, 3, 1),
    extraAttacks: [
      spell('Chicote de Espinhos NP1 (1 PP)', 'fisico', 1, 3, 0, 1, {
        vs: 'physical',
      }),
    ],
    entangle: {
      name: 'Enredar NP1',
      ppCost: 3,
      saveMetaBase: 13,
      maxTurns: 2,
      duration: 3,
      periodicDamageDice: 0,
    },
    storm: {
      name: 'Convocar Relâmpagos NP1',
      ppCost: 4,
      duration: 3,
      boltPpCost: 1,
      diceCount: 3,
      diceSides: 6,
      fixedBonus: 0,
    },
    summonWolves: {
      name: 'Líder da Matilha NP1',
      ppCost: 2,
      duration: 3,
      count: 1,
      attackBonus: 0,
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 0,
    },
    berries: {
      name: 'Bagas de Vida NP1',
      ppCost: 2,
      count: 3,
      healPerBerry: 1,
    },
    formPolicy: 'defensive',
    heal: {
      name: 'Curar Ferimentos NP1',
      ppCost: 2,
      diceCount: 1,
      diceSides: 3,
      addAttr: true,
      canSelf: false,
      minor: false,
    },
    form: {
      name: 'Forma Ágil',
      attrs: { corpo: 6, mente: 12, espirito: 0 },
      defPhysical: 16,
      ownPhysReduction: 0,
      tempHp: 8,
      diceCount: 1,
      diceSides: 3,
      fixedDamage: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    classId: 'clerigo',
    level: 1,
    attrs: { corpo: 6, mente: 4, espirito: 10 },
    defPhysical: 16,
    defMagic: 20,
    basePhysReduction: 1, // Couro Simples
    baseMagicReduction: 0,
    attack: spell('Chama Sagrada (2 PP)', 'radiante', 1, 3, 0, 2),
    areaAttacks: [
      spell('Onda de Trovão NP1 (4 PP)', 'elemental', 2, 3, 0, 4, {
        area: true,
      }),
    ],
    heal: {
      name: 'Curar Ferimentos NP1',
      ppCost: 2,
      diceCount: 1,
      diceSides: 6,
      addAttr: true,
      canSelf: true,
      minor: false,
    },
    fallback: melee('Maça Cerimonial', 'corpo', 'fisico', 1, 3, 1),
    critThreshold: 6,
  },
  {
    id: 'ladino',
    name: 'Ladino',
    classId: 'ladino',
    level: 1,
    attrs: { corpo: 6, mente: 10, espirito: 4 },
    defPhysical: 17,
    defMagic: 14,
    basePhysReduction: 0,
    baseMagicReduction: 0,
    attack: melee('Rapieira', 'mente', 'fisico', 1, 3, 1),
    sneak: true,
    golpeOportuno: { name: 'Golpe Oportuno NP1', ppCost: 2, attackBonus: 0 },
    agilidade: { name: 'Agilidade NP1', ppCost: 4 },
    dodge: { name: 'Esquiva Sobrenatural NP1', ppCost: 2, zeroOncePerCombat: false },
    critThreshold: 6,
  },
  {
    id: 'ranger',
    name: 'Ranger',
    classId: 'ranger',
    level: 1,
    attrs: { corpo: 6, mente: 10, espirito: 4 },
    defPhysical: 16,
    defMagic: 14,
    basePhysReduction: 2, // Couro Trabalhado
    baseMagicReduction: 0,
    attack: melee('Arco Curto + Arquearia 1', 'mente', 'fisico', 1, 3, 2, {
      attackBonus: 1,
    }),
    companion: {
      name: 'Companheiro (Mestre das Feras NP1)',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 0,
      attackBonus: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'bardo',
    name: 'Bardo',
    classId: 'bardo',
    level: 1,
    attrs: { corpo: 6, mente: 10, espirito: 6 },
    defPhysical: 16,
    defMagic: 16,
    basePhysReduction: 1, // Couro Simples
    baseMagicReduction: 0,
    attack: melee('Rapieira + Lâmina Dançante 1', 'mente', 'fisico', 1, 3, 1, {
      attackBonus: 1,
    }),
    alternateAttack: spell('Zombaria Viciosa (1 PP)', 'psiquico', 1, 3, 0, 1, {
      nextAttackDisadvantage: true,
    }),
    extraAttacks: [
      spell('Acorde Ressonante NP1 (2 PP)', 'elemental', 1, 6, 0, 2, {
        physicalResistancePenaltyOnHit: 2,
      }),
    ],
    areaAttacks: [
      spell('Onda Trovejante NP1 (2 PP)', 'elemental', 1, 6, 0, 2, {
        area: true,
      }),
    ],
    heal: {
      name: 'Palavra Curativa NP1',
      ppCost: 2,
      diceCount: 1,
      diceSides: 3,
      addAttr: false,
      canSelf: false,
      minor: true,
    },
    inspiration: {
      name: 'Inspiração Bárdica NP1',
      ppCost: 1,
      diceSides: 3,
      bonusFlat: 0,
      duration: 2,
    },
    stun: {
      name: 'Distorção Sonora NP1',
      ppCost: 2,
      saveMetaBase: 12,
      maxTurns: 1,
      sonicDice: 0,
    },
    bardReaction: { name: 'Palavras Cortantes NP1', diceSides: 3, bonusFlat: 0 },
    critThreshold: 6,
  },
];

const LEVEL_5_PROFILES: Profile[] = [
  {
    id: 'barbaro',
    name: 'Bárbaro',
    classId: 'barbaro',
    level: 5,
    attrs: { corpo: 12, mente: 7, espirito: 5 },
    defPhysical: 22,
    defMagic: 15,
    basePhysReduction: 6, // Brúnea 4 + Inabalável 2
    baseMagicReduction: 0,
    attack: melee('Martelo de Guerra + Fúria', 'corpo', 'fisico', 2, 3, 4),
    critThreshold: 6,
  },
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    classId: 'guerreiro',
    level: 5,
    attrs: { corpo: 12, mente: 7, espirito: 5 },
    defPhysical: 25,
    defMagic: 15,
    basePhysReduction: 7, // Cota de Malha 6 + Baluarte 1
    baseMagicReduction: 0,
    attack: melee('Espada Curta + Mestre de Armas 2', 'corpo', 'fisico', 1, 3, 3),
    critThreshold: 5,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    classId: 'paladino',
    level: 5,
    attrs: { corpo: 12, mente: 5, espirito: 9 },
    defPhysical: 23,
    defMagic: 21,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: melee('Maça', 'corpo', 'fisico', 1, 3, 1),
    weaponBuff: {
      name: 'Arma Sagrada NP2',
      ppCost: 3,
      duration: 3,
      attackBonus: 2,
      damageBonus: 2,
    },
    auraDefMagic: 2,
    heal: {
      name: 'Impor Mãos NP2',
      ppCost: 2,
      diceCount: 2,
      diceSides: 3,
      addAttr: true,
      canSelf: false,
      minor: false,
    },
    critThreshold: 6,
  },
  {
    id: 'mago',
    name: 'Mago',
    classId: 'mago',
    level: 5,
    attrs: { corpo: 5, mente: 7, espirito: 12 },
    defPhysical: 22,
    defMagic: 22,
    basePhysReduction: 0,
    baseMagicReduction: 0,
    attack: spell('Rajada Mística NP2 (1 PP)', 'mistico', 2, 3, 0, 1),
    areaAttacks: [
      spell('Bola de Fogo NP2 (4 PP)', 'elemental', 2, 3, 1, 4, {
        area: true,
      }),
    ],
    control: {
      name: 'Paralisia NP2',
      ppCost: 2,
      saveMetaBase: 12,
      maxTurns: 2,
    },
    fallback: melee('Adaga', 'mente', 'fisico', 1, 3, 0),
    critThreshold: 6,
  },
  {
    id: 'druida',
    name: 'Druida',
    classId: 'druida',
    level: 5,
    attrs: { corpo: 7, mente: 5, espirito: 12 },
    defPhysical: 22,
    defMagic: 22,
    basePhysReduction: 1, // Pele de Árvore NP2
    baseMagicReduction: 0,
    attack: melee('Foice Druídica (Espírito)', 'espirito', 'fisico', 1, 3, 1),
    extraAttacks: [
      spell('Chicote de Espinhos NP2 (1 PP)', 'fisico', 2, 3, 0, 1, {
        vs: 'physical',
      }),
    ],
    entangle: {
      name: 'Enredar NP2',
      ppCost: 3,
      saveMetaBase: 13,
      maxTurns: 2,
      duration: 3,
      periodicDamageDice: 0,
    },
    storm: {
      name: 'Convocar Relâmpagos NP2',
      ppCost: 4,
      duration: 3,
      boltPpCost: 1,
      diceCount: 3,
      diceSides: 6,
      fixedBonus: 2,
    },
    summonWolves: {
      name: 'Líder da Matilha NP2',
      ppCost: 2,
      duration: 3,
      count: 2,
      attackBonus: 2,
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 2,
    },
    berries: {
      name: 'Bagas de Vida NP2',
      ppCost: 2,
      count: 4,
      healPerBerry: 2,
    },
    formPolicy: 'defensive',
    heal: {
      name: 'Curar Ferimentos NP2',
      ppCost: 2,
      diceCount: 2,
      diceSides: 3,
      addAttr: true,
      canSelf: false,
      minor: false,
    },
    form: {
      name: 'Forma Predador',
      attrs: { corpo: 11, mente: 10, espirito: 0 },
      defPhysical: 15,
      ownPhysReduction: 0,
      tempHp: 14,
      diceCount: 1,
      diceSides: 3,
      fixedDamage: 2,
    },
    critThreshold: 6,
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    classId: 'clerigo',
    level: 5,
    attrs: { corpo: 7, mente: 5, espirito: 12 },
    defPhysical: 17,
    defMagic: 22,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: spell('Chama Sagrada NP2 (2 PP)', 'radiante', 2, 3, 0, 2),
    areaAttacks: [
      spell('Onda de Trovão NP2 (4 PP)', 'elemental', 2, 3, 1, 4, {
        area: true,
      }),
    ],
    heal: {
      name: 'Curar Ferimentos NP2',
      ppCost: 2,
      diceCount: 2,
      diceSides: 6,
      addAttr: true,
      canSelf: true,
      minor: false,
    },
    fallback: melee('Maça Cerimonial', 'corpo', 'fisico', 1, 3, 1),
    critThreshold: 6,
  },
  {
    id: 'ladino',
    name: 'Ladino',
    classId: 'ladino',
    level: 5,
    attrs: { corpo: 7, mente: 12, espirito: 5 },
    defPhysical: 17,
    defMagic: 15,
    basePhysReduction: 2, // Couro Trabalhado
    baseMagicReduction: 0,
    attack: melee('Rapieira', 'mente', 'fisico', 1, 3, 1),
    sneak: true,
    golpeOportuno: { name: 'Golpe Oportuno NP2', ppCost: 1, attackBonus: 0 },
    agilidade: { name: 'Agilidade NP2', ppCost: 3 },
    dodge: { name: 'Esquiva Sobrenatural NP2', ppCost: 2, zeroOncePerCombat: false },
    critThreshold: 6,
  },
  {
    id: 'ranger',
    name: 'Ranger',
    classId: 'ranger',
    level: 5,
    attrs: { corpo: 7, mente: 12, espirito: 5 },
    defPhysical: 17,
    defMagic: 15,
    basePhysReduction: 4, // Brúnea
    baseMagicReduction: 0,
    attack: melee('Arco Longo + Arquearia 2', 'mente', 'fisico', 1, 3, 4, {
      attackBonus: 2,
    }),
    companion: {
      name: 'Companheiro (Mestre das Feras NP2)',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 3,
      attackBonus: 2,
    },
    critThreshold: 6,
  },
  {
    id: 'bardo',
    name: 'Bardo',
    classId: 'bardo',
    level: 5,
    attrs: { corpo: 7, mente: 12, espirito: 7 },
    defPhysical: 17,
    defMagic: 17,
    basePhysReduction: 2, // Couro Trabalhado
    baseMagicReduction: 0,
    attack: melee('Rapieira + Lâmina Dançante 2', 'mente', 'fisico', 1, 3, 2, {
      attackBonus: 1,
    }),
    alternateAttack: spell('Zombaria Viciosa NP2 (1 PP)', 'psiquico', 2, 3, 0, 1, {
      nextAttackDisadvantage: true,
    }),
    extraAttacks: [
      spell('Acorde Ressonante NP2 (2 PP)', 'elemental', 1, 6, 1, 2, {
        physicalResistancePenaltyOnHit: 2,
      }),
    ],
    areaAttacks: [
      spell('Onda Trovejante NP2 (2 PP)', 'elemental', 1, 6, 1, 2, {
        area: true,
      }),
    ],
    heal: {
      name: 'Palavra Curativa NP2',
      ppCost: 2,
      diceCount: 2,
      diceSides: 3,
      addAttr: false,
      canSelf: false,
      minor: true,
    },
    inspiration: {
      name: 'Inspiração Bárdica NP2',
      ppCost: 1,
      diceSides: 3,
      bonusFlat: 1,
      duration: 3,
    },
    stun: {
      name: 'Distorção Sonora NP2',
      ppCost: 2,
      saveMetaBase: 12,
      maxTurns: 2,
      sonicDice: 0,
    },
    bardReaction: { name: 'Palavras Cortantes NP2', diceSides: 6, bonusFlat: 0 },
    critThreshold: 6,
  },
];

const LEVEL_10_PROFILES: Profile[] = [
  {
    id: 'barbaro',
    name: 'Bárbaro',
    classId: 'barbaro',
    level: 10,
    attrs: { corpo: 14, mente: 8, espirito: 6 },
    defPhysical: 24,
    defMagic: 16,
    basePhysReduction: 11, // Placas 8 + Inabalável 3
    baseMagicReduction: 0,
    attack: melee('Martelo de Guerra + Fúria', 'corpo', 'fisico', 2, 3, 4),
    critThreshold: 6,
  },
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    classId: 'guerreiro',
    level: 10,
    attrs: { corpo: 14, mente: 8, espirito: 6 },
    defPhysical: 28,
    defMagic: 16,
    basePhysReduction: 9, // Placas 8 + Baluarte 1
    baseMagicReduction: 0,
    attack: melee('Espada Curta + Mestre de Armas 3', 'corpo', 'fisico', 1, 3, 4),
    critThreshold: 5,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    classId: 'paladino',
    level: 10,
    attrs: { corpo: 14, mente: 6, espirito: 10 },
    defPhysical: 25,
    defMagic: 23,
    basePhysReduction: 8, // Placas
    baseMagicReduction: 0,
    attack: melee('Maça', 'corpo', 'fisico', 1, 3, 1),
    weaponBuff: {
      name: 'Arma Sagrada NP3',
      ppCost: 3,
      duration: 3,
      attackBonus: 3,
      damageBonus: 3,
      typeOverride: 'radiante',
    },
    auraDefMagic: 3,
    heal: {
      name: 'Impor Mãos NP3',
      ppCost: 2,
      diceCount: 3,
      diceSides: 3,
      addAttr: true,
      canSelf: false,
      minor: false,
    },
    critThreshold: 6,
  },
  {
    id: 'mago',
    name: 'Mago',
    classId: 'mago',
    level: 10,
    attrs: { corpo: 6, mente: 8, espirito: 14 },
    defPhysical: 24,
    defMagic: 24,
    basePhysReduction: 0,
    baseMagicReduction: 0,
    attack: spell('Rajada Mística NP3 (1 PP)', 'mistico', 3, 3, 0, 1),
    areaAttacks: [
      spell('Bola de Fogo NP3 (4 PP)', 'elemental', 3, 3, 1, 4, {
        area: true,
      }),
    ],
    control: {
      name: 'Paralisia NP3',
      ppCost: 2,
      saveMetaBase: 12,
      maxTurns: 2,
    },
    fallback: melee('Adaga', 'mente', 'fisico', 1, 3, 0),
    critThreshold: 6,
  },
  {
    id: 'druida',
    name: 'Druida',
    classId: 'druida',
    level: 10,
    attrs: { corpo: 8, mente: 6, espirito: 14 },
    defPhysical: 24,
    defMagic: 24,
    basePhysReduction: 2, // Pele de Árvore NP3
    baseMagicReduction: 0,
    attack: melee('Foice Druídica (Espírito)', 'espirito', 'fisico', 1, 3, 1),
    extraAttacks: [
      spell('Chicote de Espinhos NP3 (1 PP)', 'fisico', 3, 3, 0, 1, {
        vs: 'physical',
      }),
    ],
    entangle: {
      name: 'Enredar NP3',
      ppCost: 3,
      saveMetaBase: 13,
      maxTurns: 2,
      duration: 3,
      periodicDamageDice: 1,
    },
    storm: {
      name: 'Convocar Relâmpagos NP3',
      ppCost: 4,
      duration: 3,
      boltPpCost: 1,
      diceCount: 4,
      diceSides: 6,
      fixedBonus: 0,
    },
    summonWolves: {
      name: 'Líder da Matilha NP3',
      ppCost: 2,
      duration: 3,
      count: 3,
      attackBonus: 5,
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 5,
    },
    berries: {
      name: 'Bagas de Vida NP3',
      ppCost: 2,
      count: 5,
      healPerBerry: 3,
    },
    formPolicy: 'defensive',
    heal: {
      name: 'Curar Ferimentos NP3',
      ppCost: 2,
      diceCount: 3,
      diceSides: 3,
      addAttr: true,
      canSelf: false,
      minor: false,
    },
    form: {
      name: 'Forma Robusta',
      attrs: { corpo: 15, mente: 7, espirito: 0 },
      defPhysical: 16,
      ownPhysReduction: 2,
      tempHp: 22,
      diceCount: 2,
      diceSides: 3,
      fixedDamage: 2,
    },
    critThreshold: 6,
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    classId: 'clerigo',
    level: 10,
    attrs: { corpo: 8, mente: 6, espirito: 14 },
    defPhysical: 18,
    defMagic: 24,
    basePhysReduction: 8, // Placas
    baseMagicReduction: 0,
    attack: spell('Chama Sagrada NP3 (2 PP)', 'radiante', 3, 3, 0, 2),
    areaAttacks: [
      spell('Onda de Trovão NP3 (4 PP)', 'elemental', 3, 3, 0, 4, {
        area: true,
      }),
    ],
    heal: {
      name: 'Curar Ferimentos NP3',
      ppCost: 2,
      diceCount: 3,
      diceSides: 6,
      addAttr: true,
      canSelf: true,
      minor: false,
    },
    fallback: melee('Maça Cerimonial', 'corpo', 'fisico', 1, 3, 1),
    critThreshold: 6,
  },
  {
    id: 'ladino',
    name: 'Ladino',
    classId: 'ladino',
    level: 10,
    attrs: { corpo: 8, mente: 14, espirito: 6 },
    defPhysical: 18,
    defMagic: 16,
    basePhysReduction: 4, // Brúnea
    baseMagicReduction: 0,
    attack: melee('Rapieira', 'mente', 'fisico', 1, 3, 1),
    sneak: true,
    golpeOportuno: { name: 'Golpe Oportuno NP3', ppCost: 1, attackBonus: 1 },
    agilidade: { name: 'Agilidade NP3', ppCost: 3 },
    dodge: { name: 'Esquiva Sobrenatural NP3', ppCost: 2, zeroOncePerCombat: true },
    critThreshold: 6,
  },
  {
    id: 'ranger',
    name: 'Ranger',
    classId: 'ranger',
    level: 10,
    attrs: { corpo: 8, mente: 14, espirito: 6 },
    defPhysical: 18,
    defMagic: 16,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: melee('Arco Composto + Arquearia 3', 'mente', 'fisico', 2, 3, 5, {
      attackBonus: 3,
    }),
    companion: {
      name: 'Companheiro (Mestre das Feras NP3)',
      diceCount: 2,
      diceSides: 3,
      fixedBonus: 5,
      attackBonus: 5,
    },
    critThreshold: 6,
  },
  {
    id: 'bardo',
    name: 'Bardo',
    classId: 'bardo',
    level: 10,
    attrs: { corpo: 8, mente: 14, espirito: 8 },
    defPhysical: 18,
    defMagic: 18,
    basePhysReduction: 4, // Brúnea
    baseMagicReduction: 0,
    attack: melee('Rapieira + Lâmina Dançante 3', 'mente', 'fisico', 1, 3, 2, {
      attackBonus: 2,
    }),
    alternateAttack: spell('Zombaria Viciosa NP3 (1 PP)', 'psiquico', 3, 3, 0, 1, {
      nextAttackDisadvantage: true,
    }),
    extraAttacks: [
      spell('Acorde Ressonante NP3 (2 PP)', 'elemental', 2, 6, 0, 2, {
        physicalResistancePenaltyOnHit: 2,
      }),
    ],
    areaAttacks: [
      spell('Onda Trovejante NP3 (2 PP)', 'elemental', 2, 6, 0, 2, {
        area: true,
      }),
    ],
    heal: {
      name: 'Palavra Curativa NP3',
      ppCost: 2,
      diceCount: 3,
      diceSides: 3,
      addAttr: false,
      canSelf: false,
      minor: true,
    },
    inspiration: {
      name: 'Inspiração Bárdica NP3',
      ppCost: 1,
      diceSides: 6,
      bonusFlat: 0,
      duration: 4,
    },
    stun: {
      name: 'Distorção Sonora NP3',
      ppCost: 2,
      saveMetaBase: 12,
      maxTurns: 2,
      sonicDice: 1,
    },
    bardReaction: { name: 'Palavras Cortantes NP3', diceSides: 6, bonusFlat: 2 },
    critThreshold: 6,
  },
];

const PROFILES_BY_LEVEL: Record<Level, Profile[]> = {
  1: LEVEL_1_PROFILES,
  5: LEVEL_5_PROFILES,
  10: LEVEL_10_PROFILES,
};

const LEVELS: Level[] = [1, 5, 10];

/** Blocos do bestiário v3.9 (Res já inclui o +1 da versão). */
const MONSTERS_V39: MonsterSpec[] = [
  {
    id: 'rato',
    name: 'Rato Gigante',
    level: 1,
    pv: 12,
    attrs: { corpo: 7, mente: 8, espirito: 7 },
    defPhysical: 9,
    defMagic: 10,
    res: 2,
    attack: {
      name: 'Mordida',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
    },
  },
  {
    id: 'goblin',
    name: 'Goblin',
    level: 1,
    pv: 14,
    attrs: { corpo: 8, mente: 7, espirito: 7 },
    defPhysical: 10,
    defMagic: 11,
    res: 3,
    attack: {
      name: 'Adaga',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 6,
      fixedBonus: 0,
    },
  },
  {
    id: 'gigante',
    name: 'Gigante da Colina',
    level: 5,
    pv: 45,
    attrs: { corpo: 12, mente: 11, espirito: 11 },
    defPhysical: 17,
    defMagic: 18,
    res: 7,
    attack: {
      name: 'Porrete',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 2,
      diceSides: 6,
      fixedBonus: 4,
    },
  },
  {
    id: 'anhanga',
    name: 'Anhangá',
    level: 5,
    pv: 38,
    attrs: { corpo: 11, mente: 12, espirito: 12 },
    defPhysical: 17,
    defMagic: 19,
    res: 7,
    attack: {
      name: 'Chamas (Fogo)',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'magic',
      type: 'elemental',
      diceCount: 2,
      diceSides: 6,
      fixedBonus: 3,
    },
  },
  {
    id: 'dragao',
    name: 'Dragão Ancestral',
    level: 10,
    pv: 140,
    attrs: { corpo: 18, mente: 16, espirito: 18 },
    defPhysical: 23,
    defMagic: 23,
    res: 13,
    attack: {
      name: 'Garras e mordida',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 4,
      diceSides: 6,
      fixedBonus: 4,
    },
  },
  {
    id: 'tau',
    name: 'Tau',
    level: 10,
    pv: 140,
    attrs: { corpo: 18, mente: 17, espirito: 18 },
    defPhysical: 23,
    defMagic: 24,
    res: 13,
    attack: {
      name: 'Sombra necrótica',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'magic',
      type: 'mistico',
      diceCount: 4,
      diceSides: 6,
      fixedBonus: 4,
    },
  },
  {
    id: 'supremo-fisico',
    name: 'Supremo de Referência (físico)',
    level: 10,
    pv: 115,
    attrs: { corpo: 17, mente: 16, espirito: 16 },
    defPhysical: 22,
    defMagic: 23,
    res: 12,
    attack: {
      name: 'Golpe pesado',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 3,
      diceSides: 6,
      fixedBonus: 6,
    },
  },
  {
    id: 'supremo-magico',
    name: 'Supremo de Referência (mágico)',
    level: 10,
    pv: 115,
    attrs: { corpo: 17, mente: 16, espirito: 16 },
    defPhysical: 22,
    defMagic: 23,
    res: 12,
    attack: {
      name: 'Rajada elemental',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'magic',
      type: 'elemental',
      diceCount: 3,
      diceSides: 6,
      fixedBonus: 6,
    },
  },
];

interface MonsterOverride {
  pv?: number;
  defPhysical?: number;
  defMagic?: number;
  res?: number;
  atk?: Partial<Pick<AttackSpec, 'diceCount' | 'diceSides' | 'fixedBonus' | 'type' | 'vs'>>;
}

/**
 * Ajustes de monstros da v3.10 por id do bloco de referência do harness.
 * Preenchido nas etapas 4 (Nv 9–10) e 5 (Nv 5–8); os demais blocos do
 * bestiário são atualizados no manual na mesma etapa.
 */
const MONSTER_OVERRIDES_V310: Record<string, MonsterOverride> = {
  gigante: {
    pv: 45,
    defPhysical: 18,
    defMagic: 19,
    res: 8,
    atk: { fixedBonus: 6 },
  },
  anhanga: {
    pv: 38,
    defPhysical: 18,
    defMagic: 20,
    res: 8,
    atk: { fixedBonus: 5 },
  },
  dragao: {
    pv: 105,
    defPhysical: 20,
    defMagic: 21,
    res: 11,
    atk: { fixedBonus: 3 },
  },
  tau: {
    pv: 105,
    defPhysical: 20,
    defMagic: 21,
    res: 11,
    atk: { diceCount: 3, fixedBonus: 4 },
  },
  'supremo-fisico': {
    pv: 95,
    defPhysical: 20,
    defMagic: 21,
    res: 10,
    atk: { diceCount: 3, fixedBonus: 4 },
  },
  'supremo-magico': {
    pv: 95,
    defPhysical: 20,
    defMagic: 21,
    res: 10,
    atk: { diceCount: 3, fixedBonus: 4 },
  },
};

function getMonsters(rules: ScenarioRules): MonsterSpec[] {
  if (rules.monsterSet === 'v39') return MONSTERS_V39;
  return MONSTERS_V39.map((monster) => {
    const override = MONSTER_OVERRIDES_V310[monster.id];
    return {
      ...monster,
      attrs: { ...monster.attrs },
      pv: override?.pv ?? monster.pv,
      defPhysical: override?.defPhysical ?? monster.defPhysical,
      defMagic: override?.defMagic ?? monster.defMagic,
      res: override?.res ?? monster.res,
      attack: { ...monster.attack, ...(override?.atk ?? {}) },
    };
  });
}

const MAGIC_REFERENCE_LEVEL_1: MonsterSpec = {
  id: 'ref-magico-nv1',
  name: 'Ataque mágico de referência (1d6)',
  level: 1,
  pv: 14,
  attrs: { corpo: 8, mente: 7, espirito: 7 },
  defPhysical: 10,
  defMagic: 11,
  res: 3,
  attack: {
    name: 'Rajada mística',
    attr: 'corpo',
    attackBonus: 0,
    vs: 'magic',
    type: 'mistico',
    diceCount: 1,
    diceSides: 6,
    fixedBonus: 0,
  },
};

function getPhysicalMonster(rules: ScenarioRules, level: Level): MonsterSpec {
  const id = level === 1 ? 'goblin' : level === 5 ? 'gigante' : 'dragao';
  return getMonsters(rules).find((monster) => monster.id === id)!;
}

function getMagicMonster(rules: ScenarioRules, level: Level): MonsterSpec {
  if (level === 1) return MAGIC_REFERENCE_LEVEL_1;
  const id = level === 5 ? 'anhanga' : 'tau';
  return getMonsters(rules).find((monster) => monster.id === id)!;
}

function getTeamMonster(rules: ScenarioRules, level: Level): MonsterSpec {
  const id = level === 1 ? 'goblin' : level === 5 ? 'gigante' : 'dragao';
  return getMonsters(rules).find((monster) => monster.id === id)!;
}

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function d(rng: () => number, sides: number): number {
  return 1 + Math.floor(rng() * sides);
}

function roll3d6(rng: () => number): number {
  return d(rng, 6) + d(rng, 6) + d(rng, 6);
}

function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

const D6_SUM_COUNTS = (() => {
  const counts = Array.from({ length: 19 }, () => 0);
  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      for (let c = 1; c <= 6; c += 1) counts[a + b + c] += 1;
    }
  }
  return counts;
})();

const D6_MODE_SUM_COUNTS: Record<RollMode, number[]> = (() => {
  const counts: Record<RollMode, number[]> = {
    normal: D6_SUM_COUNTS,
    adv: Array.from({ length: 19 }, () => 0),
    disadv: Array.from({ length: 19 }, () => 0),
  };
  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      for (let c = 1; c <= 6; c += 1) {
        for (let e = 1; e <= 6; e += 1) {
          const dice = [a, b, c, e].sort((x, y) => y - x);
          counts.adv[dice[0] + dice[1] + dice[2]] += 1;
          const low = [a, b, c, e].sort((x, y) => x - y);
          counts.disadv[low[0] + low[1] + low[2]] += 1;
        }
      }
    }
  }
  return counts;
})();

function hitChance(needed: number): number {
  if (needed <= 3) return 1;
  if (needed > 18) return 0;
  let favorable = 0;
  for (let sum = needed; sum <= 18; sum += 1) favorable += D6_SUM_COUNTS[sum];
  return favorable / 216;
}

function hitChanceMode(needed: number, mode: RollMode): number {
  if (mode === 'normal') return hitChance(needed);
  if (needed <= 3) return 1;
  if (needed > 18) return 0;
  let favorable = 0;
  for (let sum = needed; sum <= 18; sum += 1) {
    favorable += D6_MODE_SUM_COUNTS[mode][sum];
  }
  return favorable / 1296;
}

function naturalResistance(attr: number, rules: ScenarioRules): number {
  return Math.max(0, Math.floor(Math.max(0, attr) / rules.naturalDiv));
}

function formNaturalResistance(attr: number, rules: ScenarioRules): number {
  if (rules.formNaturalDiv === null) return 0;
  return Math.max(0, Math.floor(Math.max(0, attr) / rules.formNaturalDiv));
}

/** Aplica os ajustes de cenário ao ataque alternativo do Bardo (Zombaria Viciosa). */
function applyScenarioAlternateAttack(
  profile: Profile,
  rules: ScenarioRules
): AttackSpec | undefined {
  if (!profile.alternateAttack) return undefined;
  if (
    profile.classId !== 'bardo' ||
    profile.alternateAttack.type !== 'psiquico'
  ) {
    return { ...profile.alternateAttack };
  }
  const rank = profile.level === 1 ? 0 : profile.level === 5 ? 1 : 2;
  return {
    ...profile.alternateAttack,
    fixedBonus: rules.zombariaFixedByRank[rank],
  };
}

function buildPc(profile: Profile, rules: ScenarioRules): Actor {
  const cls = CLASS_BY_ID.get(profile.classId);
  if (!cls) throw new Error(`Classe ausente: ${profile.classId}`);
  const levelGain = Math.round(1.5 * Math.floor(profile.level / 2));
  const hpMax =
    profile.attrs.corpo +
    cls.pvDice * 2 +
    cls.pvBonus +
    levelGain +
    5;
  const ppMax =
    profile.attrs.espirito +
    cls.ppDice * 2 +
    cls.ppBonus +
    levelGain +
    5;
  const naturalPhys = naturalResistance(profile.attrs.corpo, rules);
  const naturalMagic = naturalResistance(profile.attrs.espirito, rules);
  let attack = profile.attack;
  if (profile.classId === 'clerigo') {
    const rank = profile.level === 1 ? 0 : profile.level === 5 ? 1 : 2;
    const diceCount = rules.chama.diceByRank[rank];
    const fixedBonus = rules.chama.fixedByRank[rank];
    attack = {
      ...profile.attack,
      name: `Chama Sagrada ${rules.chama.ppCost} PP (${diceCount}d3${
        fixedBonus > 0 ? `+${fixedBonus}` : ''
      })`,
      diceCount,
      fixedBonus,
      ppCost: rules.chama.ppCost,
    };
  }
  const auraDefMagic = profile.auraDefMagic ?? 0;
  const baseDefMagic = profile.defMagic - auraDefMagic;
  return {
    id: profile.id,
    name: profile.name,
    classId: profile.classId,
    level: profile.level,
    attrs: { ...profile.attrs },
    hp: hpMax,
    hpMax,
    pp: ppMax,
    ppMax,
    defPhysical: profile.defPhysical,
    defMagic: baseDefMagic + auraDefMagic,
    baseDefMagic,
    auraDefMagic,
    physReduction: profile.basePhysReduction + naturalPhys,
    magicReduction: profile.baseMagicReduction + naturalMagic,
    attack,
    alternateAttack: applyScenarioAlternateAttack(profile, rules),
    extraAttacks: (profile.extraAttacks ?? []).map((entry) => ({ ...entry })),
    areaAttacks: (profile.areaAttacks ?? []).map((entry) => ({ ...entry })),
    fallback: profile.fallback ? { ...profile.fallback } : undefined,
    companion: profile.companion ? { ...profile.companion } : undefined,
    form: profile.form
      ? { ...profile.form, attrs: { ...profile.form.attrs } }
      : undefined,
    transformed: false,
    tempHp: 0,
    formCooldown: 0,
    heal: profile.heal ? { ...profile.heal } : undefined,
    control: profile.control ? { ...profile.control } : undefined,
    controlUsed: false,
    stunSpec: profile.stun ? { ...profile.stun } : undefined,
    weaponBuff: profile.weaponBuff ? { ...profile.weaponBuff } : undefined,
    buffs: [],
    inspirationSpec: profile.inspiration ? { ...profile.inspiration } : undefined,
    bardReaction: profile.bardReaction ? { ...profile.bardReaction } : undefined,
    dodge: profile.dodge ? { ...profile.dodge } : undefined,
    dodgeZeroUsed: false,
    golpeOportuno: profile.golpeOportuno
      ? { ...profile.golpeOportuno }
      : undefined,
    agilidade: profile.agilidade ? { ...profile.agilidade } : undefined,
    sneak: Boolean(profile.sneak),
    reactionAvailable: true,
    paralyzedTurns: 0,
    paralysisDC: 0,
    stunnedTurns: 0,
    stunDC: 0,
    stunImmunityTurns: 0,
    nextAttackDisadvantage: false,
    physReductionPenalty: 0,
    physReductionPenaltyTurns: 0,
    impededTurns: 0,
    entangleDC: 0,
    entangledDamageDice: 0,
    entangle: profile.entangle ? { ...profile.entangle } : undefined,
    stormSpec: profile.storm ? { ...profile.storm } : undefined,
    summonWolfSpec: profile.summonWolves
      ? { ...profile.summonWolves }
      : undefined,
    berriesSpec: profile.berries ? { ...profile.berries } : undefined,
    concentration: null,
    concentrationTurns: 0,
    formPolicy: profile.formPolicy ?? 'defensive',
    critThreshold: profile.critThreshold,
  };
}

function buildMonster(monster: MonsterSpec, _rules: ScenarioRules): Actor {
  const res = monster.res;
  return {
    id: monster.id,
    name: monster.name,
    classId: 'monster',
    level: monster.level,
    attrs: { ...monster.attrs },
    hp: monster.pv,
    hpMax: monster.pv,
    pp: 0,
    ppMax: 0,
    defPhysical: monster.defPhysical,
    defMagic: monster.defMagic,
    baseDefMagic: monster.defMagic,
    auraDefMagic: 0,
    physReduction: res,
    magicReduction: res,
    attack: {
      ...monster.attack,
      usesAttr: 'none',
      ppCost: 0,
    },
    extraAttacks: [],
    areaAttacks: [],
    transformed: false,
    tempHp: 0,
    formCooldown: 0,
    controlUsed: false,
    buffs: [],
    dodgeZeroUsed: false,
    sneak: false,
    reactionAvailable: true,
    paralyzedTurns: 0,
    paralysisDC: 0,
    stunnedTurns: 0,
    stunDC: 0,
    stunImmunityTurns: 0,
    nextAttackDisadvantage: false,
    physReductionPenalty: 0,
    physReductionPenaltyTurns: 0,
    impededTurns: 0,
    entangleDC: 0,
    entangledDamageDice: 0,
    concentration: null,
    concentrationTurns: 0,
    formPolicy: 'defensive',
    critThreshold: 6,
  };
}

function baseAttributeForAttack(attack: AttackSpec, attacker: Actor): number {
  if (attack.usesAttr === 'none') return 0;
  if (attack.usesAttr === 'magic') return attacker.attrs.espirito;
  if (attack.usesAttr === 'explicit-espirito') return attacker.attrs.espirito;
  if (attack.usesAttr === 'explicit-mente') return attacker.attrs.mente;
  if (attack.usesAttr === 'explicit-corpo') return attacker.attrs.corpo;
  return attacker.attrs[attack.attr];
}

function attackAttributeBonus(
  attack: AttackSpec,
  attacker: Actor,
  _rules?: ScenarioRules
): number {
  return Math.floor(baseAttributeForAttack(attack, attacker));
}

interface AttackRollResult {
  hit: boolean;
  critical: boolean;
  chaotic: boolean;
  proeza: boolean;
}

type RollMode = 'normal' | 'adv' | 'disadv';

function rollKeptDice(rng: () => number, mode: RollMode): number[] {
  if (mode === 'normal') return [d(rng, 6), d(rng, 6), d(rng, 6)];
  const rolled = [d(rng, 6), d(rng, 6), d(rng, 6), d(rng, 6)];
  rolled.sort((a, b) => (mode === 'adv' ? b - a : a - b));
  return rolled.slice(0, 3);
}

function attackRollModeFor(
  attacker: Actor,
  defender: Actor,
  extraDisadvantage = false
): RollMode {
  const advantage = defender.impededTurns > 0;
  const disadvantage =
    attacker.impededTurns > 0 ||
    extraDisadvantage ||
    attacker.nextAttackDisadvantage;
  if (advantage && !disadvantage) return 'adv';
  if (disadvantage && !advantage) return 'disadv';
  return 'normal';
}

/** Consome a Desvantagem do próximo ataque (Zombaria Viciosa). */
function consumeNextAttackDisadvantage(attacker: Actor): boolean {
  if (!attacker.nextAttackDisadvantage) return false;
  attacker.nextAttackDisadvantage = false;
  return true;
}

function resolveAttackRoll(
  rng: () => number,
  attackTotal: number,
  targetDefense: number,
  critThreshold: 5 | 6,
  mode: RollMode = 'normal'
): AttackRollResult {
  const dice = rollKeptDice(rng, mode);
  const sixes = dice.filter((die) => die === 6).length;
  const ones = dice.filter((die) => die === 1).length;
  const critFaces = dice.filter((die) => die >= critThreshold).length;
  if (ones >= 2) {
    return { hit: false, critical: false, chaotic: false, proeza: false };
  }
  if (sixes >= 2) {
    return { hit: true, critical: true, chaotic: sixes === 3, proeza: false };
  }
  if (critFaces >= 2) {
    return { hit: true, critical: true, chaotic: false, proeza: false };
  }
  const allSame = dice[0] === dice[1] && dice[1] === dice[2];
  if (allSame && dice[0] >= 2 && dice[0] <= 5) {
    return { hit: true, critical: false, chaotic: false, proeza: true };
  }
  const total = dice[0] + dice[1] + dice[2] + attackTotal;
  return {
    hit: total >= targetDefense,
    critical: false,
    chaotic: false,
    proeza: false,
  };
}

function rollRawDamage(
  rng: () => number,
  attack: AttackSpec,
  attacker: Actor,
  rules: ScenarioRules,
  roll: AttackRollResult
): number {
  const bonus = attack.fixedBonus + attackAttributeBonus(attack, attacker, rules);
  if (roll.chaotic) {
    const maxDice = attack.diceCount * attack.diceSides + 6;
    return maxDice * 2 + bonus;
  }
  let total = bonus;
  for (let i = 0; i < attack.diceCount; i += 1) {
    total += d(rng, attack.diceSides);
  }
  if (roll.critical) total += d(rng, 6);
  return total;
}

function effectivePhysReduction(target: Actor): number {
  return Math.max(0, target.physReduction - target.physReductionPenalty);
}

function damageReductionFor(
  type: DamageType,
  target: Actor,
  rules: ScenarioRules
): number {
  if (type === 'fisico') return effectivePhysReduction(target);
  if (type === 'psiquico' || type === 'radiante') {
    return Math.floor(target.magicReduction / rules.specialMagicDiv);
  }
  return target.magicReduction;
}

function expectedFinalDamage(
  raw: number,
  type: DamageType,
  target: Actor,
  rules: ScenarioRules
): number {
  if (raw <= 0) return 0;
  const reduction = damageReductionFor(type, target, rules);
  return Math.max(Math.max(1, Math.floor(raw / 3)), raw - reduction);
}

function applyDamage(
  raw: number,
  type: DamageType,
  target: Actor,
  chaotic: boolean,
  rules: ScenarioRules
): number {
  if (raw <= 0) return 0;
  if (chaotic) return raw;
  return expectedFinalDamage(raw, type, target, rules);
}

function effectiveAttackFor(attack: AttackSpec, actor: Actor): AttackSpec {
  if (attack.usesAttr !== 'weapon') return attack;
  const buff = actor.buffs.find((entry) => entry.turnsRemaining > 0);
  if (!buff) return attack;
  const type = buff.typeOverride ?? attack.type;
  return {
    ...attack,
    name: `${attack.name} + ${buff.name}`,
    attackBonus: attack.attackBonus + buff.attackBonus,
    fixedBonus: attack.fixedBonus + buff.damageBonus,
    type,
    vs: buff.typeOverride
      ? buff.typeOverride === 'fisico'
        ? 'physical'
        : 'magic'
      : attack.vs,
  };
}

function consumeInspiration(rng: () => number, actor: Actor): number {
  if (!actor.inspiration) return 0;
  const inspiration = actor.inspiration;
  actor.inspiration = undefined;
  return d(rng, inspiration.diceSides) + inspiration.bonusFlat;
}

function attackHitChance(
  attack: AttackSpec,
  attacker: Actor,
  defender: Actor,
  mode: RollMode = 'normal'
): number {
  const attackTotal = attacker.attrs[attack.attr] + attack.attackBonus;
  const targetDefense =
    attack.vs === 'magic' ? defender.defMagic : defender.defPhysical;
  return hitChanceMode(targetDefense - attackTotal, mode);
}

function estimateAttackDamage(
  attack: AttackSpec,
  attacker: Actor,
  defender: Actor,
  rules: ScenarioRules,
  sneakContext = false,
  mode: RollMode = 'normal',
  extraPhysPenalty = 0
): number {
  const chance = attackHitChance(attack, attacker, defender, mode);
  let raw =
    attack.fixedBonus +
    attackAttributeBonus(attack, attacker, rules) +
    (attack.diceCount * (attack.diceSides + 1)) / 2;
  if (sneakContext && attacker.sneak && attack.usesAttr === 'weapon') {
    raw += 2; // média de +1d3 do Ataque Furtivo
  }
  const baseReduction = damageReductionFor(attack.type, defender, rules);
  const reduction =
    attack.type === 'fisico'
      ? Math.max(0, baseReduction - extraPhysPenalty)
      : baseReduction;
  const final = Math.max(
    Math.max(1, Math.floor(raw / 3)),
    raw - reduction
  );
  return chance * final;
}

/**
 * Valor tático de ataques com efeito de controle (Zombaria/Acorde):
 * dano esperado + dano evitado/amplificado pelo rider, para a IA escolher
 * controle em vez de apenas comparar dano bruto.
 */
function estimateAttackControlValue(
  attack: AttackSpec,
  attacker: Actor,
  defender: Actor,
  rules: ScenarioRules
): number {
  const mode = attackRollModeFor(attacker, defender);
  const chance = attackHitChance(attack, attacker, defender, mode);
  let value = 0;

  if (attack.nextAttackDisadvantage && !defender.nextAttackDisadvantage) {
    const incomingAttack = effectiveAttackFor(defender.attack, defender);
    const normal = estimateAttackDamage(
      incomingAttack,
      defender,
      attacker,
      rules,
      false,
      'normal'
    );
    const disadv = estimateAttackDamage(
      incomingAttack,
      defender,
      attacker,
      rules,
      false,
      'disadv'
    );
    value += chance * Math.max(0, normal - disadv);
  }

  if (
    attack.physicalResistancePenaltyOnHit &&
    defender.physReductionPenaltyTurns === 0
  ) {
    const dc = 12 + attacker.attrs.espirito;
    const failChance = 1 - hitChance(dc - defender.attrs.corpo);
    const followUp = effectiveAttackFor(attacker.attack, attacker);
    const before = estimateAttackDamage(
      followUp,
      attacker,
      defender,
      rules
    );
    const after = estimateAttackDamage(
      followUp,
      attacker,
      defender,
      rules,
      false,
      'normal',
      attack.physicalResistancePenaltyOnHit
    );
    value += chance * failChance * Math.max(0, after - before);
  }
  return value;
}

function estimateAttackChoiceValue(
  attack: AttackSpec,
  attacker: Actor,
  defender: Actor,
  rules: ScenarioRules,
  sneakContext = false
): number {
  return (
    estimateAttackDamage(attack, attacker, defender, rules, sneakContext) +
    estimateAttackControlValue(attack, attacker, defender, rules)
  );
}

function singleAttackOptions(
  actor: Actor,
  rules: ScenarioRules
): AttackSpec[] {
  const options: AttackSpec[] = [];
  const base = [actor.attack];
  for (const attack of base) {
    if (attack.ppCost === 0 || actor.pp >= attack.ppCost) options.push(attack);
  }
  if (actor.fallback && (actor.fallback.ppCost === 0 || actor.pp >= actor.fallback.ppCost)) {
    options.push(actor.fallback);
  }
  if (
    actor.alternateAttack &&
    (actor.alternateAttack.ppCost === 0 || actor.pp >= actor.alternateAttack.ppCost)
  ) {
    options.push(actor.alternateAttack);
  }
  for (const attack of actor.extraAttacks) {
    if (attack.ppCost === 0 || actor.pp >= attack.ppCost) options.push(attack);
  }
  return options.map((attack) => effectiveAttackFor(attack, actor));
}

function chooseAttack(
  actor: Actor,
  defender: Actor,
  rules: ScenarioRules,
  sneakContext = false
): AttackSpec | null {
  const candidates = singleAttackOptions(actor, rules);
  if (candidates.length === 0) return null;
  let best = candidates[0];
  let bestValue = estimateAttackChoiceValue(
    best,
    actor,
    defender,
    rules,
    sneakContext
  );
  for (const candidate of candidates.slice(1)) {
    const value = estimateAttackChoiceValue(
      candidate,
      actor,
      defender,
      rules,
      sneakContext
    );
    if (value > bestValue) {
      best = candidate;
      bestValue = value;
    }
  }
  if (best.ppCost > 0) actor.pp -= best.ppCost;
  return best;
}

type ChosenAction =
  | { kind: 'single'; attack: AttackSpec }
  | { kind: 'area'; attack: AttackSpec };

function chooseAction(
  actor: Actor,
  target: Actor,
  enemies: Actor[],
  rules: ScenarioRules,
  sneakContext: boolean
): ChosenAction | null {
  if (actor.transformed) {
    const attack = effectiveAttackFor(actor.attack, actor);
    if (attack.ppCost > 0 && actor.pp < attack.ppCost) return null;
    if (attack.ppCost > 0) actor.pp -= attack.ppCost;
    return { kind: 'single', attack };
  }
  const singleOptions = singleAttackOptions(actor, rules);
  let bestOption: ChosenAction | null = null;
  let bestValue = 0;
  for (const attack of singleOptions) {
    const value = estimateAttackChoiceValue(
      attack,
      actor,
      target,
      rules,
      sneakContext
    );
    if (value > bestValue) {
      bestValue = value;
      bestOption = { kind: 'single', attack };
    }
  }
  const aliveEnemies = enemies.filter((enemy) => enemy.hp > 0);
  if (aliveEnemies.length >= 2) {
    for (const rawAttack of actor.areaAttacks) {
      if (rawAttack.ppCost > 0 && actor.pp < rawAttack.ppCost) continue;
      const attack = effectiveAttackFor(rawAttack, actor);
      const value = aliveEnemies.reduce(
        (sum, enemy) =>
          sum + estimateAttackChoiceValue(attack, actor, enemy, rules, false),
        0
      );
      if (value > bestValue) {
        bestValue = value;
        bestOption = { kind: 'area', attack };
      }
    }
  }
  if (!bestOption) return null;
  if (bestOption.attack.ppCost > 0) actor.pp -= bestOption.attack.ppCost;
  return bestOption;
}

function applyDodgeReaction(
  target: Actor,
  damage: number,
  type: DamageType
): number {
  if (type !== 'fisico' || damage <= 0) return damage;
  if (
    target.stunnedTurns > 0 ||
    target.paralyzedTurns > 0 ||
    !target.dodge ||
    !target.reactionAvailable ||
    target.pp < target.dodge.ppCost
  ) {
    return damage;
  }
  target.pp -= target.dodge.ppCost;
  target.reactionAvailable = false;
  if (target.dodge.zeroOncePerCombat && !target.dodgeZeroUsed) {
    target.dodgeZeroUsed = true;
    return 0;
  }
  return Math.floor(damage / 2);
}

function applyBardReaction(
  rng: () => number,
  target: Actor,
  damage: number,
  alliesOfTarget: Actor[]
): number {
  if (damage <= 0) return 0;
  for (const ally of alliesOfTarget) {
    if (ally === target || ally.hp <= 0) continue;
    if (ally.stunnedTurns > 0 || ally.paralyzedTurns > 0) continue;
    const spec = ally.bardReaction;
    if (!spec || !ally.reactionAvailable) continue;
    const reduction = d(rng, spec.diceSides) + spec.bonusFlat;
    ally.reactionAvailable = false;
    return Math.max(0, damage - reduction);
  }
  return damage;
}

function applyPendingDamage(
  rng: () => number,
  target: Actor,
  damage: number,
  type: DamageType,
  alliesOfTarget: Actor[]
): number {
  let final = applyDodgeReaction(target, damage, type);
  final = applyBardReaction(rng, target, final, alliesOfTarget);
  if (final > 0) {
    applyDamageToActor(target, final);
    checkConcentration(rng, target, final);
  }
  return final;
}

function checkConcentration(
  rng: () => number,
  actor: Actor,
  damage: number
): void {
  if (!actor.concentration || damage <= 0) return;
  const save = roll3d6(rng) + actor.attrs.espirito;
  const dc = 10 + Math.floor(damage / 2);
  if (save < dc) {
    if (actor.concentration === 'wolves') actor.wolves = undefined;
    if (actor.concentration === 'storm') actor.storm = undefined;
    actor.concentration = null;
    actor.concentrationTurns = 0;
  }
}

function resolveSingleAttackAction(
  rng: () => number,
  attacker: Actor,
  defender: Actor,
  attack: AttackSpec,
  rules: ScenarioRules,
  alliesOfDefender: Actor[],
  sneakContext: boolean
): number {
  const inspirationBonus = consumeInspiration(rng, attacker);
  const extraDisadvantage = consumeNextAttackDisadvantage(attacker);
  const attackTotal =
    attacker.attrs[attack.attr] + attack.attackBonus + inspirationBonus;
  const targetDefense =
    attack.vs === 'magic' ? defender.defMagic : defender.defPhysical;
  const roll = resolveAttackRoll(
    rng,
    attackTotal,
    targetDefense,
    attacker.critThreshold,
    attackRollModeFor(attacker, defender, extraDisadvantage)
  );
  if (!roll.hit) {
    if (sneakContext && attacker.sneak && attack.usesAttr === 'weapon') {
      applyDamageToActor(defender, 1);
      return 1;
    }
    return 0;
  }
  let raw = rollRawDamage(rng, attack, attacker, rules, roll);
  if (sneakContext && attacker.sneak && attack.usesAttr === 'weapon') {
    raw += d(rng, 3);
  }
  const reduced = applyDamage(
    raw,
    attack.type,
    defender,
    roll.chaotic,
    rules
  );
  const dealt = applyPendingDamage(
    rng,
    defender,
    reduced,
    attack.type,
    alliesOfDefender
  );
  if (defender.hp > 0) {
    if (attack.nextAttackDisadvantage) {
      defender.nextAttackDisadvantage = true;
    }
    if (attack.physicalResistancePenaltyOnHit) {
      const dc = 12 + attacker.attrs.espirito;
      const save = roll3d6(rng) + defender.attrs.corpo;
      if (save < dc) {
        defender.physReductionPenalty = Math.max(
          defender.physReductionPenalty,
          attack.physicalResistancePenaltyOnHit
        );
        defender.physReductionPenaltyTurns = 1;
      }
    }
  }
  return dealt;
}

function resolveAreaAttackAction(
  rng: () => number,
  attacker: Actor,
  targets: Actor[],
  attack: AttackSpec,
  rules: ScenarioRules
): number {
  const alive = targets.filter((target) => target.hp > 0);
  if (alive.length === 0) return 0;
  const inspirationBonus = consumeInspiration(rng, attacker);
  const extraDisadvantage = consumeNextAttackDisadvantage(attacker);
  const attackTotal =
    attacker.attrs[attack.attr] + attack.attackBonus + inspirationBonus;
  const hasAdvantage = alive.every((target) => target.impededTurns > 0);
  const hasDisadvantage = attacker.impededTurns > 0 || extraDisadvantage;
  const mode: RollMode =
    hasAdvantage && !hasDisadvantage
      ? 'adv'
      : hasDisadvantage && !hasAdvantage
        ? 'disadv'
        : 'normal';
  const dice = rollKeptDice(rng, mode);
  const sixes = dice.filter((die) => die === 6).length;
  const ones = dice.filter((die) => die === 1).length;
  if (ones >= 2) return 0;
  const critFaces = dice.filter((die) => die >= attacker.critThreshold).length;
  const critical = sixes >= 2 || critFaces >= 2;
  const chaotic = sixes === 3;
  const allSame = dice[0] === dice[1] && dice[1] === dice[2];
  const proeza = !critical && allSame && dice[0] >= 2 && dice[0] <= 5;
  const total = dice[0] + dice[1] + dice[2] + attackTotal;
  const autoHit = critical || proeza;
  const roll: AttackRollResult = {
    hit: true,
    critical,
    chaotic,
    proeza,
  };
  const raw = rollRawDamage(rng, attack, attacker, rules, roll);
  let dealt = 0;
  for (const target of alive) {
    const defense =
      attack.vs === 'magic' ? target.defMagic : target.defPhysical;
    if (!autoHit && total < defense) continue;
    const reduced = applyDamage(
      raw,
      attack.type,
      target,
      chaotic,
      rules
    );
    dealt += applyPendingDamage(rng, target, reduced, attack.type, alive);
  }
  return dealt;
}

function resolveOneAttack(
  rng: () => number,
  attacker: Actor,
  defender: Actor,
  rules: ScenarioRules
): number {
  const attack = chooseAttack(attacker, defender, rules, false);
  if (!attack) return 0;
  return resolveSingleAttackAction(
    rng,
    attacker,
    defender,
    attack,
    rules,
    [defender],
    false
  );
}

function resolveCompanionAttack(
  rng: () => number,
  ranger: Actor,
  defender: Actor,
  rules: ScenarioRules,
  alliesOfDefender: Actor[] = []
): number {
  const companion = ranger.companion;
  if (!companion) return 0;
  const roll = resolveAttackRoll(
    rng,
    companion.attackBonus,
    defender.defPhysical,
    6,
    defender.impededTurns > 0 ? 'adv' : 'normal'
  );
  if (!roll.hit) return 0;
  const synthetic: AttackSpec = {
    name: companion.name,
    attr: 'corpo',
    attackBonus: companion.attackBonus,
    vs: 'physical',
    type: 'fisico',
    diceCount: companion.diceCount,
    diceSides: companion.diceSides,
    fixedBonus: companion.fixedBonus,
    usesAttr: 'none',
    ppCost: 0,
  };
  const raw = rollRawDamage(rng, synthetic, ranger, rules, roll);
  const reduced = applyDamage(
    raw,
    'fisico',
    defender,
    roll.chaotic,
    rules
  );
  return applyPendingDamage(
    rng,
    defender,
    reduced,
    'fisico',
    alliesOfDefender
  );
}

function transformActor(actor: Actor, rules: ScenarioRules): boolean {
  if (!actor.form || actor.transformed) return false;
  const form = actor.form;
  const levelBonus = Math.floor(actor.level / 2);
  actor.normalState = {
    attrs: { ...actor.attrs },
    defPhysical: actor.defPhysical,
    defMagic: actor.defMagic,
    physReduction: actor.physReduction,
    magicReduction: actor.magicReduction,
    attack: actor.attack,
    alternateAttack: actor.alternateAttack,
  };
  actor.transformed = true;
  actor.attrs = { ...form.attrs };
  actor.defPhysical = form.defPhysical + levelBonus;
  actor.defMagic = 10 + (form.attrs.espirito ?? 0) + levelBonus;
  actor.physReduction =
    form.ownPhysReduction + formNaturalResistance(form.attrs.corpo, rules);
  actor.magicReduction = formNaturalResistance(form.attrs.espirito ?? 0, rules);
  actor.tempHp = form.tempHp;
  actor.attack = {
    name: form.name,
    attr: 'corpo',
    attackBonus: levelBonus,
    vs: 'physical',
    type: 'fisico',
    diceCount: form.diceCount,
    diceSides: form.diceSides,
    fixedBonus: form.fixedDamage + levelBonus,
    usesAttr: rules.formAddsCorpo ? 'explicit-corpo' : 'none',
    ppCost: 0,
  };
  actor.alternateAttack = undefined;
  return true;
}

function revertForm(actor: Actor): void {
  if (!actor.transformed || !actor.normalState) return;
  const normal = actor.normalState;
  actor.attrs = { ...normal.attrs };
  actor.defPhysical = normal.defPhysical;
  actor.defMagic = normal.defMagic;
  actor.physReduction = normal.physReduction;
  actor.magicReduction = normal.magicReduction;
  actor.attack = normal.attack;
  actor.alternateAttack = normal.alternateAttack;
  actor.transformed = false;
  actor.tempHp = 0;
  actor.normalState = undefined;
  actor.formCooldown = 1;
}

/** Aplica dano respeitando PV temporários de forma; retorna true se o ator caiu. */
function applyDamageToActor(actor: Actor, damage: number): boolean {
  if (damage <= 0) return actor.hp <= 0;
  if (actor.transformed) {
    actor.tempHp = Math.max(0, actor.tempHp - damage);
    if (actor.tempHp === 0) revertForm(actor);
    return actor.hp <= 0;
  }
  actor.hp -= damage;
  return actor.hp <= 0;
}

function healAmount(
  rng: () => number,
  actor: Actor,
  heal: NonNullable<Actor['heal']>
): number {
  let total = 0;
  for (let i = 0; i < heal.diceCount; i += 1) total += d(rng, heal.diceSides);
  if (heal.addAttr) total += actor.attrs.espirito;
  return total;
}

function pickAliveTarget(preferred: Actor | undefined, pool: Actor[]): Actor | undefined {
  if (preferred && preferred.hp > 0) return preferred;
  return pool.find((actor) => actor.hp > 0);
}

function bestSingleAttackOption(
  actor: Actor,
  target: Actor,
  rules: ScenarioRules,
  sneakContext = false
): { attack: AttackSpec; value: number } | null {
  if (actor.transformed) {
    const attack = effectiveAttackFor(actor.attack, actor);
    if (attack.ppCost > 0 && actor.pp < attack.ppCost) return null;
    return {
      attack,
      value: estimateAttackDamage(attack, actor, target, rules, false),
    };
  }
  const options = singleAttackOptions(actor, rules);
  let best: { attack: AttackSpec; value: number } | null = null;
  for (const attack of options) {
    const value = estimateAttackDamage(
      attack,
      actor,
      target,
      rules,
      sneakContext
    );
    if (!best || value > best.value) best = { attack, value };
  }
  return best;
}

function castStorm(actor: Actor): boolean {
  const spec = actor.stormSpec;
  if (!spec || actor.pp < spec.ppCost || actor.concentration) return false;
  actor.pp -= spec.ppCost;
  actor.storm = {
    turnsRemaining: spec.duration,
    diceCount: spec.diceCount,
    diceSides: spec.diceSides,
    fixedBonus: spec.fixedBonus,
    boltPpCost: spec.boltPpCost,
  };
  actor.concentration = 'storm';
  return true;
}

function callStormBolt(
  rng: () => number,
  actor: Actor,
  enemies: Actor[],
  rules: ScenarioRules
): number {
  const storm = actor.storm;
  if (!storm || actor.pp < storm.boltPpCost) return 0;
  actor.pp -= storm.boltPpCost;
  let raw = storm.fixedBonus;
  for (let i = 0; i < storm.diceCount; i += 1) raw += d(rng, storm.diceSides);
  let dealt = 0;
  for (const target of enemies.filter((enemy) => enemy.hp > 0)) {
    const reduced = applyDamage(raw, 'elemental', target, false, rules);
    dealt += applyPendingDamage(rng, target, reduced, 'elemental', enemies);
  }
  return dealt;
}

function stormBoltExpectedDamage(
  actor: Actor,
  enemies: Actor[],
  rules: ScenarioRules
): number {
  const storm = actor.storm;
  if (!storm) return 0;
  const raw =
    storm.fixedBonus +
    (storm.diceCount * (storm.diceSides + 1)) / 2;
  return enemies
    .filter((enemy) => enemy.hp > 0)
    .reduce(
      (sum, target) =>
        sum + expectedFinalDamage(raw, 'elemental', target, rules),
      0
    );
}

function castEntangle(
  rng: () => number,
  actor: Actor,
  enemies: Actor[]
): boolean {
  const spec = actor.entangle;
  if (!spec || actor.pp < spec.ppCost || actor.concentration) return false;
  actor.pp -= spec.ppCost;
  actor.concentration = 'entangle';
  actor.concentrationTurns = spec.duration;
  const dc = spec.saveMetaBase + actor.attrs.espirito;
  for (const target of enemies.filter((enemy) => enemy.hp > 0)) {
    const save = roll3d6(rng) + target.attrs.corpo;
    if (save < dc) {
      target.impededTurns = spec.maxTurns;
      target.entangleDC = dc;
      target.entangledDamageDice = spec.periodicDamageDice;
    }
  }
  return true;
}

function castWolves(actor: Actor): boolean {
  const spec = actor.summonWolfSpec;
  if (!spec || actor.pp < spec.ppCost || actor.concentration) return false;
  actor.pp -= spec.ppCost;
  actor.wolves = {
    turnsRemaining: spec.duration,
    count: spec.count,
    attackBonus: spec.attackBonus,
    diceCount: spec.diceCount,
    diceSides: spec.diceSides,
    fixedBonus: spec.fixedBonus,
  };
  actor.concentration = 'wolves';
  return true;
}

function commandWolves(
  rng: () => number,
  actor: Actor,
  preferredTarget: Actor | undefined,
  enemies: Actor[],
  rules: ScenarioRules
): number {
  const wolves = actor.wolves;
  if (!wolves || actor.transformed) return 0;
  let dealt = 0;
  for (let index = 0; index < wolves.count; index += 1) {
    const target = pickAliveTarget(preferredTarget, enemies);
    if (!target) break;
    const roll = resolveAttackRoll(
      rng,
      wolves.attackBonus,
      target.defPhysical,
      6,
      target.impededTurns > 0 ? 'adv' : 'normal'
    );
    if (!roll.hit) continue;
    let raw = wolves.fixedBonus;
    for (let i = 0; i < wolves.diceCount; i += 1) {
      raw += d(rng, wolves.diceSides);
    }
    const reduced = applyDamage(
      raw,
      'fisico',
      target,
      roll.chaotic,
      rules
    );
    dealt += applyPendingDamage(rng, target, reduced, 'fisico', enemies);
  }
  return dealt;
}

function castBerries(actor: Actor): boolean {
  const spec = actor.berriesSpec;
  if (!spec || actor.pp < spec.ppCost) return false;
  actor.pp -= spec.ppCost;
  actor.berries = { count: spec.count, healPerBerry: spec.healPerBerry };
  return true;
}

function consumeBerry(actor: Actor, target: Actor): number {
  if (!actor.berries || actor.berries.count <= 0 || target.hp <= 0) return 0;
  actor.berries.count -= 1;
  const healed = Math.min(
    actor.berries.healPerBerry,
    target.hpMax - target.hp
  );
  target.hp += healed;
  return healed;
}

function expectedStunTurns(actor: Actor, target: Actor): number {
  const spec = actor.stunSpec;
  if (!spec) return 0;
  const dc = spec.saveMetaBase + actor.attrs.espirito;
  const failChance = 1 - hitChance(dc - target.attrs.espirito);
  if (spec.maxTurns <= 1) return failChance;
  // Se falhar, perde o 1º turno; no fim dele testa de novo para o 2º.
  return failChance * (1 + failChance);
}

function estimateStunActionValue(
  actor: Actor,
  target: Actor,
  rules: ScenarioRules
): number {
  const spec = actor.stunSpec;
  if (!spec) return 0;
  const dc = spec.saveMetaBase + actor.attrs.espirito;
  const failChance = 1 - hitChance(dc - target.attrs.espirito);
  const targetAttack = effectiveAttackFor(target.attack, target);
  const damagePreventedPerTurn = estimateAttackDamage(
    targetAttack,
    target,
    actor,
    rules
  );
  let value = expectedStunTurns(actor, target) * damagePreventedPerTurn;
  if (spec.sonicDice > 0) {
    const raw = actor.attrs.espirito + spec.sonicDice * 2; // média de 1d3
    value +=
      failChance * expectedFinalDamage(raw, 'elemental', target, rules);
  }
  return value;
}

function castDistortion(
  rng: () => number,
  actor: Actor,
  target: Actor,
  enemies: Actor[],
  rules: ScenarioRules
): number {
  const spec = actor.stunSpec;
  if (
    !spec ||
    actor.pp < spec.ppCost ||
    target.hp <= 0 ||
    target.stunnedTurns > 0 ||
    target.stunImmunityTurns > 0
  ) {
    return 0;
  }
  actor.pp -= spec.ppCost;
  const dc = spec.saveMetaBase + actor.attrs.espirito;
  let dealt = 0;
  const save = roll3d6(rng) + target.attrs.espirito;
  if (save < dc) {
    target.stunnedTurns = Math.max(target.stunnedTurns, spec.maxTurns);
    target.stunDC = dc;
    if (spec.sonicDice > 0) {
      let raw = actor.attrs.espirito;
      for (let i = 0; i < spec.sonicDice; i += 1) raw += d(rng, 3);
      const reduced = applyDamage(raw, 'elemental', target, false, rules);
      dealt += applyPendingDamage(
        rng,
        target,
        reduced,
        'elemental',
        enemies
      );
    }
  } else {
    target.stunImmunityTurns = 1;
  }
  return dealt;
}

function maybeBardoControlAction(
  rng: () => number,
  actor: Actor,
  preferredTarget: Actor | undefined,
  enemies: Actor[],
  rules: ScenarioRules
): number | null {
  if (actor.classId !== 'bardo' || actor.transformed) return null;
  const spec = actor.stunSpec;
  if (!spec || actor.pp < spec.ppCost) return null;
  const alive = enemies.filter((enemy) => enemy.hp > 0);
  if (alive.length === 0) return null;
  const target = pickAliveTarget(preferredTarget, alive)!;
  if (target.stunnedTurns > 0 || target.stunImmunityTurns > 0) return null;

  let bestAttackValue = 0;
  for (const attack of singleAttackOptions(actor, rules)) {
    bestAttackValue = Math.max(
      bestAttackValue,
      estimateAttackChoiceValue(attack, actor, target, rules, false)
    );
  }
  const stunValue = estimateStunActionValue(actor, target, rules);
  if (stunValue > bestAttackValue) {
    return castDistortion(rng, actor, target, enemies, rules);
  }
  return null;
}

function maybeDruidaSpecialAction(
  rng: () => number,
  actor: Actor,
  preferredTarget: Actor | undefined,
  enemies: Actor[],
  rules: ScenarioRules
): number | null {
  if (actor.classId !== 'druida' || actor.transformed) return null;
  const alive = enemies.filter((enemy) => enemy.hp > 0);
  if (alive.length === 0) return null;
  const target = pickAliveTarget(preferredTarget, alive)!;
  const bestSingle = bestSingleAttackOption(actor, target, rules, false);
  const bestSingleValue = bestSingle?.value ?? 0;

  if (actor.storm && actor.pp >= actor.storm.boltPpCost) {
    const boltValue = stormBoltExpectedDamage(actor, alive, rules);
    if (boltValue > bestSingleValue) {
      return callStormBolt(rng, actor, enemies, rules);
    }
  }
  if (actor.concentration) return null;

  if (
    actor.stormSpec &&
    actor.pp >= actor.stormSpec.ppCost &&
    alive.length >= 3
  ) {
    if (castStorm(actor)) return 0;
  }

  if (
    actor.entangle &&
    actor.pp >= actor.entangle.ppCost &&
    alive.length >= 2 &&
    alive.some((enemy) => enemy.impededTurns === 0)
  ) {
    if (castEntangle(rng, actor, alive)) return 0;
  }

  if (
    actor.summonWolfSpec &&
    actor.pp >= actor.summonWolfSpec.ppCost &&
    !actor.wolves
  ) {
    const spec = actor.summonWolfSpec;
    const averageDamage =
      spec.diceCount * (spec.diceSides + 1) * 0.5 + spec.fixedBonus;
    const hit = hitChance(target.defPhysical - spec.attackBonus);
    const value =
      spec.count *
      hit *
      expectedFinalDamage(averageDamage, 'fisico', target, rules) *
      spec.duration;
    if (value > bestSingleValue * 1.5) {
      if (castWolves(actor)) {
        return commandWolves(rng, actor, target, enemies, rules);
      }
    }
  }
  return null;
}

function endActorTurn(actor: Actor): void {
  actor.buffs = actor.buffs
    .map((buff) => ({ ...buff, turnsRemaining: buff.turnsRemaining - 1 }))
    .filter((buff) => buff.turnsRemaining > 0);
  if (actor.inspiration) {
    const remaining = actor.inspiration.turnsRemaining - 1;
    actor.inspiration =
      remaining > 0 ? { ...actor.inspiration, turnsRemaining: remaining } : undefined;
  }
  if (actor.wolves) {
    actor.wolves.turnsRemaining -= 1;
    if (actor.wolves.turnsRemaining <= 0) {
      actor.wolves = undefined;
      if (actor.concentration === 'wolves') actor.concentration = null;
    }
  }
  if (actor.storm) {
    actor.storm.turnsRemaining -= 1;
    if (actor.storm.turnsRemaining <= 0) {
      actor.storm = undefined;
      if (actor.concentration === 'storm') actor.concentration = null;
    }
  }
  if (actor.concentration === 'entangle') {
    actor.concentrationTurns -= 1;
    if (actor.concentrationTurns <= 0) actor.concentration = null;
  }
  if (actor.impededTurns > 0) {
    actor.impededTurns -= 1;
    if (actor.impededTurns === 0) actor.entangledDamageDice = 0;
  }
  if (actor.physReductionPenaltyTurns > 0) {
    actor.physReductionPenaltyTurns -= 1;
    if (actor.physReductionPenaltyTurns === 0) {
      actor.physReductionPenalty = 0;
    }
  }
}

function executeTurn(
  rng: () => number,
  actor: Actor,
  preferredTarget: Actor | undefined,
  enemies: Actor[],
  allies: Actor[],
  rules: ScenarioRules,
  sneakContext: boolean
): number {
  if (actor.hp <= 0) return 0;
  let dealt = 0;
  const formLocked = actor.formCooldown > 0;
  if (formLocked) actor.formCooldown -= 1;

  if (actor.stunnedTurns > 0) {
    actor.stunnedTurns -= 1;
    const save = roll3d6(rng) + actor.attrs.espirito;
    if (save >= actor.stunDC) actor.stunnedTurns = 0;
    if (actor.stunnedTurns === 0) actor.stunImmunityTurns = 1;
    endActorTurn(actor);
    return 0;
  }
  if (actor.stunImmunityTurns > 0) {
    // O ator está tendo o turno livre que garante o intervalo mínimo de controle.
    actor.stunImmunityTurns = 0;
  }

  if (actor.paralyzedTurns > 0) {
    const save = roll3d6(rng) + actor.attrs.espirito;
    if (save < actor.paralysisDC) {
      actor.paralyzedTurns -= 1;
      endActorTurn(actor);
      return 0;
    }
    actor.paralyzedTurns = 0;
  }

  if (actor.impededTurns > 0) {
    const save = roll3d6(rng) + actor.attrs.corpo;
    if (save >= actor.entangleDC) {
      actor.impededTurns = 0;
      actor.entangledDamageDice = 0;
    } else if (actor.entangledDamageDice > 0) {
      let raw = 0;
      for (let i = 0; i < actor.entangledDamageDice; i += 1) raw += d(rng, 3);
      const reduced = applyDamage(raw, 'fisico', actor, false, rules);
      dealt += applyPendingDamage(rng, actor, reduced, 'fisico', allies);
      if (actor.hp <= 0) return dealt;
    }
  }

  let minorUsed = false;

  // Paladino: Arma Sagrada é Ação Menor, 3 PP, dura 3 turnos.
  if (
    !actor.transformed &&
    actor.weaponBuff &&
    actor.pp >= actor.weaponBuff.ppCost &&
    !actor.buffs.some((buff) => buff.name === actor.weaponBuff!.name)
  ) {
    actor.pp -= actor.weaponBuff.ppCost;
    actor.buffs.push({
      name: actor.weaponBuff.name,
      attackBonus: actor.weaponBuff.attackBonus,
      damageBonus: actor.weaponBuff.damageBonus,
      typeOverride: actor.weaponBuff.typeOverride,
      turnsRemaining: actor.weaponBuff.duration,
    });
    minorUsed = true;
  }

  // Bardo: Palavra Curativa (Ação Menor) ou Inspiração Bárdica (Ação Menor).
  if (!actor.transformed && actor.classId === 'bardo') {
    if (actor.heal && actor.pp >= actor.heal.ppCost) {
      const wounded = allies
        .filter(
          (ally) =>
            ally !== actor && ally.hp > 0 && ally.hp < ally.hpMax * 0.5
        )
        .sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
      if (wounded) {
        const amount = healAmount(rng, actor, actor.heal);
        wounded.hp = Math.min(wounded.hpMax, wounded.hp + amount);
        actor.pp -= actor.heal.ppCost;
        minorUsed = true;
      }
    }
    if (
      !minorUsed &&
      actor.inspirationSpec &&
      actor.pp >= actor.inspirationSpec.ppCost
    ) {
      const target = allies.find(
        (ally) => ally !== actor && ally.hp > 0 && !ally.inspiration
      );
      if (target) {
        target.inspiration = {
          name: actor.inspirationSpec.name,
          diceSides: actor.inspirationSpec.diceSides,
          bonusFlat: actor.inspirationSpec.bonusFlat,
          turnsRemaining: actor.inspirationSpec.duration,
        };
        actor.pp -= actor.inspirationSpec.ppCost;
        minorUsed = true;
      }
    }
  }

  // Bardo: Distorção Sonora (Atordoado via Espírito; intervalo de 1 turno).
  if (!actor.transformed && actor.classId === 'bardo') {
    const controlDamage = maybeBardoControlAction(
      rng,
      actor,
      preferredTarget,
      enemies,
      rules
    );
    if (controlDamage !== null) {
      dealt += controlDamage;
      endActorTurn(actor);
      return dealt;
    }
  }

  // Druida: comandar lobos (Ação Menor) ou consumir baga preparada.
  if (!actor.transformed && actor.classId === 'druida' && !minorUsed) {
    if (actor.wolves && enemies.some((enemy) => enemy.hp > 0)) {
      dealt += commandWolves(rng, actor, preferredTarget, enemies, rules);
      minorUsed = true;
    } else if (actor.berries && actor.berries.count > 0) {
      const wounded = allies
        .filter((ally) => ally.hp > 0 && ally.hp < ally.hpMax)
        .sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
      if (wounded) {
        consumeBerry(actor, wounded);
        minorUsed = true;
      }
    }
  }

  // Cura principal (Clérigo, Druida, Paladino).
  if (
    !actor.transformed &&
    actor.heal &&
    !actor.heal.minor &&
    actor.pp >= actor.heal.ppCost
  ) {
    const wounded = allies
      .filter(
        (ally) =>
          ally.hp > 0 &&
          (ally === actor ? actor.heal!.canSelf : true) &&
          ally.hp < ally.hpMax * 0.5
      )
      .sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
    if (wounded) {
      const amount = healAmount(rng, actor, actor.heal);
      wounded.hp = Math.min(wounded.hpMax, wounded.hp + amount);
      actor.pp -= actor.heal.ppCost;
      endActorTurn(actor);
      return dealt;
    }
  }

  // Druida: Forma Selvagem é opcional conforme política do perfil.
  const shouldTransform =
    actor.form &&
    !actor.transformed &&
    !formLocked &&
    actor.hp > 0 &&
    (actor.formPolicy === 'always' ||
      (actor.formPolicy === 'defensive' && actor.hp <= actor.hpMax * 0.5));
  if (shouldTransform) {
    if (transformActor(actor, rules)) {
      endActorTurn(actor);
      return dealt;
    }
  }

  // Druida: Chicote/Enredar/Convocar Relâmpagos/Líder da Matilha (ação principal).
  if (!actor.transformed && actor.classId === 'druida') {
    const specialDamage = maybeDruidaSpecialAction(
      rng,
      actor,
      preferredTarget,
      enemies,
      rules
    );
    if (specialDamage !== null) {
      dealt += specialDamage;
      endActorTurn(actor);
      return dealt;
    }
  }

  // Mago: Paralisia (1 tentativa por combate; teste de Espírito; máx. 2 turnos).
  if (
    !actor.transformed &&
    actor.control &&
    !actor.controlUsed &&
    actor.pp >= actor.control.ppCost
  ) {
    const target = pickAliveTarget(preferredTarget, enemies);
    if (target) {
      actor.pp -= actor.control.ppCost;
      actor.controlUsed = true;
      const dc = actor.control.saveMetaBase + actor.attrs.espirito;
      const save = roll3d6(rng) + target.attrs.espirito;
      if (save < dc) {
        target.paralyzedTurns = actor.control.maxTurns;
        target.paralysisDC = dc;
      }
      endActorTurn(actor);
      return 0;
    }
  }

  let mainActions = 1;
  if (
    !actor.transformed &&
    actor.agilidade &&
    actor.pp >= actor.agilidade.ppCost &&
    pickAliveTarget(preferredTarget, enemies)
  ) {
    actor.pp -= actor.agilidade.ppCost;
    mainActions = 2;
  }

  let golpeUsed = false;
  for (let actionIndex = 0; actionIndex < mainActions; actionIndex += 1) {
    const aliveEnemies = enemies.filter((enemy) => enemy.hp > 0);
    if (aliveEnemies.length === 0) break;
    const target = pickAliveTarget(preferredTarget, aliveEnemies);
    if (!target) break;
    const action = chooseAction(
      actor,
      target,
      aliveEnemies,
      rules,
      sneakContext
    );
    if (!action) break;
    if (action.kind === 'area') {
      dealt += resolveAreaAttackAction(
        rng,
        actor,
        aliveEnemies,
        action.attack,
        rules
      );
    } else {
      dealt += resolveSingleAttackAction(
        rng,
        actor,
        target,
        action.attack,
        rules,
        enemies,
        sneakContext
      );
    }

    // Ladino: Golpe Oportuno após o ataque principal (Ação Menor, sem Ataque Furtivo).
    if (
      !golpeUsed &&
      actionIndex === 0 &&
      !actor.transformed &&
      actor.golpeOportuno &&
      actor.pp >= actor.golpeOportuno.ppCost
    ) {
      const remaining = enemies.filter((enemy) => enemy.hp > 0);
      if (remaining.length > 0) {
        const extraTarget = pickAliveTarget(preferredTarget, remaining)!;
        let extraAttack = effectiveAttackFor(actor.attack, actor);
        if (extraAttack.usesAttr === 'weapon') {
          extraAttack = {
            ...extraAttack,
            name: `${extraAttack.name} (Golpe Oportuno)`,
            attackBonus:
              extraAttack.attackBonus + actor.golpeOportuno.attackBonus,
          };
        }
        actor.pp -= actor.golpeOportuno.ppCost;
        dealt += resolveSingleAttackAction(
          rng,
          actor,
          extraTarget,
          extraAttack,
          rules,
          enemies,
          false
        );
        golpeUsed = true;
      }
    }
  }

  const remainingEnemies = enemies.filter((enemy) => enemy.hp > 0);
  if (actor.companion && !actor.transformed && remainingEnemies.length > 0) {
    const target =
      pickAliveTarget(preferredTarget, remainingEnemies) ?? remainingEnemies[0];
    dealt += resolveCompanionAttack(rng, actor, target, rules, enemies);
  }

  endActorTurn(actor);
  return dealt;
}

interface DuelResult {
  winsA: number;
  winsB: number;
  draws: number;
  avgRounds: number;
  trials: number;
}

function simulateDuelFixed(
  makeA: () => Actor,
  makeB: () => Actor,
  rules: ScenarioRules,
  trials: number,
  seedText: string,
  maxTurns = 160
): DuelResult {
  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  let totalRounds = 0;

  for (let trial = 0; trial < trials; trial += 1) {
    const rng = mulberry32(hashString(`${seedText}:${trial}`));
    const a = makeA();
    const b = makeB();
    const initA = roll3d6(rng) + a.attrs.mente;
    const initB = roll3d6(rng) + b.attrs.mente;
    let current = initA >= initB ? 0 : 1;
    let turns = 0;
    let winner = -1;

    while (turns < maxTurns && winner === -1) {
      if (turns % 2 === 0) {
        a.reactionAvailable = true;
        b.reactionAvailable = true;
      }
      const attacker = current === 0 ? a : b;
      const defender = current === 0 ? b : a;
      executeTurn(rng, attacker, defender, [defender], [attacker], rules, false);
      if (defender.hp <= 0) winner = current;
      turns += 1;
      current = 1 - current;
    }

    totalRounds += Math.ceil(turns / 2);
    if (winner === 0) winsA += 1;
    else if (winner === 1) winsB += 1;
    else draws += 1;
  }

  return {
    winsA,
    winsB,
    draws,
    avgRounds: round(totalRounds / trials, 1),
    trials,
  };
}

function expectedDamagePerAction(
  makeAttacker: () => Actor,
  makeTarget: () => Actor,
  rules: ScenarioRules,
  attacks: number,
  seedText: string
): number {
  const rng = mulberry32(hashString(seedText));
  let total = 0;
  for (let i = 0; i < attacks; i += 1) {
    const attacker = makeAttacker();
    const target = makeTarget();
    total += resolveOneAttack(rng, attacker, target, rules);
  }
  return total / attacks;
}

function runPvpMatrix(
  profiles: Profile[],
  rules: ScenarioRules,
  trials: number
) {
  const names = profiles.map((profile) => profile.name);
  const matrix: Array<Array<number | null>> = profiles.map(() =>
    profiles.map(() => null)
  );
  const winsTotal = profiles.map(() => 0);
  const fightsTotal = profiles.map(() => 0);
  let roundsSum = 0;
  let roundsCount = 0;
  let draws = 0;
  let timedOut = 0;

  for (let i = 0; i < profiles.length; i += 1) {
    for (let j = i + 1; j < profiles.length; j += 1) {
      const result = simulateDuelFixed(
        () => buildPc(profiles[i], rules),
        () => buildPc(profiles[j], rules),
        rules,
        trials,
        `${rules.id}:pvp:${profiles[i].level}:${profiles[i].id}:${profiles[j].id}`
      );
      const rateI = result.winsA / result.trials;
      const rateJ = result.winsB / result.trials;
      matrix[i][j] = rateI;
      matrix[j][i] = rateJ;
      winsTotal[i] += rateI;
      winsTotal[j] += rateJ;
      fightsTotal[i] += 1;
      fightsTotal[j] += 1;
      draws += result.draws;
      timedOut += result.draws;
      roundsSum += result.avgRounds;
      roundsCount += 1;
    }
  }

  const classAverages: Record<string, number> = {};
  names.forEach((name, index) => {
    classAverages[name] = winsTotal[index] / fightsTotal[index];
  });
  const entries = Object.entries(classAverages);
  const values = entries.map(([, value]) => value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const percent = (value: number) => round(value * 100, 1);
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);

  return {
    names,
    matrix,
    classAverages: Object.fromEntries(
      entries.map(([name, value]) => [name, percent(value)])
    ),
    spread: round(max - min, 3),
    avgRounds: round(roundsSum / roundsCount, 1),
    draws,
    timedOut,
    top3: sorted
      .slice(0, 3)
      .map(([name, value]) => `${name} ${percent(value)}%`),
    bottom3: sorted
      .slice(-3)
      .reverse()
      .map(([name, value]) => `${name} ${percent(value)}%`),
  };
}

function runPveMatrix(
  profiles: Profile[],
  monsters: MonsterSpec[],
  rules: ScenarioRules,
  trials: number
) {
  const rows: Array<{
    level: Level;
    className: string;
    monster: string;
    winRate: number;
    avgRounds: number;
    draws: number;
  }> = [];

  for (const level of LEVELS) {
    const levelProfiles = profiles.filter((profile) => profile.level === level);
    const levelMonsters = monsters.filter((monster) => monster.level === level);
    for (const profile of levelProfiles) {
      for (const monster of levelMonsters) {
        const result = simulateDuelFixed(
          () => buildPc(profile, rules),
          () => buildMonster(monster, rules),
          rules,
          trials,
          `${rules.id}:pve:${level}:${profile.id}:${monster.id}`
        );
        rows.push({
          level,
          className: profile.name,
          monster: monster.name,
          winRate: round(result.winsA / result.trials, 3),
          avgRounds: result.avgRounds,
          draws: result.draws,
        });
      }
    }
  }
  return rows;
}

interface TeamBattleResult {
  level: Level;
  teamId: string;
  teamLabel: string;
  encounter: string;
  playerWinRate: number;
  monsterWinRate: number;
  draws: number;
  avgRounds: number;
  avgSurvivors: number;
}

interface TeamVariant {
  id: string;
  label: string;
  ids: string[];
}

const TEAM_VARIANTS: TeamVariant[] = [
  {
    id: 'base',
    label: 'Equipe A (Guerreiro, Clérigo, Mago, Ladino)',
    ids: ['guerreiro', 'clerigo', 'mago', 'ladino'],
  },
  {
    id: 'suporte',
    label: 'Equipe B (Paladino, Bardo, Druida, Mago)',
    ids: ['paladino', 'bardo', 'druida', 'mago'],
  },
];

function teamProfilesForLevel(level: Level, variant: TeamVariant): Profile[] {
  const profiles = PROFILES_BY_LEVEL[level];
  return variant.ids.map((id) => {
    const profile = profiles.find((entry) => entry.id === id);
    if (!profile) throw new Error(`Perfil ausente no time: ${id}`);
    return profile;
  });
}

function refreshPaladinAuras(pcs: Actor[]): void {
  const paladin = pcs.find((pc) => pc.hp > 0 && pc.auraDefMagic > 0);
  for (const pc of pcs) {
    if (pc.transformed) continue;
    pc.defMagic = pc.baseDefMagic + (paladin ? paladin.auraDefMagic : 0);
  }
}

function simulateTeamBattle(
  level: Level,
  team: Profile[],
  teamVariant: TeamVariant,
  monster: MonsterSpec,
  monsterCount: number,
  rules: ScenarioRules,
  trials: number,
  seedText: string,
  maxRounds = 40
): TeamBattleResult {
  let playerWins = 0;
  let monsterWins = 0;
  let draws = 0;
  let totalRounds = 0;
  let totalSurvivors = 0;

  for (let trial = 0; trial < trials; trial += 1) {
    const rng = mulberry32(hashString(`${seedText}:${trial}`));
    const pcs = team.map((profile) => buildPc(profile, rules));
    const monsters = Array.from({ length: monsterCount }, () =>
      buildMonster(monster, rules)
    );
    refreshPaladinAuras(pcs);
    const entries = [
      ...pcs.map((actor, index) => ({
        side: 0 as const,
        index,
        actor,
        init: roll3d6(rng) + actor.attrs.mente,
      })),
      ...monsters.map((actor, index) => ({
        side: 1 as const,
        index,
        actor,
        init: roll3d6(rng) + actor.attrs.mente,
      })),
    ].sort(
      (a, b) =>
        b.init - a.init ||
        b.actor.attrs.mente - a.actor.attrs.mente ||
        a.index - b.index
    );

    let winner = -1;
    let rounds = 0;
    for (let round = 1; round <= maxRounds && winner === -1; round += 1) {
      rounds = round;
      for (const actor of [...pcs, ...monsters]) {
        if (actor.hp > 0) actor.reactionAvailable = true;
      }
      for (const entry of entries) {
        if (entry.actor.hp <= 0) continue;
        const alivePcs = pcs.filter((actor) => actor.hp > 0);
        const aliveMonsters = monsters.filter((actor) => actor.hp > 0);
        if (alivePcs.length === 0) {
          winner = 1;
          break;
        }
        if (aliveMonsters.length === 0) {
          winner = 0;
          break;
        }
        refreshPaladinAuras(pcs);

        const attacker = entry.actor;
        const isPc = entry.side === 0;
        const enemies = isPc ? monsters : pcs;
        const allies = isPc ? pcs : monsters;
        let target: Actor;
        if (isPc) {
          target = monsters[monsters.findIndex((actor) => actor.hp > 0)];
        } else {
          target = alivePcs[Math.floor(rng() * alivePcs.length)];
        }
        const sneakContext =
          isPc && attacker.sneak && alivePcs.some((pc) => pc !== attacker);
        executeTurn(
          rng,
          attacker,
          target,
          enemies,
          allies,
          rules,
          sneakContext
        );

        if (pcs.every((actor) => actor.hp <= 0)) {
          winner = 1;
          break;
        }
        if (monsters.every((actor) => actor.hp <= 0)) {
          winner = 0;
          break;
        }
      }
    }

    if (winner === 0) {
      playerWins += 1;
      totalSurvivors += pcs.filter((actor) => actor.hp > 0).length;
    } else if (winner === 1) {
      monsterWins += 1;
    } else {
      draws += 1;
    }
    totalRounds += rounds;
  }

  return {
    level,
    teamId: teamVariant.id,
    teamLabel: teamVariant.label,
    encounter: `${teamVariant.label} vs ${monsterCount}× ${monster.name}`,
    playerWinRate: round(playerWins / trials, 3),
    monsterWinRate: round(monsterWins / trials, 3),
    draws,
    avgRounds: round(totalRounds / trials, 1),
    avgSurvivors: round(totalSurvivors / trials, 1),
  };
}

function runTeamBattles(rules: ScenarioRules, trials: number): TeamBattleResult[] {
  const results: TeamBattleResult[] = [];
  for (const variant of TEAM_VARIANTS) {
    for (const level of LEVELS) {
      const team = teamProfilesForLevel(level, variant);
      const monsters =
        level === 1
          ? [getTeamMonster(rules, level)]
          : [getTeamMonster(rules, level), getMagicMonster(rules, level)];
      for (const monster of monsters) {
        for (const monsterCount of [1, 2, 4]) {
          results.push(
            simulateTeamBattle(
              level,
              team,
              variant,
              monster,
              monsterCount,
              rules,
              trials,
              `${rules.id}:team:${variant.id}:${level}:${monster.id}:${monsterCount}`
            )
          );
        }
      }
    }
  }
  return results;
}

interface TeamPvPResult {
  level: Level;
  teamA: string;
  teamB: string;
  aWinRate: number;
  bWinRate: number;
  draws: number;
  avgRounds: number;
  avgSurvivorsA: number;
  avgSurvivorsB: number;
}

function simulateTeamPvpBattle(
  level: Level,
  teamA: Profile[],
  teamB: Profile[],
  teamAVariant: TeamVariant,
  teamBVariant: TeamVariant,
  rules: ScenarioRules,
  trials: number,
  seedText: string,
  maxRounds = 40
): TeamPvPResult {
  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  let totalRounds = 0;
  let totalSurvivorsA = 0;
  let totalSurvivorsB = 0;

  for (let trial = 0; trial < trials; trial += 1) {
    const rng = mulberry32(hashString(`${seedText}:${trial}`));
    const pcsA = teamA.map((profile) => buildPc(profile, rules));
    const pcsB = teamB.map((profile) => buildPc(profile, rules));
    refreshPaladinAuras(pcsA);
    refreshPaladinAuras(pcsB);
    const entries = [
      ...pcsA.map((actor, index) => ({
        side: 0 as const,
        index,
        actor,
        init: roll3d6(rng) + actor.attrs.mente,
      })),
      ...pcsB.map((actor, index) => ({
        side: 1 as const,
        index,
        actor,
        init: roll3d6(rng) + actor.attrs.mente,
      })),
    ].sort(
      (a, b) =>
        b.init - a.init ||
        b.actor.attrs.mente - a.actor.attrs.mente ||
        a.index - b.index
    );

    let winner = -1;
    let rounds = 0;
    for (let round = 1; round <= maxRounds && winner === -1; round += 1) {
      rounds = round;
      for (const actor of [...pcsA, ...pcsB]) {
        if (actor.hp > 0) actor.reactionAvailable = true;
      }
      for (const entry of entries) {
        if (entry.actor.hp <= 0) continue;
        const aliveA = pcsA.filter((actor) => actor.hp > 0);
        const aliveB = pcsB.filter((actor) => actor.hp > 0);
        if (aliveA.length === 0) {
          winner = 1;
          break;
        }
        if (aliveB.length === 0) {
          winner = 0;
          break;
        }
        refreshPaladinAuras(pcsA);
        refreshPaladinAuras(pcsB);

        const attacker = entry.actor;
        const isA = entry.side === 0;
        const allies = isA ? pcsA : pcsB;
        const enemies = isA ? pcsB : pcsA;
        const aliveEnemies = enemies.filter((actor) => actor.hp > 0);
        if (aliveEnemies.length === 0) continue;
        const target = aliveEnemies[0];
        const sneakContext =
          attacker.sneak &&
          allies.some((ally) => ally !== attacker && ally.hp > 0);
        executeTurn(
          rng,
          attacker,
          target,
          enemies,
          allies,
          rules,
          sneakContext
        );

        if (pcsA.every((actor) => actor.hp <= 0)) {
          winner = 1;
          break;
        }
        if (pcsB.every((actor) => actor.hp <= 0)) {
          winner = 0;
          break;
        }
      }
    }

    totalRounds += rounds;
    totalSurvivorsA += pcsA.filter((actor) => actor.hp > 0).length;
    totalSurvivorsB += pcsB.filter((actor) => actor.hp > 0).length;
    if (winner === 0) {
      winsA += 1;
    } else if (winner === 1) {
      winsB += 1;
    } else {
      draws += 1;
    }
  }

  return {
    level,
    teamA: teamAVariant.label,
    teamB: teamBVariant.label,
    aWinRate: round(winsA / trials, 3),
    bWinRate: round(winsB / trials, 3),
    draws,
    avgRounds: round(totalRounds / trials, 1),
    avgSurvivorsA: round(totalSurvivorsA / trials, 1),
    avgSurvivorsB: round(totalSurvivorsB / trials, 1),
  };
}

function runTeamPvpBattles(
  rules: ScenarioRules,
  trials: number
): TeamPvPResult[] {
  const results: TeamPvPResult[] = [];
  const teamAVariant = TEAM_VARIANTS[0];
  const teamBVariant = TEAM_VARIANTS[1];
  for (const level of LEVELS) {
    results.push(
      simulateTeamPvpBattle(
        level,
        teamProfilesForLevel(level, teamAVariant),
        teamProfilesForLevel(level, teamBVariant),
        teamAVariant,
        teamBVariant,
        rules,
        trials,
        `${rules.id}:teampvp:${level}:${teamAVariant.id}:${teamBVariant.id}`
      )
    );
  }
  return results;
}

function profileSnapshot(profile: Profile, rules: ScenarioRules) {
  const actor = buildPc(profile, rules);
  const naturalPhys = naturalResistance(profile.attrs.corpo, rules);
  const naturalMagic = naturalResistance(profile.attrs.espirito, rules);
  const alternateAttack = applyScenarioAlternateAttack(profile, rules);
  const form = profile.form
    ? (() => {
        const bonus = Math.floor(profile.level / 2);
        const formNatPhys = formNaturalResistance(
          profile.form!.attrs.corpo,
          rules
        );
        const formNatMagic = formNaturalResistance(
          profile.form!.attrs.espirito ?? 0,
          rules
        );
        const formCorpoBonus = rules.formAddsCorpo
          ? profile.form!.attrs.corpo
          : 0;
        return {
          name: profile.form!.name,
          tempHp: profile.form!.tempHp,
          defPhysical: profile.form!.defPhysical + bonus,
          defMagic: 10 + (profile.form!.attrs.espirito ?? 0) + bonus,
          naturalPhys: formNatPhys,
          physReduction: profile.form!.ownPhysReduction + formNatPhys,
          naturalMagic: formNatMagic,
          magicReduction: formNatMagic,
          attackBonus: bonus,
          addsCorpo: rules.formAddsCorpo,
          corpoBonus: formCorpoBonus,
          damage: `${profile.form!.diceCount}d${profile.form!.diceSides}+${
            profile.form!.fixedDamage + bonus + formCorpoBonus
          }`,
        };
      })()
    : null;
  return {
    name: profile.name,
    level: profile.level,
    attrs: profile.attrs,
    hp: actor.hpMax,
    pp: actor.ppMax,
    defPhysical: actor.defPhysical,
    defMagic: actor.defMagic,
    basePhysReduction: profile.basePhysReduction,
    baseMagicReduction: profile.baseMagicReduction,
    naturalPhys,
    physReduction: actor.physReduction,
    naturalMagic,
    magicReduction: actor.magicReduction,
    alternateAttack: alternateAttack
      ? `${alternateAttack.name} (${alternateAttack.diceCount}d${alternateAttack.diceSides}+${alternateAttack.fixedBonus}, ${alternateAttack.type})`
      : undefined,
    stun: profile.stun
      ? `${profile.stun.name} (${profile.stun.ppCost} PP, máx. ${profile.stun.maxTurns} turnos)`
      : undefined,
    form,
  };
}

const DRUIDA_EXPERIMENT_VARIANTS: Array<{
  id: string;
  label: string;
  selfHeal?: boolean;
  formPolicy?: 'defensive' | 'never' | 'always';
}> = [
  {
    id: 'base',
    label: 'Druida base (Curar Ferimentos não cura a si; forma defensiva)',
  },
  {
    id: 'selfHeal',
    label: 'Variante: Curar Ferimentos pode curar a si mesmo',
    selfHeal: true,
  },
  {
    id: 'formNever',
    label: 'Variante: Forma Selvagem nunca é usada',
    formPolicy: 'never',
  },
  {
    id: 'formAlways',
    label: 'Variante: Forma Selvagem usada sempre (ofensiva)',
    formPolicy: 'always',
  },
];

function runDruidaExperiment(
  rules: ScenarioRules,
  trials: number
): Array<{
  id: string;
  label: string;
  levels: Array<{
    level: Level;
    pvpWinRate: number;
    pvpAvgRounds: number;
    pveWinRate: number;
    pveAvgRounds: number;
  }>;
}> {
  return DRUIDA_EXPERIMENT_VARIANTS.map((variant) => ({
    id: variant.id,
    label: variant.label,
    levels: LEVELS.map((level) => {
      const base = PROFILES_BY_LEVEL[level].find(
        (profile) => profile.id === 'druida'
      )!;
      const druid: Profile = {
        ...base,
        heal: base.heal ? { ...base.heal } : undefined,
        attrs: { ...base.attrs },
        formPolicy:
          variant.formPolicy ?? base.formPolicy ?? 'defensive',
      };
      if (variant.selfHeal && druid.heal) druid.heal.canSelf = true;
      const others = PROFILES_BY_LEVEL[level].filter(
        (profile) => profile.id !== 'druida'
      );
      let pvpWins = 0;
      let pvpRounds = 0;
      for (const otherProfile of others) {
        const result = simulateDuelFixed(
          () => buildPc(druid, rules),
          () => buildPc(otherProfile, rules),
          rules,
          trials,
          `druida-exp:${rules.id}:${variant.id}:pvp:${level}:${otherProfile.id}`
        );
        pvpWins += result.winsA / result.trials;
        pvpRounds += result.avgRounds;
      }
      const monsters = getMonsters(rules).filter(
        (monster) => monster.level === level
      );
      let pveWins = 0;
      let pveRounds = 0;
      for (const monster of monsters) {
        const result = simulateDuelFixed(
          () => buildPc(druid, rules),
          () => buildMonster(monster, rules),
          rules,
          trials,
          `druida-exp:${rules.id}:${variant.id}:pve:${level}:${monster.id}`
        );
        pveWins += result.winsA / result.trials;
        pveRounds += result.avgRounds;
      }
      return {
        level,
        pvpWinRate: round(pvpWins / others.length, 3),
        pvpAvgRounds: round(pvpRounds / others.length, 1),
        pveWinRate: round(pveWins / monsters.length, 3),
        pveAvgRounds: round(pveRounds / monsters.length, 1),
      };
    }),
  }));
}

function pveSummary(rows: ReturnType<typeof runPveMatrix>) {
  return LEVELS.map((level) => {
    const levelRows = rows.filter((row) => row.level === level);
    const classes = [...new Set(levelRows.map((row) => row.className))];
    const byClass: Record<string, { winRate: number; avgRounds: number }> = {};
    for (const className of classes) {
      const classRows = levelRows.filter((row) => row.className === className);
      byClass[className] = {
        winRate: round(
          classRows.reduce((sum, row) => sum + row.winRate, 0) / classRows.length,
          3
        ),
        avgRounds: round(
          classRows.reduce((sum, row) => sum + row.avgRounds, 0) / classRows.length,
          1
        ),
      };
    }
    const avgWinRate = round(
      levelRows.reduce((sum, row) => sum + row.winRate, 0) / levelRows.length,
      3
    );
    const avgRounds = round(
      levelRows.reduce((sum, row) => sum + row.avgRounds, 0) / levelRows.length,
      1
    );
    const draws = levelRows.reduce((sum, row) => sum + row.draws, 0);
    return { level, avgWinRate, avgRounds, draws, byClass };
  });
}

function buildScenarioOutput(rules: ScenarioRules, opts: {
  pvpTrials: number;
  pveTrials: number;
  teamTrials: number;
  teamPvpTrials: number;
  dprSamples: number;
}) {
  const profiles = LEVELS.flatMap((level) => PROFILES_BY_LEVEL[level]);

  const snapshots = Object.fromEntries(
    LEVELS.map((level) => [
      String(level),
      PROFILES_BY_LEVEL[level].map((profile) => profileSnapshot(profile, rules)),
    ])
  );

  const monsters = getMonsters(rules);
  const dpr = Object.fromEntries(
    LEVELS.map((level) => {
      const physicalMonster = getPhysicalMonster(rules, level);
      const magicMonster = getMagicMonster(rules, level);
      const entries = PROFILES_BY_LEVEL[level].map((profile) => {
        const dprVsMonster = expectedDamagePerAction(
          () => buildPc(profile, rules),
          () => buildMonster(physicalMonster, rules),
          rules,
          opts.dprSamples,
          `dpr:${level}:${profile.id}`
        );
        const incomingPhys = expectedDamagePerAction(
          () => buildMonster(physicalMonster, rules),
          () => buildPc(profile, rules),
          rules,
          opts.dprSamples,
          `inphys:${level}:${profile.id}`
        );
        const incomingMagic = expectedDamagePerAction(
          () => buildMonster(magicMonster, rules),
          () => buildPc(profile, rules),
          rules,
          opts.dprSamples,
          `inmagic:${level}:${profile.id}`
        );
        const snap = profileSnapshot(profile, rules);
        return {
          name: profile.name,
          dprVsMonster: round(dprVsMonster, 2),
          incomingPhys: round(incomingPhys, 2),
          incomingMagic: round(incomingMagic, 2),
          actionsToDownPhys:
            incomingPhys > 0 ? round(snap.hp / incomingPhys, 1) : 0,
          actionsToDownMagic:
            incomingMagic > 0 ? round(snap.hp / incomingMagic, 1) : 0,
        };
      });
      return [String(level), entries];
    })
  );

  const pvp = Object.fromEntries(
    LEVELS.map((level) => [
      String(level),
      runPvpMatrix(PROFILES_BY_LEVEL[level], rules, opts.pvpTrials),
    ])
  );

  const pveRows = runPveMatrix(profiles, monsters, rules, opts.pveTrials);
  const pve = {
    rows: pveRows,
    summary: pveSummary(pveRows),
  };

  const team = runTeamBattles(rules, opts.teamTrials);
  const teamPvp = runTeamPvpBattles(rules, opts.teamPvpTrials);
  const druidaExperiments = runDruidaExperiment(rules, 100);

  return {
    rules,
    snapshots,
    dpr,
    pvp,
    pve,
    team,
    teamPvp,
    druidaExperiments,
  };
}

const PVP_TRIALS = 300;
const PVE_TRIALS = 400;
const TEAM_TRIALS = 200;
const TEAM_PVP_TRIALS = 500;
const DPR_SAMPLES = 4000;

describe('playtest v3.10 — referência v3.9 × v3.10 × v3.10 + ajustes do Bardo (níveis 1, 5 e 10; PvE e PvP)', () => {
  it(
    'compara v3.9, v3.10 e v3.10 com ajustes do Bardo em PvE, PvP 1v1 e PvP de equipe',
    () => {
      const results = SCENARIOS.map((rules) =>
        buildScenarioOutput(rules, {
          pvpTrials: PVP_TRIALS,
          pveTrials: PVE_TRIALS,
          teamTrials: TEAM_TRIALS,
          teamPvpTrials: TEAM_PVP_TRIALS,
          dprSamples: DPR_SAMPLES,
        })
      );

      const byId = Object.fromEntries(
        results.map((result) => [result.rules.id, result])
      );

      const comparison = {
        meta: {
          generatedAt: new Date().toISOString(),
          baseVersion: 'v3.9',
          targetVersion: 'v3.10 + ajustes do Bardo',
          harness:
            'v310-balance-v5 (controle do Bardo: Zombaria, Acorde e Distorção; PvP de equipe; Zombaria 1d3+2/2d3+2/3d3+3)',
          levels: LEVELS,
          trials: {
            pvpPerPair: PVP_TRIALS,
            pvePerMatchup: PVE_TRIALS,
            teamPerEncounter: TEAM_TRIALS,
            teamPvpPerLevel: TEAM_PVP_TRIALS,
            dprSamples: DPR_SAMPLES,
          },
          scenarios: SCENARIOS,
          monsters: Object.fromEntries(
            SCENARIOS.map((rules) => [
              rules.id,
              getMonsters(rules).map((monster) => ({
                id: monster.id,
                name: monster.name,
                level: monster.level,
                pv: monster.pv,
                defPhysical: monster.defPhysical,
                defMagic: monster.defMagic,
                res: monster.res,
                attack: monster.attack.name,
                attackType: monster.attack.type,
                attackDice: `${monster.attack.diceCount}d${monster.attack.diceSides}+${monster.attack.fixedBonus}`,
              })),
            ])
          ),
          profiles: Object.fromEntries(
            LEVELS.map((level) => [
              String(level),
              PROFILES_BY_LEVEL[level].map((profile) => ({
                id: profile.id,
                name: profile.name,
                attrs: profile.attrs,
                defPhysical: profile.defPhysical,
                defMagic: profile.defMagic,
                basePhysReduction: profile.basePhysReduction,
                attack: profile.attack.name,
                attackBonus: profile.attack.attackBonus,
                attackDice: `${profile.attack.diceCount}d${profile.attack.diceSides}+${profile.attack.fixedBonus}`,
                attackAttr: profile.attack.attr,
                ppCost: profile.attack.ppCost,
                alternateAttack: profile.alternateAttack?.name,
                extraAttacks: profile.extraAttacks?.map((entry) => entry.name),
                areaAttacks: profile.areaAttacks?.map((entry) => entry.name),
                heal: profile.heal
                  ? `${profile.heal.name} (${profile.heal.diceCount}d${profile.heal.diceSides}${profile.heal.addAttr ? '+Espírito' : ''}, ${profile.heal.ppCost} PP, ${profile.heal.minor ? 'Ação Menor' : 'Ação Principal'})`
                  : undefined,
                control: profile.control
                  ? `${profile.control.name} (${profile.control.ppCost} PP, máx. ${profile.control.maxTurns} turnos)`
                  : undefined,
                weaponBuff: profile.weaponBuff
                  ? `${profile.weaponBuff.name} (${profile.weaponBuff.ppCost} PP, ${profile.weaponBuff.duration} turnos, +${profile.weaponBuff.attackBonus}/+${profile.weaponBuff.damageBonus}${profile.weaponBuff.typeOverride ? `, ${profile.weaponBuff.typeOverride}` : ''})`
                  : undefined,
                auraDefMagic: profile.auraDefMagic,
                entangle: profile.entangle?.name,
                storm: profile.storm?.name,
                summonWolves: profile.summonWolves?.name,
                berries: profile.berries?.name,
                stun: profile.stun
                  ? `${profile.stun.name} (${profile.stun.ppCost} PP, máx. ${profile.stun.maxTurns} turnos)`
                  : undefined,
                formPolicy: profile.formPolicy,
                companion: profile.companion
                  ? `${profile.companion.diceCount}d${profile.companion.diceSides}+${profile.companion.fixedBonus} (atk +${profile.companion.attackBonus})`
                  : undefined,
                form: profile.form
                  ? `${profile.form.name} (${profile.form.tempHp} PV temp, dano ${profile.form.diceCount}d${profile.form.diceSides}+${profile.form.fixedDamage})`
                  : undefined,
                critThreshold: profile.critThreshold,
              })),
            ])
          ),
        },
        scenarios: byId,
        druidaExperiments: Object.fromEntries(
          SCENARIOS.map((rules) => [
            rules.id,
            byId[rules.id].druidaExperiments,
          ])
        ),
        summary: {
          pvp: Object.fromEntries(
            SCENARIOS.map((rules) => [
              rules.id,
              Object.fromEntries(
                LEVELS.map((level) => {
                  const pvp = byId[rules.id].pvp[String(level)];
                  return [
                    String(level),
                    {
                      spread: pvp.spread,
                      avgRounds: pvp.avgRounds,
                      draws: pvp.draws,
                      classAverages: pvp.classAverages,
                      top3: pvp.top3,
                      bottom3: pvp.bottom3,
                    },
                  ];
                })
              ),
            ])
          ),
          pve: Object.fromEntries(
            SCENARIOS.map((rules) => [
              rules.id,
              Object.fromEntries(
                byId[rules.id].pve.summary.map((entry) => [
                  String(entry.level),
                  {
                    avgWinRate: entry.avgWinRate,
                    avgRounds: entry.avgRounds,
                    draws: entry.draws,
                    byClass: entry.byClass,
                  },
                ])
              ),
            ])
          ),
          team: Object.fromEntries(
            SCENARIOS.map((rules) => [
              rules.id,
              byId[rules.id].team.map((entry) => ({
                level: entry.level,
                teamId: entry.teamId,
                teamLabel: entry.teamLabel,
                encounter: entry.encounter,
                playerWinRate: entry.playerWinRate,
                avgRounds: entry.avgRounds,
                avgSurvivors: entry.avgSurvivors,
                draws: entry.draws,
              })),
            ])
          ),
          teamPvp: Object.fromEntries(
            SCENARIOS.map((rules) => [
              rules.id,
              byId[rules.id].teamPvp,
            ])
          ),
        },
      };

      if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
        const outputPath =
          process.env.PLAYTEST_OUTPUT ?? 'qa/v3.10/resultados-v310.json';
        mkdirSync(dirname(outputPath), { recursive: true });
        writeFileSync(
          outputPath,
          `${JSON.stringify(comparison, null, 2)}\n`
        );
      }

      expect(results).toHaveLength(3);
      const bardoOutput = byId['v310-bardo'];
      expect(byId.v39.pvp['1'].names).toHaveLength(9);
      expect(byId.v310.pvp['1'].names).toHaveLength(9);
      expect(bardoOutput.pvp['1'].names).toHaveLength(9);
      expect(byId.v39.pve.rows).toHaveLength(72);
      expect(bardoOutput.pve.rows).toHaveLength(72);
      expect(byId.v39.team).toHaveLength(30);
      expect(bardoOutput.team).toHaveLength(30);
      expect(bardoOutput.teamPvp).toHaveLength(3);
      expect(byId.v39.team.filter((entry) => entry.teamId === 'suporte')).toHaveLength(15);
      expect(byId.v39.snapshots['1'][0].naturalPhys).toBe(2);
      expect(byId.v310.snapshots['1'][0].naturalPhys).toBe(5);
      expect(byId.v310.druidaExperiments).toHaveLength(4);
      expect(bardoOutput.druidaExperiments).toHaveLength(4);
    },
    300000
  );

  it('valida as mecânicas corrigidas do harness v2', () => {
    const rules = SCENARIOS[1];
    const profile = (level: Level, id: string) =>
      PROFILES_BY_LEVEL[level].find((entry) => entry.id === id)!;

    // Paladino: Arma Sagrada é Ação Menor, custa 3 PP e dura 3 turnos.
    const paladin = buildPc(profile(10, 'paladino'), rules);
    const dragon = buildMonster(getPhysicalMonster(rules, 10), rules);
    const paladinPpBefore = paladin.pp;
    executeTurn(
      mulberry32(11),
      paladin,
      dragon,
      [dragon],
      [paladin],
      rules,
      false
    );
    expect(paladin.pp).toBe(paladinPpBefore - 3);
    expect(paladin.buffs).toHaveLength(1);
    expect(effectiveAttackFor(paladin.attack, paladin).type).toBe('radiante');
    endActorTurn(paladin);
    endActorTurn(paladin);
    expect(paladin.buffs).toHaveLength(0);
    expect(effectiveAttackFor(paladin.attack, paladin).type).toBe('fisico');

    // Druida: não transforma com PV cheio; transforma em recurso defensivo com PV ≤ 50%.
    const druid = buildPc(profile(5, 'druida'), rules);
    const giant = buildMonster(getPhysicalMonster(rules, 5), rules);
    executeTurn(
      mulberry32(12),
      druid,
      giant,
      [giant],
      [druid],
      rules,
      false
    );
    expect(druid.transformed).toBe(false);
    druid.hp = Math.floor(druid.hpMax * 0.4);
    executeTurn(
      mulberry32(13),
      druid,
      giant,
      [giant],
      [druid],
      rules,
      false
    );
    expect(druid.transformed).toBe(true);
    expect(druid.tempHp).toBeGreaterThan(0);

    // Ladino: Ataque Furtivo só soma quando o contexto permite.
    const ladinoProfile = profile(1, 'ladino');
    const averageSneak = (sneakContext: boolean) => {
      let total = 0;
      for (let index = 0; index < 400; index += 1) {
        const ladino = buildPc(ladinoProfile, rules);
        const target = buildMonster(getPhysicalMonster(rules, 1), rules);
        total += resolveSingleAttackAction(
          mulberry32(1000 + index),
          ladino,
          target,
          effectiveAttackFor(ladino.attack, ladino),
          rules,
          [target],
          sneakContext
        );
      }
      return total / 400;
    };
    expect(averageSneak(true)).toBeGreaterThan(averageSneak(false) + 0.3);

    // Bardo: Palavras Cortantes reduz o dano de um aliado e consome a Reação.
    const bard = buildPc(profile(5, 'bardo'), rules);
    const ally = buildPc(profile(5, 'guerreiro'), rules);
    const reduced = applyBardReaction(mulberry32(14), ally, 12, [ally, bard]);
    expect(reduced).toBeLessThan(12);
    expect(bard.reactionAvailable).toBe(false);
    expect(bard.inspirationSpec).toBeDefined();

    // Mago: escolhe ataque em área com múltiplos inimigos e tenta Paralisia uma vez.
    const mage = buildPc(profile(10, 'mago'), rules);
    const goblinA = buildMonster(getPhysicalMonster(rules, 1), rules);
    const goblinB = buildMonster(getPhysicalMonster(rules, 1), rules);
    const chosen = chooseAction(
      mage,
      goblinA,
      [goblinA, goblinB],
      rules,
      false
    );
    expect(chosen?.kind).toBe('area');
    const mageControl = buildPc(profile(10, 'mago'), rules);
    const target = buildMonster(getPhysicalMonster(rules, 1), rules);
    const magePpBefore = mageControl.pp;
    executeTurn(
      mulberry32(15),
      mageControl,
      target,
      [target],
      [mageControl],
      rules,
      false
    );
    expect(mageControl.controlUsed).toBe(true);
    expect(mageControl.pp).toBeLessThan(magePpBefore);

    // Clérigo: self-heal permitido em Curar Ferimentos; Paladino/Druida só curam aliados.
    const cleric = buildPc(profile(5, 'clerigo'), rules);
    const rat = buildMonster(getPhysicalMonster(rules, 1), rules);
    cleric.hp = Math.floor(cleric.hpMax * 0.3);
    const clericHpBefore = cleric.hp;
    executeTurn(
      mulberry32(16),
      cleric,
      rat,
      [rat],
      [cleric],
      rules,
      false
    );
    expect(cleric.hp).toBeGreaterThan(clericHpBefore);

    // Equipe B inclui Bardo, Druida, Paladino e Mago.
    expect(TEAM_VARIANTS[1].ids).toEqual(['paladino', 'bardo', 'druida', 'mago']);
  });

  it('modela os poderes do Druida: Chicote, Enredar, Relâmpagos, Matilha, Bagas e políticas de forma/cura', () => {
    const rules = SCENARIOS[1];
    const druidProfile = (level: Level) =>
      PROFILES_BY_LEVEL[level].find((entry) => entry.id === 'druida')!;

    // Chicote de Espinhos é opção de ataque (1 PP).
    for (const level of LEVELS) {
      const druid = buildPc(druidProfile(level), rules);
      expect(
        singleAttackOptions(druid, rules).some((attack) =>
          attack.name.includes('Chicote de Espinhos')
        )
      ).toBe(true);
    }

    // Enredar: alvo de Corpo baixo falha, fica Impedido, sofre dano periódico no NP3
    // e troca vantagem/desvantagem nas rolagens de ataque.
    const enchanter = buildPc(druidProfile(10), rules);
    const goblin = buildMonster(getPhysicalMonster(rules, 1), rules);
    expect(castEntangle(mulberry32(20), enchanter, [goblin])).toBe(true);
    expect(goblin.impededTurns).toBe(2);
    expect(goblin.entangledDamageDice).toBe(1);
    expect(attackRollModeFor(goblin, enchanter)).toBe('disadv');
    expect(attackRollModeFor(enchanter, goblin)).toBe('adv');
    goblin.hp = 50;
    executeTurn(
      mulberry32(21),
      goblin,
      enchanter,
      [enchanter],
      [goblin],
      rules,
      false
    );
    expect(goblin.hp).toBeLessThan(50);

    // Convocar Relâmpagos: conjuração, raio em área e expiração por turnos.
    const stormDruid = buildPc(druidProfile(10), rules);
    const stormPpBefore = stormDruid.pp;
    expect(castStorm(stormDruid)).toBe(true);
    expect(stormDruid.pp).toBe(stormPpBefore - 4);
    expect(stormDruid.storm?.turnsRemaining).toBe(3);
    const dragonA = buildMonster(getPhysicalMonster(rules, 10), rules);
    const dragonB = buildMonster(getMagicMonster(rules, 10), rules);
    const stormHpA = dragonA.hp;
    const stormHpB = dragonB.hp;
    callStormBolt(mulberry32(22), stormDruid, [dragonA, dragonB], rules);
    expect(dragonA.hp).toBeLessThan(stormHpA);
    expect(dragonB.hp).toBeLessThan(stormHpB);
    endActorTurn(stormDruid);
    endActorTurn(stormDruid);
    endActorTurn(stormDruid);
    expect(stormDruid.storm).toBeUndefined();

    // Líder da Matilha: 3 lobos no NP3, atacam com metade do nível.
    const wolfDruid = buildPc(druidProfile(10), rules);
    const wolfPpBefore = wolfDruid.pp;
    expect(castWolves(wolfDruid)).toBe(true);
    expect(wolfDruid.pp).toBe(wolfPpBefore - 2);
    expect(wolfDruid.wolves?.count).toBe(3);
    const rat = buildMonster(getPhysicalMonster(rules, 1), rules);
    rat.hp = 50;
    const wolfDamage = commandWolves(mulberry32(23), wolfDruid, rat, [rat], rules);
    expect(wolfDamage).toBeGreaterThan(0);
    expect(rat.hp).toBeLessThan(50);

    // Bagas de Vida: cria frutos e consome em Ação Menor.
    const berryDruid = buildPc(druidProfile(10), rules);
    const berryPpBefore = berryDruid.pp;
    expect(castBerries(berryDruid)).toBe(true);
    expect(berryDruid.pp).toBe(berryPpBefore - 2);
    expect(berryDruid.berries?.count).toBe(5);
    berryDruid.hp = 5;
    expect(consumeBerry(berryDruid, berryDruid)).toBe(3);
    expect(berryDruid.hp).toBe(8);
    expect(berryDruid.berries?.count).toBe(4);

    // Políticas de forma: nunca / sempre / defensiva.
    const enemy = buildMonster(getPhysicalMonster(rules, 5), rules);
    const neverProfile = { ...druidProfile(5), formPolicy: 'never' as const };
    const neverDruid = buildPc(neverProfile, rules);
    neverDruid.hp = Math.floor(neverDruid.hpMax * 0.4);
    executeTurn(
      mulberry32(24),
      neverDruid,
      enemy,
      [enemy],
      [neverDruid],
      rules,
      false
    );
    expect(neverDruid.transformed).toBe(false);
    const alwaysProfile = { ...druidProfile(5), formPolicy: 'always' as const };
    const alwaysDruid = buildPc(alwaysProfile, rules);
    executeTurn(
      mulberry32(25),
      alwaysDruid,
      enemy,
      [enemy],
      [alwaysDruid],
      rules,
      false
    );
    expect(alwaysDruid.transformed).toBe(true);

    // Variante: Curar Ferimentos permitindo auto-cura.
    const selfHealProfile = {
      ...druidProfile(5),
      heal: { ...druidProfile(5).heal!, canSelf: true },
    };
    const selfHealDruid = buildPc(selfHealProfile, rules);
    selfHealDruid.hp = Math.floor(selfHealDruid.hpMax * 0.3);
    const beforeHeal = selfHealDruid.hp;
    executeTurn(
      mulberry32(26),
      selfHealDruid,
      enemy,
      [enemy],
      [selfHealDruid],
      rules,
      false
    );
    expect(selfHealDruid.hp).toBeGreaterThan(beforeHeal);
  });

  it('modela os ajustes do Bardo na v3.10: Zombaria +2/+2/+3, mantendo RM ÷2 e Forma Selvagem sem Corpo', () => {
    const v310 = SCENARIOS[1];
    const v310Bardo = SCENARIOS[2];
    const profile = (level: Level, id: string) =>
      PROFILES_BY_LEVEL[level].find((entry) => entry.id === id)!;

    expect(v310Bardo.id).toBe('v310-bardo');
    expect(v310Bardo.specialMagicDiv).toBe(2);
    expect(v310Bardo.zombariaFixedByRank).toEqual([2, 2, 3]);
    expect(v310Bardo.formAddsCorpo).toBe(false);

    // Radiante/Psíquico continuam com metade da RM; Elemental não muda.
    const target = buildMonster(getMagicMonster(v310, 10), v310);
    target.magicReduction = 9;
    expect(damageReductionFor('radiante', target, v310)).toBe(4);
    expect(damageReductionFor('psiquico', target, v310)).toBe(4);
    expect(damageReductionFor('radiante', target, v310Bardo)).toBe(4);
    expect(damageReductionFor('psiquico', target, v310Bardo)).toBe(4);
    expect(damageReductionFor('elemental', target, v310Bardo)).toBe(9);
    expect(applyDamage(20, 'radiante', target, false, v310)).toBe(16);
    expect(applyDamage(20, 'radiante', target, false, v310Bardo)).toBe(16);
    expect(applyDamage(20, 'psiquico', target, false, v310Bardo)).toBe(16);

    // Clérigo (Chama Sagrada radiante) e Paladino NP3 (Arma Sagrada radiante)
    // não perdem dano: a regra de RM pela metade foi mantida.
    for (const level of LEVELS) {
      const monster = buildMonster(getMagicMonster(v310, level), v310);
      const cleric310 = buildPc(profile(level, 'clerigo'), v310);
      const clericBardo = buildPc(profile(level, 'clerigo'), v310Bardo);
      expect(
        estimateAttackDamage(clericBardo.attack, clericBardo, monster, v310Bardo)
      ).toBeCloseTo(
        estimateAttackDamage(cleric310.attack, cleric310, monster, v310),
        10
      );
    }
    const paladin310 = buildPc(profile(10, 'paladino'), v310);
    const paladinBardo = buildPc(profile(10, 'paladino'), v310Bardo);
    paladin310.buffs = [{
      name: 'Arma Sagrada NP3',
      attackBonus: 3,
      damageBonus: 3,
      typeOverride: 'radiante',
      turnsRemaining: 3,
    }];
    paladinBardo.buffs = [{ ...paladin310.buffs[0] }];
    const magicMonster = buildMonster(getMagicMonster(v310, 10), v310);
    expect(
      estimateAttackDamage(
        effectiveAttackFor(paladinBardo.attack, paladinBardo),
        paladinBardo,
        magicMonster,
        v310Bardo
      )
    ).toBeCloseTo(
      estimateAttackDamage(
        effectiveAttackFor(paladin310.attack, paladin310),
        paladin310,
        magicMonster,
        v310
      ),
      10
    );

    // Bardo: Zombaria Viciosa com +2/+2/+3 fixos por faixa (NP1/NP2/NP3).
    const zombariaBonus = [2, 2, 3];
    LEVELS.forEach((level, index) => {
      const bard310 = buildPc(profile(level, 'bardo'), v310);
      const bardBardo = buildPc(profile(level, 'bardo'), v310Bardo);
      expect(bard310.alternateAttack?.fixedBonus).toBe(0);
      expect(bardBardo.alternateAttack?.fixedBonus).toBe(zombariaBonus[index]);
      expect(bardBardo.alternateAttack?.name).toContain('Zombaria Viciosa');
      expect(bardBardo.alternateAttack?.diceCount).toBe(index + 1);
      expect(bardBardo.alternateAttack?.type).toBe('psiquico');
      expect(bardBardo.alternateAttack?.nextAttackDisadvantage).toBe(true);
      expect(bardBardo.extraAttacks[0]?.physicalResistancePenaltyOnHit).toBe(2);
    });
    const bardSnap = profileSnapshot(profile(10, 'bardo'), v310Bardo);
    expect(bardSnap.alternateAttack).toContain('3d3+3');
    expect(bardSnap.stun).toContain('Distorção Sonora NP3');

    // Druida: Forma Selvagem continua sem somar Corpo.
    const expectedFormCorpo: Record<Level, number> = { 1: 6, 5: 11, 10: 15 };
    for (const level of LEVELS) {
      const druida = buildPc(profile(level, 'druida'), v310Bardo);
      expect(transformActor(druida, v310Bardo)).toBe(true);
      expect(druida.attack.usesAttr).toBe('none');
      expect(attackAttributeBonus(druida.attack, druida, v310Bardo)).toBe(0);
    }
    const formSnapBardo = profileSnapshot(profile(10, 'druida'), v310Bardo).form;
    expect(formSnapBardo?.damage).toBe('2d3+7');
    expect(formSnapBardo?.addsCorpo).toBe(false);
    expect(formSnapBardo?.corpoBonus).toBe(0);
    expect(expectedFormCorpo[10]).toBe(15);
  });

  it('modela o controle do Bardo: Desvantagem da Zombaria, -2 RF do Acorde e Atordoado da Distorção', () => {
    const rules = SCENARIOS[2];
    const profile = (level: Level, id: string) =>
      PROFILES_BY_LEVEL[level].find((entry) => entry.id === id)!;

    // Zombaria Viciosa: no acerto, alvo fica com Desvantagem no próximo ataque.
    const bard = buildPc(profile(5, 'bardo'), rules);
    let zTarget = buildMonster(getPhysicalMonster(rules, 1), rules);
    zTarget.hp = 500;
    let hit = false;
    for (let seed = 0; seed < 80 && !hit; seed += 1) {
      zTarget = buildMonster(getPhysicalMonster(rules, 1), rules);
      zTarget.hp = 500;
      zTarget.defMagic = 0;
      resolveSingleAttackAction(
        mulberry32(700 + seed),
        bard,
        zTarget,
        bard.alternateAttack!,
        rules,
        [zTarget],
        false
      );
      hit = zTarget.nextAttackDisadvantage;
    }
    expect(hit).toBe(true);
    expect(attackRollModeFor(zTarget, bard)).toBe('disadv');
    zTarget.defPhysical = 0;
    resolveSingleAttackAction(
      mulberry32(800),
      zTarget,
      bard,
      zTarget.attack,
      rules,
      [bard],
      false
    );
    expect(zTarget.nextAttackDisadvantage).toBe(false);

    // Acorde Ressonante: ao acertar e o alvo falhar em Corpo (12 + Espírito),
    // sofre -2 de Resistência Física até o fim do próximo turno dele.
    const acordeBard = buildPc(profile(5, 'bardo'), rules);
    acordeBard.pp = 50;
    let aTarget = buildMonster(getPhysicalMonster(rules, 1), rules);
    let debuffed = false;
    for (let seed = 0; seed < 80 && !debuffed; seed += 1) {
      aTarget = buildMonster(getPhysicalMonster(rules, 1), rules);
      aTarget.hp = 500;
      aTarget.physReduction = 10;
      aTarget.magicReduction = 10;
      aTarget.defMagic = 0;
      resolveSingleAttackAction(
        mulberry32(900 + seed),
        acordeBard,
        aTarget,
        acordeBard.extraAttacks.find((attack) =>
          attack.name.includes('Acorde Ressonante')
        )!,
        rules,
        [aTarget],
        false
      );
      debuffed = aTarget.physReductionPenalty === 2;
    }
    expect(debuffed).toBe(true);
    expect(damageReductionFor('fisico', aTarget, rules)).toBe(8);
    expect(
      estimateAttackDamage(
        effectiveAttackFor(acordeBard.attack, acordeBard),
        acordeBard,
        aTarget,
        rules
      )
    ).toBeGreaterThan(0);
    endActorTurn(aTarget);
    expect(aTarget.physReductionPenalty).toBe(0);
    expect(damageReductionFor('fisico', aTarget, rules)).toBe(10);

    // Distorção Sonora: falha no teste de Espírito deixa Atordoado;
    // o alvo perde o turno, testa no fim do turno e fica imune por 1 turno.
    const stunner = buildPc(profile(10, 'bardo'), rules);
    const stunned = buildMonster(getPhysicalMonster(rules, 5), rules);
    stunned.attrs.espirito = 0;
    stunned.hp = 500;
    const ppBefore = stunner.pp;
    const sonicBefore = stunned.hp;
    const sonicDamage = castDistortion(
      mulberry32(1001),
      stunner,
      stunned,
      [stunned],
      rules
    );
    expect(stunner.pp).toBe(ppBefore - 2);
    expect(stunned.stunnedTurns).toBe(2);
    expect(sonicDamage).toBeGreaterThan(0);
    expect(stunned.hp).toBeLessThan(sonicBefore);

    // Enquanto Atordoado (ou imune), não pode ser alvo de outro Atordoado.
    const ppBeforeBlocked = stunner.pp;
    expect(
      castDistortion(
        mulberry32(1002),
        stunner,
        stunned,
        [stunned],
        rules
      )
    ).toBe(0);
    expect(stunner.pp).toBe(ppBeforeBlocked);

    // Turno 1 perdido; ainda Atordoado para o turno 2.
    const stunnerHpBefore = stunner.hp;
    executeTurn(
      mulberry32(1003),
      stunned,
      stunner,
      [stunner],
      [stunned],
      rules,
      false
    );
    expect(stunner.hp).toBe(stunnerHpBefore);
    expect(stunned.stunnedTurns).toBe(1);

    // Turno 2 perdido; termina Atordoado e ganha imunidade de 1 turno.
    executeTurn(
      mulberry32(1004),
      stunned,
      stunner,
      [stunner],
      [stunned],
      rules,
      false
    );
    expect(stunner.hp).toBe(stunnerHpBefore);
    expect(stunned.stunnedTurns).toBe(0);
    expect(stunned.stunImmunityTurns).toBe(1);
    expect(
      castDistortion(
        mulberry32(1005),
        stunner,
        stunned,
        [stunned],
        rules
      )
    ).toBe(0);

    // Turno livre do alvo: a imunidade ao mesmo controle se encerra.
    executeTurn(
      mulberry32(1006),
      stunned,
      stunner,
      [stunner],
      [stunned],
      rules,
      false
    );
    expect(stunned.stunImmunityTurns).toBe(0);

    // A IA do Bardo escolhe Distorção Sonora contra alvo perigoso.
    const aiBard = buildPc(profile(5, 'bardo'), rules);
    const fighter = buildPc(profile(5, 'guerreiro'), rules);
    fighter.attrs.espirito = 0;
    const aiResult = maybeBardoControlAction(
      mulberry32(1007),
      aiBard,
      fighter,
      [fighter],
      rules
    );
    expect(aiResult).not.toBeNull();
    expect(fighter.stunnedTurns).toBeGreaterThan(0);
    expect(aiBard.pp).toBeLessThan(aiBard.ppMax);
  });
});
