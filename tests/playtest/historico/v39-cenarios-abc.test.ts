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

/**
 * Playtest v3.9 — Cenários A, B e C (níveis 1, 5 e 10; PvE e PvP).
 *
 * Base: regras v3.9 (dano soma atributo; +5 PV/PP; resistência natural
 * floor(atributo ÷ 4); Res das criaturas já inclui +1 no bestiário).
 *
 * Cenário A: divisão das resistências naturais passa de 4 para 2.
 * Cenário B: sem divisão — RF natural = Corpo; RM natural = Espírito.
 * Cenário C: dano físico e mágico desconsidera o atributo do personagem.
 *
 * Não altera regras oficiais nem o app. Gera resultados em
 * qa/playtest-v3.9/resultados-cenarios-abc.json quando
 * WRITE_PLAYTEST_RESULTS=1.
 */

type Attr = 'corpo' | 'mente' | 'espirito';
type Level = 1 | 5 | 10;
type DamageType = 'fisico' | 'elemental' | 'mistico' | 'psiquico' | 'radiante';
type AttrUse = 'weapon' | 'magic' | 'explicit-espirito' | 'explicit-mente' | 'explicit-corpo' | 'none';

interface ScenarioRules {
  id: 'v39' | 'A' | 'B' | 'C';
  label: string;
  damageAttrFraction: number;
  naturalDiv: number | null;
  naturalAsAttribute: boolean;
  pvppBonus: number;
  monsterResBonus: number;
}

const SCENARIOS: ScenarioRules[] = [
  {
    id: 'v39',
    label: 'v3.9 atual (dano com atributo, natural ÷4, +5 PV/PP, Res oficial)',
    damageAttrFraction: 1,
    naturalDiv: 4,
    naturalAsAttribute: false,
    pvppBonus: 5,
    monsterResBonus: 0,
  },
  {
    id: 'A',
    label: 'Cenário A (v3.9 com resistência natural ÷2)',
    damageAttrFraction: 1,
    naturalDiv: 2,
    naturalAsAttribute: false,
    pvppBonus: 5,
    monsterResBonus: 0,
  },
  {
    id: 'B',
    label: 'Cenário B (v3.9 sem divisão: RF = Corpo, RM = Espírito)',
    damageAttrFraction: 1,
    naturalDiv: null,
    naturalAsAttribute: true,
    pvppBonus: 5,
    monsterResBonus: 0,
  },
  {
    id: 'C',
    label: 'Cenário C (v3.9 com dano físico e mágico sem atributo)',
    damageAttrFraction: 0,
    naturalDiv: 4,
    naturalAsAttribute: false,
    pvppBonus: 5,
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
  level: Level;
  attrs: Record<Attr, number>;
  defPhysical: number;
  defMagic: number;
  basePhysReduction: number;
  baseMagicReduction: number;
  attack: AttackSpec;
  fallback?: AttackSpec;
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
  level: Level;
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
    defPhysical: 21,
    defMagic: 14,
    basePhysReduction: 2, // Couro Trabalhado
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
    defMagic: 18,
    basePhysReduction: 1, // Couro Simples
    baseMagicReduction: 0,
    attack: melee('Maça Cerimonial + Arma Sagrada 1', 'corpo', 'fisico', 1, 3, 2, {
      attackBonus: 1,
    }),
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
    attack: melee('Rapieira', 'mente', 'fisico', 1, 3, 1),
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
    defPhysical: 23,
    defMagic: 15,
    basePhysReduction: 6, // Cota de Malha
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
    defMagic: 19,
    basePhysReduction: 6, // Cota de Malha
    baseMagicReduction: 0,
    attack: melee('Maça + Arma Sagrada 2', 'corpo', 'fisico', 1, 3, 3, {
      attackBonus: 2,
    }),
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
    attack: melee('Rapieira', 'mente', 'fisico', 1, 3, 1),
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
    defPhysical: 25,
    defMagic: 16,
    basePhysReduction: 8, // Placas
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
    defMagic: 20,
    basePhysReduction: 8, // Placas
    baseMagicReduction: 0,
    attack: melee('Maça + Arma Sagrada 3', 'corpo', 'fisico', 1, 3, 4, {
      attackBonus: 3,
    }),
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
    attack: melee('Rapieira', 'mente', 'fisico', 1, 3, 1),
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
const MONSTERS: MonsterSpec[] = [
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

const PHYSICAL_MONSTER_BY_LEVEL: Record<Level, MonsterSpec> = {
  1: MONSTERS.find((monster) => monster.id === 'goblin')!,
  5: MONSTERS.find((monster) => monster.id === 'gigante')!,
  10: MONSTERS.find((monster) => monster.id === 'dragao')!,
};

const MAGIC_MONSTER_BY_LEVEL: Record<Level, MonsterSpec> = {
  // Nível 1 não tem criatura oficial com ataque mágico; usamos o mesmo
  // perfil de ataque do Goblin (1d6, +8) convertido em dano Místico para
  // medir a Resistência Mágica no nível 1.
  1: {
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
  },
  5: MONSTERS.find((monster) => monster.id === 'anhanga')!,
  10: MONSTERS.find((monster) => monster.id === 'tau')!,
};

const TEAM_MONSTER_BY_LEVEL: Record<Level, MonsterSpec> = {
  1: MONSTERS.find((monster) => monster.id === 'goblin')!,
  5: MONSTERS.find((monster) => monster.id === 'gigante')!,
  10: MONSTERS.find((monster) => monster.id === 'dragao')!,
};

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

function naturalResistance(attr: number, rules: ScenarioRules): number {
  if (rules.naturalAsAttribute) return Math.max(0, attr);
  if (rules.naturalDiv === null) return 0;
  return Math.max(0, Math.floor(attr / rules.naturalDiv));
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
    rules.pvppBonus;
  const ppMax =
    profile.attrs.espirito +
    cls.ppDice * 2 +
    cls.ppBonus +
    levelGain +
    rules.pvppBonus;
  const naturalPhys = naturalResistance(profile.attrs.corpo, rules);
  const naturalMagic = naturalResistance(profile.attrs.espirito, rules);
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

function buildMonster(monster: MonsterSpec, rules: ScenarioRules): Actor {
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
  rules: ScenarioRules
): number {
  if (rules.damageAttrFraction <= 0) return 0;
  return Math.floor(baseAttributeForAttack(attack, attacker) * rules.damageAttrFraction);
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

function resolveOneAttack(
  rng: () => number,
  attacker: Actor,
  defender: Actor,
  rules: ScenarioRules
): number {
  const attack = chooseAttack(attacker);
  if (!attack) return 0;
  const attackTotal = attacker.attrs[attack.attr] + attack.attackBonus;
  const targetDefense =
    attack.vs === 'magic' ? defender.defMagic : defender.defPhysical;
  const roll = resolveAttackRoll(
    rng,
    attackTotal,
    targetDefense,
    attacker.critThreshold
  );
  if (!roll.hit) return 0;
  const raw = rollRawDamage(rng, attack, attacker, rules, roll);
  return applyDamage(raw, attack.type, defender, roll.chaotic);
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
      const attacker = current === 0 ? a : b;
      const defender = current === 0 ? b : a;
      const damage = resolveOneAttack(rng, attacker, defender, rules);
      if (damage > 0) {
        defender.hp -= damage;
        if (defender.hp <= 0) winner = current;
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
  encounter: string;
  playerWinRate: number;
  monsterWinRate: number;
  draws: number;
  avgRounds: number;
  avgSurvivors: number;
}

const TEAM_IDS = ['guerreiro', 'clerigo', 'mago', 'ladino'];

function teamProfilesForLevel(level: Level): Profile[] {
  const profiles = PROFILES_BY_LEVEL[level];
  return TEAM_IDS.map((id) => {
    const profile = profiles.find((entry) => entry.id === id);
    if (!profile) throw new Error(`Perfil ausente no time: ${id}`);
    return withSneak(profile);
  });
}

function simulateTeamBattle(
  level: Level,
  team: Profile[],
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

        const damage = resolveOneAttack(rng, attacker, target, rules);
        if (damage > 0) {
          target.hp -= damage;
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
    encounter: `4 PCs vs ${monsterCount}× ${monster.name}`,
    playerWinRate: round(playerWins / trials, 3),
    monsterWinRate: round(monsterWins / trials, 3),
    draws,
    avgRounds: round(totalRounds / trials, 1),
    avgSurvivors: round(totalSurvivors / trials, 1),
  };
}

function runTeamBattles(rules: ScenarioRules, trials: number): TeamBattleResult[] {
  const results: TeamBattleResult[] = [];
  for (const level of LEVELS) {
    const team = teamProfilesForLevel(level);
    const monster = TEAM_MONSTER_BY_LEVEL[level];
    for (const monsterCount of [1, 2, 4]) {
      results.push(
        simulateTeamBattle(
          level,
          team,
          monster,
          monsterCount,
          rules,
          trials,
          `${rules.id}:team:${level}:${monsterCount}`
        )
      );
    }
  }
  return results;
}

function profileSnapshot(profile: Profile, rules: ScenarioRules) {
  const actor = buildPc(profile, rules);
  const naturalPhys = naturalResistance(profile.attrs.corpo, rules);
  const naturalMagic = naturalResistance(profile.attrs.espirito, rules);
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
  };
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
  dprSamples: number;
}) {
  const profiles = LEVELS.flatMap((level) => PROFILES_BY_LEVEL[level]);

  const snapshots = Object.fromEntries(
    LEVELS.map((level) => [
      String(level),
      PROFILES_BY_LEVEL[level].map((profile) => profileSnapshot(profile, rules)),
    ])
  );

  const dpr = Object.fromEntries(
    LEVELS.map((level) => {
      const physicalMonster = PHYSICAL_MONSTER_BY_LEVEL[level];
      const magicMonster = MAGIC_MONSTER_BY_LEVEL[level];
      const entries = PROFILES_BY_LEVEL[level].map((profile) => {
        const pveProfile = withSneak(profile);
        const dprVsMonster = expectedDamagePerAction(
          () => buildPc(pveProfile, rules),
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

  const pveRows = runPveMatrix(profiles, MONSTERS, rules, opts.pveTrials);
  const pve = {
    rows: pveRows,
    summary: pveSummary(pveRows),
  };

  const team = runTeamBattles(rules, opts.teamTrials);

  return { rules, snapshots, dpr, pvp, pve, team };
}

const PVP_TRIALS = 300;
const PVE_TRIALS = 400;
const TEAM_TRIALS = 200;
const DPR_SAMPLES = 4000;

describe('playtest v3.9 — cenários A, B e C (níveis 1, 5 e 10; PvE e PvP)', () => {
  it(
    'compara v3.9 contra os cenários A, B e C em PvE e PvP',
    () => {
      const results = SCENARIOS.map((rules) =>
        buildScenarioOutput(rules, {
          pvpTrials: PVP_TRIALS,
          pveTrials: PVE_TRIALS,
          teamTrials: TEAM_TRIALS,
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
          levels: LEVELS,
          trials: {
            pvpPerPair: PVP_TRIALS,
            pvePerMatchup: PVE_TRIALS,
            teamPerEncounter: TEAM_TRIALS,
            dprSamples: DPR_SAMPLES,
          },
          scenarios: SCENARIOS,
          monsters: MONSTERS.map((monster) => ({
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
                critThreshold: profile.critThreshold,
              })),
            ])
          ),
        },
        scenarios: byId,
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
                encounter: entry.encounter,
                playerWinRate: entry.playerWinRate,
                avgRounds: entry.avgRounds,
                avgSurvivors: entry.avgSurvivors,
                draws: entry.draws,
              })),
            ])
          ),
        },
      };

      if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
        mkdirSync('qa/playtest-v3.9', { recursive: true });
        writeFileSync(
          'qa/playtest-v3.9/resultados-cenarios-abc.json',
          `${JSON.stringify(comparison, null, 2)}\n`
        );
      }

      expect(results).toHaveLength(4);
      expect(byId.v39.pvp['1'].names).toHaveLength(9);
      expect(byId.v39.pve.rows).toHaveLength(72);
      expect(byId.v39.team).toHaveLength(9);
      const lev10 = byId.v39.pvp['10'];
      expect(lev10).toBeDefined();
      expect(byId.A.pvp['1'].avgRounds).toBeGreaterThanOrEqual(
        byId.v39.pvp['1'].avgRounds
      );
    },
    300000
  );
});
