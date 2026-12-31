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
import { describe, expect, it } from 'vitest';
import { CLASSES } from '../../../src/data/gameData';

type Attr = 'corpo' | 'mente' | 'espirito';
type DamageType = 'fisico' | 'elemental' | 'mistico' | 'psiquico' | 'radiante';
type AttrUse =
  | 'weapon'
  | 'magic'
  | 'explicit-espirito'
  | 'explicit-mente'
  | 'explicit-corpo'
  | 'none';

interface Rules {
  id: string;
  label: string;
  damageAttrFraction: number;
  pvppBonus: number;
  naturalDiv: number | null;
  naturalOffset: number;
  monsterResBonus: number;
  explicitFullAttrWhenZero: boolean;
}

const BASELINE: Rules = {
  id: 'v38',
  label: 'v3.8 atual',
  damageAttrFraction: 1,
  pvppBonus: 0,
  naturalDiv: null,
  naturalOffset: 0,
  monsterResBonus: 0,
  explicitFullAttrWhenZero: true,
};

const PROPOSED: Rules = {
  id: 'v39',
  label: 'v3.9 proposta',
  damageAttrFraction: 0,
  pvppBonus: 3,
  naturalDiv: 3,
  naturalOffset: 0,
  monsterResBonus: 1,
  explicitFullAttrWhenZero: true,
};

const HALF_BALANCED: Rules = {
  id: 'v39-half-nat4-res1',
  label: 'v3.9 dano + metade atributo, natural /4, Res +1',
  damageAttrFraction: 0.5,
  pvppBonus: 3,
  naturalDiv: 4,
  naturalOffset: 0,
  monsterResBonus: 1,
  explicitFullAttrWhenZero: false,
};

const VARIANTS: Rules[] = [
  BASELINE,
  PROPOSED,
  {
    ...PROPOSED,
    id: 'v39-zeroattr-only',
    label: 'v3.9 só dano sem atributo',
    pvppBonus: 0,
    naturalDiv: null,
    monsterResBonus: 0,
  },
  { ...PROPOSED, id: 'v39-nat4', label: 'v3.9 natural /4', naturalDiv: 4 },
  { ...PROPOSED, id: 'v39-res0', label: 'v3.9 sem +1 Res monstro', monsterResBonus: 0 },
  {
    ...PROPOSED,
    id: 'v39-nat4-res0',
    label: 'v3.9 natural /4 + sem +1 Res monstro',
    naturalDiv: 4,
    monsterResBonus: 0,
  },
  {
    ...PROPOSED,
    id: 'v39-nat4-res0-semexcecoes',
    label: 'v3.9 natural /4 + sem +1 Res + sem exceções de atributo',
    naturalDiv: 4,
    monsterResBonus: 0,
    explicitFullAttrWhenZero: false,
  },
  {
    ...BASELINE,
    id: 'v38-pvpp3',
    label: 'v3.8 + +3 PV/PP',
    pvppBonus: 3,
  },
  {
    ...BASELINE,
    id: 'v38-pvpp3-nat3',
    label: 'v3.8 + +3 PV/PP + natural /3 (sem Res monstro +1)',
    pvppBonus: 3,
    naturalDiv: 3,
  },
  {
    ...BASELINE,
    id: 'v38-pvpp3-nat4',
    label: 'v3.8 + +3 PV/PP + natural /4 (sem Res monstro +1)',
    pvppBonus: 3,
    naturalDiv: 4,
  },
  {
    ...BASELINE,
    id: 'v38-nat3-res1',
    label: 'v3.8 + natural /3 + Res +1',
    naturalDiv: 3,
    monsterResBonus: 1,
  },
  {
    ...BASELINE,
    id: 'v38-nat4-res1',
    label: 'v3.8 + natural /4 + Res +1',
    naturalDiv: 4,
    monsterResBonus: 1,
  },
  {
    ...BASELINE,
    id: 'v39-fullattr-nat3-res1',
    label: 'v3.9 com atributo no dano + +3 PV/PP + natural /3 + Res +1',
    pvppBonus: 3,
    naturalDiv: 3,
    monsterResBonus: 1,
  },
  {
    ...BASELINE,
    id: 'v39-fullattr-nat4-res1',
    label: 'v3.9 com atributo no dano + +3 PV/PP + natural /4 + Res +1',
    pvppBonus: 3,
    naturalDiv: 4,
    monsterResBonus: 1,
  },
  HALF_BALANCED,
  {
    ...HALF_BALANCED,
    id: 'v39-half-nat3-res1',
    label: 'v3.9 metade atributo, natural /3, Res +1',
    naturalDiv: 3,
  },
  {
    ...HALF_BALANCED,
    id: 'v39-half-nat4-res0',
    label: 'v3.9 metade atributo, natural /4, sem +1 Res',
    monsterResBonus: 0,
  },
];

const SCENARIO_B: Rules = {
  id: 'b-nat2',
  label: 'Cenário B: atributo no dano + +5 PV/PP + natural /2 + Res +1',
  damageAttrFraction: 1,
  pvppBonus: 5,
  naturalDiv: 2,
  naturalOffset: 0,
  monsterResBonus: 1,
  explicitFullAttrWhenZero: true,
};

const SCENARIO_B_NAT3: Rules = {
  ...SCENARIO_B,
  id: 'b-nat3',
  label: 'Cenário B: atributo no dano + +5 PV/PP + natural /3 + Res +1',
  naturalDiv: 3,
};

const SCENARIO_B_NAT4: Rules = {
  ...SCENARIO_B,
  id: 'b-nat4',
  label: 'Cenário B: atributo no dano + +5 PV/PP + natural /4 + Res +1',
  naturalDiv: 4,
};

const SCENARIO_B_VARIANTS: Rules[] = [
  BASELINE,
  {
    ...BASELINE,
    id: 'v38-pvpp5',
    label: 'v3.8 + +5 PV/PP',
    pvppBonus: 5,
  },
  {
    ...BASELINE,
    id: 'v38-nat2',
    label: 'v3.8 + natural /2',
    naturalDiv: 2,
  },
  {
    ...BASELINE,
    id: 'v38-nat4',
    label: 'v3.8 + natural /4',
    naturalDiv: 4,
  },
  {
    ...BASELINE,
    id: 'v38-res1',
    label: 'v3.8 + Res de monstro +1',
    monsterResBonus: 1,
  },
  {
    ...BASELINE,
    id: 'v38-nat2-res1',
    label: 'v3.8 + natural /2 + Res +1',
    naturalDiv: 2,
    monsterResBonus: 1,
  },
  {
    ...BASELINE,
    id: 'v38-nat4-res1',
    label: 'v3.8 + natural /4 + Res +1',
    naturalDiv: 4,
    monsterResBonus: 1,
  },
  SCENARIO_B,
  {
    ...SCENARIO_B,
    id: 'b-nat2-res0',
    label: 'Cenário B (/2) sem +1 Res de monstro',
    monsterResBonus: 0,
  },
  SCENARIO_B_NAT3,
  {
    ...SCENARIO_B_NAT3,
    id: 'b-nat3-res0',
    label: 'Cenário B (/3) sem +1 Res de monstro',
    monsterResBonus: 0,
  },
  SCENARIO_B_NAT4,
  {
    ...SCENARIO_B_NAT4,
    id: 'b-nat4-res0',
    label: 'Cenário B (/4) sem +1 Res de monstro',
    monsterResBonus: 0,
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
}

interface Profile {
  id: string;
  name: string;
  classId: string;
  level: 1 | 6;
  attrs: Record<Attr, number>;
  defPhysical: number;
  defMagic: number;
  basePhysReduction: number;
  baseMagicReduction: number;
  attack: AttackSpec;
  fallback?: AttackSpec;
  critThreshold: 5 | 6;
  naturalCorpo?: number;
  naturalEspirito?: number;
}

interface MonsterSpec {
  id: string;
  name: string;
  level: number;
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
  level: number;
  attrs: Record<Attr, number>;
  hp: number;
  hpMax: number;
  pp: number;
  ppMax: number;
  defPhysical: number;
  defMagic: number;
  physReduction: number;
  magicReduction: number;
  attack: AttackSpec;
  fallback?: AttackSpec;
  critThreshold: 5 | 6;
}

const CLASS_BY_ID = new Map(CLASSES.map((cls) => [cls.id, cls]));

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
    attack: {
      name: 'Martelo de Guerra + Fúria',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 2,
      diceSides: 3,
      fixedBonus: 4, // 2 da arma + 2 da Fúria
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    classId: 'guerreiro',
    level: 1,
    attrs: { corpo: 10, mente: 6, espirito: 4 },
    defPhysical: 21,
    defMagic: 14,
    basePhysReduction: 2, // Couro Trabalhado
    baseMagicReduction: 0,
    attack: {
      name: 'Espada Curta + Mestre de Armas 1',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 2, // 1 da arma + 1 do poder
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    classId: 'paladino',
    level: 1,
    attrs: { corpo: 10, mente: 4, espirito: 8 },
    defPhysical: 21,
    defMagic: 18,
    basePhysReduction: 1, // Couro Simples
    baseMagicReduction: 0,
    attack: {
      name: 'Maça Cerimonial + Arma Sagrada 1',
      attr: 'corpo',
      attackBonus: 1,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 2, // 1 da arma + 1 do poder
      usesAttr: 'weapon',
      ppCost: 0,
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
    attack: {
      name: 'Rajada Mística (1 PP, soma Espírito)',
      attr: 'espirito',
      attackBonus: 0,
      vs: 'magic',
      type: 'mistico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 0,
      usesAttr: 'explicit-espirito',
      ppCost: 1,
    },
    fallback: {
      name: 'Adaga',
      attr: 'mente',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 0,
      usesAttr: 'weapon',
      ppCost: 0,
    },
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
    attack: {
      name: 'Foice Druídica (Espírito)',
      attr: 'espirito',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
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
    attack: {
      name: 'Chama Sagrada (2 PP)',
      attr: 'espirito',
      attackBonus: 0,
      vs: 'magic',
      type: 'radiante',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 0,
      usesAttr: 'magic',
      ppCost: 2,
    },
    fallback: {
      name: 'Maça Cerimonial',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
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
    attack: {
      name: 'Rapieira',
      attr: 'mente',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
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
    attack: {
      name: 'Arco Curto + Arquearia 1',
      attr: 'mente',
      attackBonus: 1,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 2, // 1 da arma + 1 de Arquearia
      usesAttr: 'weapon',
      ppCost: 0,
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
    attack: {
      name: 'Rapieira',
      attr: 'mente',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
];

const LEVEL_6_PROFILES: Profile[] = [
  {
    id: 'barbaro',
    name: 'Bárbaro',
    classId: 'barbaro',
    level: 6,
    attrs: { corpo: 13, mente: 8, espirito: 6 },
    defPhysical: 23,
    defMagic: 16,
    basePhysReduction: 6, // Brúnea 4 + poder 2
    baseMagicReduction: 0,
    attack: {
      name: 'Martelo de Guerra + Fúria',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 2,
      diceSides: 3,
      fixedBonus: 4,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    classId: 'guerreiro',
    level: 6,
    attrs: { corpo: 13, mente: 8, espirito: 6 },
    defPhysical: 24,
    defMagic: 16,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: {
      name: 'Espada + Mestre de Armas 2',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 3, // 1 da arma + 2 do poder
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 5,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    classId: 'paladino',
    level: 6,
    attrs: { corpo: 13, mente: 6, espirito: 8 },
    defPhysical: 24,
    defMagic: 18,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: {
      name: 'Maça + Arma Sagrada 2',
      attr: 'corpo',
      attackBonus: 2,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 3, // 1 da arma + 2 do poder
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'mago',
    name: 'Mago',
    classId: 'mago',
    level: 6,
    attrs: { corpo: 6, mente: 8, espirito: 13 },
    defPhysical: 23,
    defMagic: 23,
    basePhysReduction: 0,
    baseMagicReduction: 0,
    attack: {
      name: 'Rajada Mística NP2 (1 PP, soma Espírito)',
      attr: 'espirito',
      attackBonus: 0,
      vs: 'magic',
      type: 'mistico',
      diceCount: 2,
      diceSides: 3,
      fixedBonus: 0,
      usesAttr: 'explicit-espirito',
      ppCost: 1,
    },
    fallback: {
      name: 'Adaga',
      attr: 'mente',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 0,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'druida',
    name: 'Druida',
    classId: 'druida',
    level: 6,
    attrs: { corpo: 7, mente: 7, espirito: 13 },
    defPhysical: 23,
    defMagic: 23,
    basePhysReduction: 1, // Pele de Árvore NP2
    baseMagicReduction: 0,
    attack: {
      name: 'Foice Druídica (Espírito)',
      attr: 'espirito',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    classId: 'clerigo',
    level: 6,
    attrs: { corpo: 8, mente: 6, espirito: 13 },
    defPhysical: 18,
    defMagic: 23,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: {
      name: 'Chama Sagrada NP2 (2 PP)',
      attr: 'espirito',
      attackBonus: 0,
      vs: 'magic',
      type: 'radiante',
      diceCount: 2,
      diceSides: 3,
      fixedBonus: 0,
      usesAttr: 'magic',
      ppCost: 2,
    },
    fallback: {
      name: 'Maça Cerimonial',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'ladino',
    name: 'Ladino',
    classId: 'ladino',
    level: 6,
    attrs: { corpo: 8, mente: 13, espirito: 6 },
    defPhysical: 18,
    defMagic: 16,
    basePhysReduction: 2, // Couro Trabalhado
    baseMagicReduction: 0,
    attack: {
      name: 'Rapieira',
      attr: 'mente',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'ranger',
    name: 'Ranger',
    classId: 'ranger',
    level: 6,
    attrs: { corpo: 8, mente: 13, espirito: 6 },
    defPhysical: 18,
    defMagic: 16,
    basePhysReduction: 4, // Brúnea
    baseMagicReduction: 0,
    attack: {
      name: 'Arco Longo + Arquearia 2',
      attr: 'mente',
      attackBonus: 2,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 4, // 2 da arma + 2 de Arquearia
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
  {
    id: 'bardo',
    name: 'Bardo',
    classId: 'bardo',
    level: 6,
    attrs: { corpo: 6, mente: 10, espirito: 11 },
    defPhysical: 16,
    defMagic: 21,
    basePhysReduction: 2, // Couro Trabalhado
    baseMagicReduction: 0,
    attack: {
      name: 'Rapieira',
      attr: 'mente',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 1,
      diceSides: 3,
      fixedBonus: 1,
      usesAttr: 'weapon',
      ppCost: 0,
    },
    critThreshold: 6,
  },
];

const MONSTERS: MonsterSpec[] = [
  {
    id: 'rato',
    name: 'Rato Gigante',
    level: 1,
    pv: 12,
    attrs: { corpo: 7, mente: 8, espirito: 7 },
    defPhysical: 9,
    defMagic: 10,
    res: 1,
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
    res: 2,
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
    id: 'hidra',
    name: 'Hidra (1 cabeça, sem cura/veneno)',
    level: 6,
    pv: 75,
    attrs: { corpo: 13, mente: 13, espirito: 13 },
    defPhysical: 19,
    defMagic: 19,
    res: 9,
    attack: {
      name: 'Mordida',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 2,
      diceSides: 3,
      fixedBonus: 2,
    },
  },
  {
    id: 'aoao',
    name: 'Ao Ao',
    level: 6,
    pv: 72,
    attrs: { corpo: 14, mente: 13, espirito: 13 },
    defPhysical: 19,
    defMagic: 20,
    res: 9,
    attack: {
      name: 'Mordida',
      attr: 'corpo',
      attackBonus: 0,
      vs: 'physical',
      type: 'fisico',
      diceCount: 3,
      diceSides: 6,
      fixedBonus: 3,
    },
  },
];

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

function naturalResistance(attr: number, rules: Rules): number {
  if (rules.naturalDiv === null) return 0;
  return Math.max(
    0,
    Math.floor((attr - rules.naturalOffset) / rules.naturalDiv)
  );
}

function buildPc(profile: Profile, rules: Rules): Actor {
  const cls = CLASS_BY_ID.get(profile.classId);
  if (!cls) throw new Error(`Classe ausente: ${profile.classId}`);
  const levelGain = Math.round(1.5 * Math.floor(profile.level / 2));
  const hpMax =
    profile.attrs.corpo +
    cls.pvDice * 2 +
    cls.pvBonus +
    levelGain +
    rules.pvppBonus;
  const ppMax =
    profile.attrs.espirito +
    cls.ppDice * 2 +
    cls.ppBonus +
    levelGain +
    rules.pvppBonus;
  const naturalPhys = naturalResistance(
    profile.naturalCorpo ?? profile.attrs.corpo,
    rules
  );
  const naturalMagic = naturalResistance(
    profile.naturalEspirito ?? profile.attrs.espirito,
    rules
  );
  return {
    id: profile.id,
    name: profile.name,
    level: profile.level,
    attrs: profile.attrs,
    hp: hpMax,
    hpMax,
    pp: ppMax,
    ppMax,
    defPhysical: profile.defPhysical,
    defMagic: profile.defMagic,
    physReduction: profile.basePhysReduction + naturalPhys,
    magicReduction: profile.baseMagicReduction + naturalMagic,
    attack: profile.attack,
    fallback: profile.fallback,
    critThreshold: profile.critThreshold,
  };
}

function buildMonster(monster: MonsterSpec, rules: Rules): Actor {
  const res = monster.res + rules.monsterResBonus;
  return {
    id: monster.id,
    name: monster.name,
    level: monster.level,
    attrs: monster.attrs,
    hp: monster.pv,
    hpMax: monster.pv,
    pp: 0,
    ppMax: 0,
    defPhysical: monster.defPhysical,
    defMagic: monster.defMagic,
    physReduction: res,
    magicReduction: res,
    attack: {
      ...monster.attack,
      usesAttr: 'none',
      ppCost: 0,
    },
    critThreshold: 6,
  };
}

function baseAttributeForAttack(attack: AttackSpec, attacker: Actor): number {
  if (attack.usesAttr === 'weapon') return attacker.attrs[attack.attr];
  if (attack.usesAttr === 'magic') return attacker.attrs.espirito;
  if (attack.usesAttr === 'explicit-espirito') {
    return attacker.attrs.espirito;
  }
  if (attack.usesAttr === 'explicit-mente') return attacker.attrs.mente;
  if (attack.usesAttr === 'explicit-corpo') return attacker.attrs.corpo;
  return 0;
}

function attackAttributeBonus(
  attack: AttackSpec,
  attacker: Actor,
  rules: Rules
): number {
  const isExplicit = attack.usesAttr.startsWith('explicit');
  if (rules.damageAttrFraction > 0) {
    const attr = baseAttributeForAttack(attack, attacker);
    return Math.floor(attr * rules.damageAttrFraction);
  }
  if (isExplicit && rules.explicitFullAttrWhenZero) {
    return baseAttributeForAttack(attack, attacker);
  }
  return 0;
}

interface AttackRollResult {
  hit: boolean;
  critical: boolean;
  chaotic: boolean;
  proeza: boolean;
}

function resolveAttackRoll(
  rng: () => number,
  attackTotal: number,
  targetDefense: number,
  critThreshold: 5 | 6
): AttackRollResult {
  const dice = [d(rng, 6), d(rng, 6), d(rng, 6)];
  const sixes = dice.filter((die) => die === 6).length;
  const ones = dice.filter((die) => die === 1).length;
  const critFaces = dice.filter((die) => die >= critThreshold).length;
  if (ones >= 2) {
    return { hit: false, critical: false, chaotic: false, proeza: false };
  }
  if (sixes >= 2) {
    return {
      hit: true,
      critical: true,
      chaotic: sixes === 3,
      proeza: false,
    };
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
  rules: Rules,
  roll: AttackRollResult
): number {
  const bonus =
    attack.fixedBonus + attackAttributeBonus(attack, attacker, rules);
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

function applyDamage(
  raw: number,
  type: DamageType,
  target: Actor,
  chaotic: boolean
): number {
  if (raw <= 0) return 0;
  if (chaotic) return raw;
  let reduction: number;
  if (type === 'fisico') {
    reduction = target.physReduction;
  } else if (type === 'psiquico' || type === 'radiante') {
    reduction = Math.floor(target.magicReduction / 2);
  } else {
    reduction = target.magicReduction;
  }
  const minimum = Math.max(1, Math.floor(raw / 3));
  return Math.max(minimum, raw - reduction);
}

function chooseAttack(actor: Actor): AttackSpec | null {
  if (actor.attack.ppCost > 0) {
    if (actor.pp >= actor.attack.ppCost) {
      actor.pp -= actor.attack.ppCost;
      return actor.attack;
    }
    return actor.fallback ?? null;
  }
  return actor.attack;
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
  rules: Rules,
  trials: number,
  seedText: string,
  maxTurns = 120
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
      const attacker = current === 0 ? a : b;
      const defender = current === 0 ? b : a;
      const attack = chooseAttack(attacker);
      if (attack) {
        const attackTotal =
          attacker.attrs[attack.attr] + attack.attackBonus;
        const targetDefense =
          attack.vs === 'magic' ? defender.defMagic : defender.defPhysical;
        const roll = resolveAttackRoll(
          rng,
          attackTotal,
          targetDefense,
          attacker.critThreshold
        );
        if (roll.hit) {
          const raw = rollRawDamage(rng, attack, attacker, rules, roll);
          const final = applyDamage(raw, attack.type, defender, roll.chaotic);
          defender.hp -= final;
          if (defender.hp <= 0) {
            winner = current;
          }
        }
      }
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

function withSneak(profile: Profile): Profile {
  if (profile.id !== 'ladino') return profile;
  return {
    ...profile,
    attack: {
      ...profile.attack,
      name: `${profile.attack.name} + Ataque Furtivo (aliado adjacente)`,
      diceCount: profile.attack.diceCount + 1,
      diceSides: 3,
    },
  };
}

function expectedDamagePerAction(
  makeAttacker: () => Actor,
  makeTarget: () => Actor,
  rules: Rules,
  attacks: number,
  seedText: string
): number {
  const rng = mulberry32(hashString(seedText));
  let total = 0;
  for (let i = 0; i < attacks; i += 1) {
    const attacker = makeAttacker();
    const target = makeTarget();
    const attack = attacker.attack;
    const attackTotal = attacker.attrs[attack.attr] + attack.attackBonus;
    const targetDefense =
      attack.vs === 'magic' ? target.defMagic : target.defPhysical;
    const roll = resolveAttackRoll(
      rng,
      attackTotal,
      targetDefense,
      attacker.critThreshold
    );
    if (roll.hit) {
      const raw = rollRawDamage(rng, attack, attacker, rules, roll);
      total += applyDamage(raw, attack.type, target, roll.chaotic);
    }
  }
  return total / attacks;
}

function runPvpMatrix(
  profiles: Profile[],
  rules: Rules,
  trials: number
): {
  names: string[];
  matrix: Array<Array<number | null>>;
  classAverages: Record<string, number>;
  avgRounds: number;
  draws: number;
} {
  const names = profiles.map((profile) => profile.name);
  const matrix: Array<Array<number | null>> = profiles.map(() =>
    profiles.map(() => null)
  );
  const winsTotal = profiles.map(() => 0);
  const fightsTotal = profiles.map(() => 0);
  let roundsSum = 0;
  let roundsCount = 0;
  let draws = 0;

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
      roundsSum += result.avgRounds;
      roundsCount += 1;
    }
  }

  const classAverages: Record<string, number> = {};
  names.forEach((name, index) => {
    classAverages[name] = winsTotal[index] / fightsTotal[index];
  });

  return {
    names,
    matrix,
    classAverages,
    avgRounds: round(roundsSum / roundsCount, 1),
    draws,
  };
}

function runPveMatrix(
  profiles: Profile[],
  monsters: MonsterSpec[],
  rules: Rules,
  trials: number
): Array<{
  level: number;
  rows: Array<{
    className: string;
    monster: string;
    winRate: number;
    avgRounds: number;
    draws: number;
  }>;
}> {
  const levels = [...new Set(profiles.map((profile) => profile.level))].sort();
  return levels.map((level) => {
    const levelProfiles = profiles.filter(
      (profile) => profile.level === level
    );
    const levelMonsters = monsters.filter(
      (monster) => monster.level === level
    );
    const rows: Array<{
      className: string;
      monster: string;
      winRate: number;
      avgRounds: number;
      draws: number;
    }> = [];
    for (const profile of levelProfiles) {
      const pveProfile = withSneak(profile);
      for (const monster of levelMonsters) {
        const result = simulateDuelFixed(
          () => buildPc(pveProfile, rules),
          () => buildMonster(monster, rules),
          rules,
          trials,
          `${rules.id}:pve:${level}:${profile.id}:${monster.id}`
        );
        rows.push({
          className: profile.name,
          monster: monster.name,
          winRate: result.winsA / result.trials,
          avgRounds: result.avgRounds,
          draws: result.draws,
        });
      }
    }
    return { level, rows };
  });
}

const TEAM_IDS = ['guerreiro', 'clerigo', 'mago', 'ladino'];

function teamProfilesForLevel(level: 1 | 6): Profile[] {
  const profiles = level === 1 ? LEVEL_1_PROFILES : LEVEL_6_PROFILES;
  return TEAM_IDS.map((id) => {
    const profile = profiles.find((entry) => entry.id === id);
    if (!profile) throw new Error(`Perfil ausente no time: ${id}`);
    return withSneak(profile);
  });
}

interface TeamBattleResult {
  encounter: string;
  playerWinRate: number;
  monsterWinRate: number;
  draws: number;
  avgRounds: number;
  avgSurvivors: number;
}

function simulateTeamBattle(
  team: Profile[],
  monster: MonsterSpec,
  monsterCount: number,
  rules: Rules,
  trials: number,
  seedText: string,
  maxRounds = 60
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

        let target: Actor;
        const attacker = entry.actor;
        if (entry.side === 0) {
          target = monsters[monsters.findIndex((actor) => actor.hp > 0)];
        } else {
          target = alivePcs[Math.floor(rng() * alivePcs.length)];
        }

        const attack = chooseAttack(attacker);
        if (!attack) continue;
        const attackTotal =
          attacker.attrs[attack.attr] + attack.attackBonus;
        const targetDefense =
          attack.vs === 'magic' ? target.defMagic : target.defPhysical;
        const roll = resolveAttackRoll(
          rng,
          attackTotal,
          targetDefense,
          attacker.critThreshold
        );
        if (!roll.hit) continue;
        const raw = rollRawDamage(rng, attack, attacker, rules, roll);
        const final = applyDamage(raw, attack.type, target, roll.chaotic);
        target.hp -= final;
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
    encounter: `${team.length} PCs vs ${monsterCount}× ${monster.name}`,
    playerWinRate: round(playerWins / trials, 3),
    monsterWinRate: round(monsterWins / trials, 3),
    draws,
    avgRounds: round(totalRounds / trials, 1),
    avgSurvivors: round(totalSurvivors / trials, 1),
  };
}

function runTeamBattles(rules: Rules, trials: number): TeamBattleResult[] {
  const goblin = MONSTERS.find((entry) => entry.id === 'goblin')!;
  const aoao = MONSTERS.find((entry) => entry.id === 'aoao')!;
  const level1Team = teamProfilesForLevel(1);
  const level6Team = teamProfilesForLevel(6);
  return [
    simulateTeamBattle(
      level1Team,
      goblin,
      2,
      rules,
      trials,
      `${rules.id}:team:l1:goblin2`
    ),
    simulateTeamBattle(
      level1Team,
      goblin,
      4,
      rules,
      trials,
      `${rules.id}:team:l1:goblin4`
    ),
    simulateTeamBattle(
      level6Team,
      aoao,
      2,
      rules,
      trials,
      `${rules.id}:team:l6:aoao2`
    ),
    simulateTeamBattle(
      level6Team,
      aoao,
      4,
      rules,
      trials,
      `${rules.id}:team:l6:aoao4`
    ),
  ];
}

function profileSnapshot(profile: Profile, rules: Rules) {
  const actor = buildPc(profile, rules);
  const naturalPhys = naturalResistance(
    profile.naturalCorpo ?? profile.attrs.corpo,
    rules
  );
  const naturalMagic = naturalResistance(
    profile.naturalEspirito ?? profile.attrs.espirito,
    rules
  );
  return {
    name: profile.name,
    level: profile.level,
    hp: actor.hpMax,
    pp: actor.ppMax,
    defPhysical: actor.defPhysical,
    defMagic: actor.defMagic,
    physReduction: actor.physReduction,
    naturalPhys,
    magicReduction: actor.magicReduction,
    naturalMagic,
  };
}

function summarizeVariant(rules: Rules) {
  const profiles = [...LEVEL_1_PROFILES, ...LEVEL_6_PROFILES];
  const pve = runPveMatrix(profiles, MONSTERS, rules, 250);
  const allRows = pve.flatMap((entry) => entry.rows);
  const avgWin =
    allRows.reduce((sum, row) => sum + row.winRate, 0) / allRows.length;
  const avgRounds =
    allRows.reduce((sum, row) => sum + row.avgRounds, 0) / allRows.length;
  const draws = allRows.reduce((sum, row) => sum + row.draws, 0);
  const pvp1 = runPvpMatrix(LEVEL_1_PROFILES, rules, 200);
  const pvp6 = runPvpMatrix(LEVEL_6_PROFILES, rules, 200);
  const team = runTeamBattles(rules, 200);
  const combine = (m: ReturnType<typeof runPvpMatrix>) => {
    const entries = Object.entries(m.classAverages);
    const values = entries.map(([, value]) => value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    return {
      avgRounds: m.avgRounds,
      spread: round(max - min, 3),
      top: entries
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, value]) => `${name} ${round(value * 100, 1)}%`),
      bottom: entries
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3)
        .map(([name, value]) => `${name} ${round(value * 100, 1)}%`),
      mago: round((m.classAverages.Mago ?? 0) * 100, 1),
      guerreiro: round((m.classAverages.Guerreiro ?? 0) * 100, 1),
      ladino: round((m.classAverages.Ladino ?? 0) * 100, 1),
      clerigo: round((m.classAverages['Clérigo'] ?? 0) * 100, 1),
      druida: round((m.classAverages.Druida ?? 0) * 100, 1),
    };
  };
  return {
    id: rules.id,
    label: rules.label,
    pve: {
      avgPlayerWinRate: round(avgWin, 3),
      avgRounds: round(avgRounds, 1),
      draws,
      level1AvgRounds: round(
        pve
          .find((entry) => entry.level === 1)!
          .rows.reduce((sum, row) => sum + row.avgRounds, 0) /
          pve.find((entry) => entry.level === 1)!.rows.length,
        1
      ),
      level6AvgRounds: round(
        pve
          .find((entry) => entry.level === 6)!
          .rows.reduce((sum, row) => sum + row.avgRounds, 0) /
          pve.find((entry) => entry.level === 6)!.rows.length,
        1
      ),
    },
    team: team.map((entry) => ({
      encounter: entry.encounter,
      playerWinRate: entry.playerWinRate,
      avgRounds: entry.avgRounds,
      avgSurvivors: entry.avgSurvivors,
    })),
    pvp1: combine(pvp1),
    pvp6: combine(pvp6),
  };
}

describe('playtest v3.9 — dano, PV/PP, resistência natural e Res de monstros', () => {
  it(
    'gera métricas comparativas entre v3.8 e v3.9',
    () => {
      const profiles = [...LEVEL_1_PROFILES, ...LEVEL_6_PROFILES];

      const profileTable = profiles.map((profile) => {
        const base = profileSnapshot(profile, BASELINE);
        const proposed = profileSnapshot(profile, PROPOSED);
        const pveProfile = withSneak(profile);
        const hp = proposed.hp - base.hp;
        const pp = proposed.pp - base.pp;
        const target =
          profile.level === 1
            ? MONSTERS.find((monster) => monster.id === 'goblin')!
            : MONSTERS.find((monster) => monster.id === 'aoao')!;
        const dprBase = expectedDamagePerAction(
          () => buildPc(pveProfile, BASELINE),
          () => buildMonster(target, BASELINE),
          BASELINE,
          5000,
          `dpr-base-${profile.id}-${profile.level}`
        );
        const dprProposed = expectedDamagePerAction(
          () => buildPc(pveProfile, PROPOSED),
          () => buildMonster(target, PROPOSED),
          PROPOSED,
          5000,
          `dpr-prop-${profile.id}-${profile.level}`
        );
        return {
          level: profile.level,
          name: profile.name,
          base: base,
          proposed,
          deltaHp: hp,
          deltaPp: pp,
          dprVsMonster: {
            monster: target.name,
            base: round(dprBase, 2),
            proposed: round(dprProposed, 2),
            ratio: round(dprProposed / dprBase, 2),
          },
        };
      });

      const pveBase = runPveMatrix(profiles, MONSTERS, BASELINE, 700);
      const pveProposed = runPveMatrix(profiles, MONSTERS, PROPOSED, 700);
      const pvpBase1 = runPvpMatrix(LEVEL_1_PROFILES, BASELINE, 500);
      const pvpProposed1 = runPvpMatrix(LEVEL_1_PROFILES, PROPOSED, 500);
      const pvpBase6 = runPvpMatrix(LEVEL_6_PROFILES, BASELINE, 500);
      const pvpProposed6 = runPvpMatrix(LEVEL_6_PROFILES, PROPOSED, 500);
      const teamBattles = {
        base: runTeamBattles(BASELINE, 400),
        proposed: runTeamBattles(PROPOSED, 400),
        halfBalanced: runTeamBattles(HALF_BALANCED, 400),
      };
      const variants = VARIANTS.map(summarizeVariant);

      const output = {
        profileTable,
        pve: {
          base: pveBase,
          proposed: pveProposed,
        },
        pvp: {
          level1: {
            base: pvpBase1,
            proposed: pvpProposed1,
          },
          level6: {
            base: pvpBase6,
            proposed: pvpProposed6,
          },
        },
        teamBattles,
        variants,
      };

      if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
        mkdirSync('qa/playtest-v3.9', { recursive: true });
        writeFileSync(
          'qa/playtest-v3.9/resultados.json',
          `${JSON.stringify(output, null, 2)}\n`
        );
      }
      expect(profileTable).toHaveLength(18);
      expect(pvpProposed1.matrix).toHaveLength(9);
    },
    120000
  );
});

describe('playtest v3.9 — cenário B (atributo no dano, +5 PV/PP, natural /2 e /4, Res +1)', () => {
  it(
    'compara o cenário B e a divisão por 4 com a v3.8',
    () => {
      const profiles = [...LEVEL_1_PROFILES, ...LEVEL_6_PROFILES];

      const profileTable = profiles.map((profile) => {
        const base = profileSnapshot(profile, BASELINE);
        const scenarioB = profileSnapshot(profile, SCENARIO_B);
        const scenarioB4 = profileSnapshot(profile, SCENARIO_B_NAT4);
        const pveProfile = withSneak(profile);
        const target =
          profile.level === 1
            ? MONSTERS.find((monster) => monster.id === 'goblin')!
            : MONSTERS.find((monster) => monster.id === 'aoao')!;

        const dprFor = (rules: Rules, seedTag: string) =>
          expectedDamagePerAction(
            () => buildPc(pveProfile, rules),
            () => buildMonster(target, rules),
            rules,
            5000,
            `b-dpr-${seedTag}-${profile.id}-${profile.level}`
          );
        const incomingFor = (rules: Rules, seedTag: string) =>
          expectedDamagePerAction(
            () => buildMonster(target, rules),
            () => buildPc(profile, rules),
            rules,
            5000,
            `b-incoming-${seedTag}-${profile.id}-${profile.level}`
          );

        const dprBase = dprFor(BASELINE, 'base');
        const dprB2 = dprFor(SCENARIO_B, 'b2');
        const dprB4 = dprFor(SCENARIO_B_NAT4, 'b4');
        const incomingBase = incomingFor(BASELINE, 'base');
        const incomingB2 = incomingFor(SCENARIO_B, 'b2');
        const incomingB4 = incomingFor(SCENARIO_B_NAT4, 'b4');

        const actionsToDown = (snapshotHp: number, incoming: number) =>
          incoming > 0 ? round(snapshotHp / incoming, 1) : 0;

        return {
          level: profile.level,
          name: profile.name,
          base,
          scenarioB,
          scenarioB4,
          deltaHp: scenarioB.hp - base.hp,
          deltaPp: scenarioB.pp - base.pp,
          dprVsMonster: {
            monster: target.name,
            base: round(dprBase, 2),
            scenarioB: round(dprB2, 2),
            scenarioB4: round(dprB4, 2),
            ratioB2: round(dprB2 / dprBase, 2),
            ratioB4: round(dprB4 / dprBase, 2),
          },
          incomingFromMonster: {
            monster: target.name,
            base: round(incomingBase, 2),
            scenarioB: round(incomingB2, 2),
            scenarioB4: round(incomingB4, 2),
            actionsToDownBase: actionsToDown(base.hp, incomingBase),
            actionsToDownB2: actionsToDown(scenarioB.hp, incomingB2),
            actionsToDownB4: actionsToDown(scenarioB4.hp, incomingB4),
          },
        };
      });

      const pveBase = runPveMatrix(profiles, MONSTERS, BASELINE, 700);
      const pveB2 = runPveMatrix(profiles, MONSTERS, SCENARIO_B, 700);
      const pveB4 = runPveMatrix(profiles, MONSTERS, SCENARIO_B_NAT4, 700);
      const pvpBase1 = runPvpMatrix(LEVEL_1_PROFILES, BASELINE, 500);
      const pvpB2_1 = runPvpMatrix(LEVEL_1_PROFILES, SCENARIO_B, 500);
      const pvpB4_1 = runPvpMatrix(LEVEL_1_PROFILES, SCENARIO_B_NAT4, 500);
      const pvpBase6 = runPvpMatrix(LEVEL_6_PROFILES, BASELINE, 500);
      const pvpB2_6 = runPvpMatrix(LEVEL_6_PROFILES, SCENARIO_B, 500);
      const pvpB4_6 = runPvpMatrix(LEVEL_6_PROFILES, SCENARIO_B_NAT4, 500);

      const teamBattles = {
        base: runTeamBattles(BASELINE, 400),
        scenarioB: runTeamBattles(SCENARIO_B, 400),
        scenarioB4: runTeamBattles(SCENARIO_B_NAT4, 400),
      };
      const variants = SCENARIO_B_VARIANTS.map(summarizeVariant);

      const summarizePve = (pve: ReturnType<typeof runPveMatrix>) =>
        pve.map((levelEntry) => {
          const byClass: Record<
            string,
            { winRate: number; avgRounds: number }
          > = {};
          for (const row of levelEntry.rows) {
            const current = byClass[row.className] ?? {
              winRate: 0,
              avgRounds: 0,
            };
            const count = levelEntry.rows.filter(
              (entry) => entry.className === row.className
            ).length;
            byClass[row.className] = {
              winRate: current.winRate + row.winRate / count,
              avgRounds: current.avgRounds + row.avgRounds / count,
            };
          }
          const avgWin =
            levelEntry.rows.reduce((sum, row) => sum + row.winRate, 0) /
            levelEntry.rows.length;
          const avgRounds =
            levelEntry.rows.reduce((sum, row) => sum + row.avgRounds, 0) /
            levelEntry.rows.length;
          return {
            level: levelEntry.level,
            avgWinRate: round(avgWin, 3),
            avgRounds: round(avgRounds, 1),
            byClass: Object.fromEntries(
              Object.entries(byClass).map(([name, value]) => [
                name,
                {
                  winRate: round(value.winRate, 3),
                  avgRounds: round(value.avgRounds, 1),
                },
              ])
            ),
          };
        });

      const summarizePvp = (matrix: ReturnType<typeof runPvpMatrix>) => {
        const entries = Object.entries(matrix.classAverages);
        const values = entries.map(([, value]) => value);
        const max = Math.max(...values);
        const min = Math.min(...values);
        const percent = (value: number) => round(value * 100, 1);
        const sorted = [...entries].sort((a, b) => b[1] - a[1]);
        return {
          avgRounds: matrix.avgRounds,
          draws: matrix.draws,
          spread: round(max - min, 3),
          classAverages: Object.fromEntries(
            entries.map(([name, value]) => [name, percent(value)])
          ),
          top3: sorted
            .slice(0, 3)
            .map(([name, value]) => `${name} ${percent(value)}%`),
          bottom3: sorted
            .slice(-3)
            .reverse()
            .map(([name, value]) => `${name} ${percent(value)}%`),
        };
      };

      const compactVariants = variants.map((variant) => ({
        id: variant.id,
        label: variant.label,
        pveWin: variant.pve.avgPlayerWinRate,
        pveRounds: variant.pve.avgRounds,
        pveLevel1Rounds: variant.pve.level1AvgRounds,
        pveLevel6Rounds: variant.pve.level6AvgRounds,
        team: Object.fromEntries(
          variant.team.map((entry) => [
            entry.encounter,
            {
              win: entry.playerWinRate,
              rounds: entry.avgRounds,
              survivors: entry.avgSurvivors,
            },
          ])
        ),
        pvp1: {
          spread: variant.pvp1.spread,
          mago: variant.pvp1.mago,
          rounds: variant.pvp1.avgRounds,
          top3: variant.pvp1.top,
          bottom3: variant.pvp1.bottom,
        },
        pvp6: {
          spread: variant.pvp6.spread,
          mago: variant.pvp6.mago,
          rounds: variant.pvp6.avgRounds,
          top3: variant.pvp6.top,
          bottom3: variant.pvp6.bottom,
        },
      }));

      const profileCompactTable = profileTable.map((row) => ({
        level: row.level,
        name: row.name,
        defPhysical: row.base.defPhysical,
        defMagic: row.base.defMagic,
        hp: [row.base.hp, row.scenarioB.hp, row.scenarioB4.hp],
        pp: [row.base.pp, row.scenarioB.pp, row.scenarioB4.pp],
        naturalPhys: [
          row.base.naturalPhys,
          row.scenarioB.naturalPhys,
          row.scenarioB4.naturalPhys,
        ],
        physReduction: [
          row.base.physReduction,
          row.scenarioB.physReduction,
          row.scenarioB4.physReduction,
        ],
        naturalMagic: [
          row.base.naturalMagic,
          row.scenarioB.naturalMagic,
          row.scenarioB4.naturalMagic,
        ],
        magicReduction: [
          row.base.magicReduction,
          row.scenarioB.magicReduction,
          row.scenarioB4.magicReduction,
        ],
        dpr: [
          row.dprVsMonster.base,
          row.dprVsMonster.scenarioB,
          row.dprVsMonster.scenarioB4,
        ],
        incoming: [
          row.incomingFromMonster.base,
          row.incomingFromMonster.scenarioB,
          row.incomingFromMonster.scenarioB4,
        ],
        actionsToDown: [
          row.incomingFromMonster.actionsToDownBase,
          row.incomingFromMonster.actionsToDownB2,
          row.incomingFromMonster.actionsToDownB4,
        ],
        target: row.dprVsMonster.monster,
      }));

      const pveMatchupTable = pveBase.flatMap((levelEntry) => {
        const b2Level = pveB2.find(
          (entry) => entry.level === levelEntry.level
        )!;
        const b4Level = pveB4.find(
          (entry) => entry.level === levelEntry.level
        )!;
        return levelEntry.rows.map((row, index) => ({
          level: levelEntry.level,
          className: row.className,
          monster: row.monster,
          base: { winRate: row.winRate, avgRounds: row.avgRounds },
          scenarioB: {
            winRate: b2Level.rows[index].winRate,
            avgRounds: b2Level.rows[index].avgRounds,
          },
          scenarioB4: {
            winRate: b4Level.rows[index].winRate,
            avgRounds: b4Level.rows[index].avgRounds,
          },
        }));
      });

      const output = {
        profileTable,
        profileCompactTable,
        pve: {
          base: pveBase,
          scenarioB: pveB2,
          scenarioB4: pveB4,
          summary: {
            base: summarizePve(pveBase),
            scenarioB: summarizePve(pveB2),
            scenarioB4: summarizePve(pveB4),
          },
          matchups: pveMatchupTable,
        },
        pvp: {
          level1: {
            base: pvpBase1,
            scenarioB: pvpB2_1,
            scenarioB4: pvpB4_1,
          },
          level6: {
            base: pvpBase6,
            scenarioB: pvpB2_6,
            scenarioB4: pvpB4_6,
          },
          summary: {
            level1: {
              base: summarizePvp(pvpBase1),
              scenarioB: summarizePvp(pvpB2_1),
              scenarioB4: summarizePvp(pvpB4_1),
            },
            level6: {
              base: summarizePvp(pvpBase6),
              scenarioB: summarizePvp(pvpB2_6),
              scenarioB4: summarizePvp(pvpB4_6),
            },
          },
        },
        teamBattles,
        variants,
        variantTable: compactVariants,
      };

      if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
        mkdirSync('qa/playtest-v3.9', { recursive: true });
        writeFileSync(
          'qa/playtest-v3.9/resultados-cenario-b.json',
          `${JSON.stringify(output, null, 2)}\n`
        );
      }
      expect(profileTable).toHaveLength(18);
      expect(profileTable[0].deltaHp).toBe(5);
      expect(profileTable[0].deltaPp).toBe(5);
      expect(pvpB2_1.matrix).toHaveLength(9);
      expect(teamBattles.scenarioB).toHaveLength(4);
    },
    120000
  );
});
