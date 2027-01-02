import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BESTIARY } from '../../functions/_lib/mcp/manual';
import { CLASSES, type ClassInfo } from '../../src/data/gameData';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { calculateDamage, type DamageType } from '../../src/shared/damage';
import { calculatePhysicalDefense } from '../../src/shared/rules';
import { MONSTER_TIERS } from '../../src/data/monsterData';

/**
 * Bateria completa v4.0 — PvE, PvP, regras e bordas.
 *
 * Modelo simplificado e reproduzível:
 * - perfis-arquétipo de nível 1, 5 e 10 com equipamento "de meio de caminho";
 * - ataques básicos (arma ou poder principal), sem condições/controle;
 * - críticos, falhas críticas, proezas, dano mínimo 1 e reduções por tipo;
 * - Orçamento de PP: pool = Espírito + dados médios da classe (Mm médio 1,5; fórmulas com média exata)
 *   + bônus + 5 de criação + progressão par atual (Mm médio 1,5 por nível
 *   par, mesma premissa do PV); custos do manual (Rajada Mística 1 PP,
 *   Chama Sagrada 3 PP, Curar Ferimentos 2 PP, armas 0); sem PP, conjurador
 *   cai para ataque básico 2Mm - 1 + Corpo; cura paga PP (sem teto de usos);
 *   cenário de dia = 3 combates do grupo contra 2 monstros, com descanso
 *   curto (2Mm + 1 PV e 2Mm + 1 PP) entre eles, PV/PP/mortes carregados;
 * - Personagem a 0 PV fica inconsciente: teste de morte no próprio turno
 *   (Corpo, meta 12, desvantagem; 3 sucessos volta com 1 PV — 3 PV em
 *   sucesso crítico —, 3 falhas morre; dano a 0 PV conta falha, crítico
 *   conta 2). Política declarada: ninguém ataca caído (execução é escolha
 *   narrativa); monstros escolhem alvo consciente ao acaso (sem foco
 *   perfeito), personagens focam o de menor PV; havendo aliado caído, o
 *   Suporte cura o caído de imediato e, sem cura disponível, um aliado
 *   ativo gasta a Ação Principal em Ajudar apenas em risco iminente
 *   (caído com 2 falhas no teste de morte; antes disso prioriza o combate)
 *   (volta com 1 PV, não age na rodada). Monstro a 0 PV morre. Se um lado
 *   fica sem ninguém consciente e o outro tem consciente, o encontro
 *   encerra como vitória do lado consciente (caídos não são executados);
 * - Guerreiro (Tanque) com Crítico Aprimorado: crítico com dois dados de
 *   face 5 ou 6 (25,93%); premissa de NP = rank do perfil (Nv 1 = NP1,
 *   Nv 5 = NP2 com +1 de dano no crítico, Nv 10 = NP3 com +2 e derrubada
 *   por teste oposto de Corpo; Caído ataca com desvantagem no próximo turno
 *   e se levanta — vantagem corpo a corpo contra Caído fora do modelo);
 * - Esquiva não entra na simulação de rodadas (fica em cenário de borda);
 * - PvE com monstros reais do Bestiário atual e dados do Gerador Express.
 *
 * Gera JSON em qa/v4.0/resultados-bateria-completa-v400.json quando
 * WRITE_PLAYTEST_RESULTS=1.
 */

type Attr = 'corpo' | 'mente' | 'espirito';
type DamageDefense = 'fisico' | 'magico';
type Level = 1 | 5 | 10;

interface AttackTemplate {
  name: string;
  attr: Attr;
  diceCount: number;
  diceSides: 3 | 6;
  /** Já inclui o atributo quando for ataque de personagem. */
  damageFlat: number;
  vs: DamageDefense;
  type: DamageType;
  /** Custo em PP por uso (0 = arma/ataque básico). */
  ppCost: number;
}

interface HealTemplate {
  name: string;
  diceCount: number;
  diceSides: 6;
  bonus: number;
  ppCost: number;
}

interface ActorTemplate {
  id: string;
  name: string;
  shortName: string;
  level: number;
  attrs: Record<Attr, number>;
  hpMax: number;
  ppMax: number;
  defPhysical: number;
  defMagic: number;
  resPhysical: number;
  resMagic: number;
  attack: AttackTemplate;
  heal?: HealTemplate;
  /** Crítico Aprimorado (Guerreiro): 0 = sem, 1/2/3 = NP do poder. */
  criticoAprimorado?: 0 | 1 | 2 | 3;
  source: 'personagem' | 'monstro';
  gear?: string;
}

interface Fighter extends ActorTemplate {
  key: string;
  side: 'A' | 'B';
  hp: number;
  pp: number;
  alive: boolean;
  prone: boolean;
  /** Inconsciente a 0 PV (só personagem); alive=false é morte definitiva. */
  down: boolean;
  deathSuccesses: number;
  deathFailures: number;
  /** Ajudado nesta rodada: não age até a próxima. */
  skipTurn: boolean;
}

interface ProfileSpec {
  id: string;
  name: string;
  role: 'Tanque' | 'Bruto' | 'Especialista' | 'Conjurador' | 'Suporte';
  level: Level;
  classId: string;
  attrs: Record<Attr, number>;
  armor: string;
  shield?: string;
  attack: {
    name: string;
    attr: Attr;
    diceCount: number;
    diceSides: 3 | 6;
    /** Bônus fixo da arma/poder, sem o atributo. */
    flat: number;
    vs: DamageDefense;
    type: DamageType;
  };
}

const ITEM_MAGIC_DEF: Record<string, number> = {
  'Túnica do Acólito': 1,
  'Vestes de Linho Consagrado': 1,
  'Manto Arcano': 2,
  'Manto do Estudioso': 3,
  'Hábito do Penitente': 3,
  'Vestimenta do Arquimago': 4,
  'Tomo Guardião': 3,
};

const ITEM_MAGIC_RES: Record<string, number> = {
  'Manto Arcano': 1,
};

const CLASS_BY_ID = new Map(CLASSES.map((cls) => [cls.id, cls as ClassInfo]));
const ITEM_BY_NAME = new Map(OFFICIAL_ITEMS.map((item) => [item.name, item]));

const PROFILE_SPECS: ProfileSpec[] = [
  // Nível 1
  {
    id: 'tanque',
    name: 'Tanque',
    role: 'Tanque',
    level: 1,
    classId: 'guerreiro',
    attrs: { corpo: 9, mente: 6, espirito: 5 },
    armor: 'Couro Trabalhado',
    shield: 'Escudo Madeira',
    attack: {
      name: 'Espada Curta',
      attr: 'corpo',
      diceCount: 1,
      diceSides: 3,
      flat: 1,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'bruto',
    name: 'Bruto',
    role: 'Bruto',
    level: 1,
    classId: 'barbaro',
    attrs: { corpo: 9, mente: 6, espirito: 5 },
    armor: 'Couro Simples',
    attack: {
      name: 'Martelo de Guerra',
      attr: 'corpo',
      diceCount: 2,
      diceSides: 3,
      flat: 2,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'especialista',
    name: 'Especialista',
    role: 'Especialista',
    level: 1,
    classId: 'ladino',
    attrs: { corpo: 6, mente: 9, espirito: 5 },
    armor: 'Colete de Couro Leve',
    shield: 'Broquel Leve',
    attack: {
      name: 'Rapieira',
      attr: 'mente',
      diceCount: 1,
      diceSides: 3,
      flat: 1,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'conjurador',
    name: 'Conjurador',
    role: 'Conjurador',
    level: 1,
    classId: 'mago',
    attrs: { corpo: 5, mente: 6, espirito: 9 },
    armor: 'Túnica do Acólito',
    attack: {
      name: 'Rajada Mística',
      attr: 'espirito',
      diceCount: 1,
      diceSides: 3,
      flat: 0,
      vs: 'magico',
      type: 'mistico',
    },
  },
  {
    id: 'suporte',
    name: 'Suporte',
    role: 'Suporte',
    level: 1,
    classId: 'clerigo',
    attrs: { corpo: 6, mente: 5, espirito: 9 },
    armor: 'Vestes de Linho Consagrado',
    attack: {
      name: 'Chama Sagrada',
      attr: 'espirito',
      diceCount: 1,
      diceSides: 3,
      flat: 0,
      vs: 'magico',
      type: 'radiante',
    },
  },
  // Nível 5
  {
    id: 'tanque',
    name: 'Tanque',
    role: 'Tanque',
    level: 5,
    classId: 'guerreiro',
    attrs: { corpo: 10, mente: 7, espirito: 5 },
    armor: 'Cota de Malha',
    shield: 'Escudo Torre',
    attack: {
      name: 'Espada de Guerra',
      attr: 'corpo',
      diceCount: 1,
      diceSides: 3,
      flat: 3,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'bruto',
    name: 'Bruto',
    role: 'Bruto',
    level: 5,
    classId: 'barbaro',
    attrs: { corpo: 10, mente: 7, espirito: 5 },
    armor: 'Brúnea',
    attack: {
      name: 'Machado do Carrasco',
      attr: 'corpo',
      diceCount: 3,
      diceSides: 3,
      flat: 1,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'especialista',
    name: 'Especialista',
    role: 'Especialista',
    level: 5,
    classId: 'ladino',
    attrs: { corpo: 6, mente: 10, espirito: 5 },
    armor: 'Manto Noturno',
    shield: 'Broquel Leve',
    attack: {
      name: 'Rapieira',
      attr: 'mente',
      diceCount: 1,
      diceSides: 3,
      flat: 1,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'conjurador',
    name: 'Conjurador',
    role: 'Conjurador',
    level: 5,
    classId: 'mago',
    attrs: { corpo: 5, mente: 6, espirito: 10 },
    armor: 'Manto Arcano',
    shield: 'Tomo Guardião',
    attack: {
      name: 'Rajada Mística',
      attr: 'espirito',
      diceCount: 2,
      diceSides: 3,
      flat: 0,
      vs: 'magico',
      type: 'mistico',
    },
  },
  {
    id: 'suporte',
    name: 'Suporte',
    role: 'Suporte',
    level: 5,
    classId: 'clerigo',
    attrs: { corpo: 6, mente: 5, espirito: 10 },
    armor: 'Manto do Estudioso',
    attack: {
      name: 'Chama Sagrada',
      attr: 'espirito',
      diceCount: 2,
      diceSides: 3,
      flat: 0,
      vs: 'magico',
      type: 'radiante',
    },
  },
  // Nível 10
  {
    id: 'tanque',
    name: 'Tanque',
    role: 'Tanque',
    level: 10,
    classId: 'guerreiro',
    attrs: { corpo: 12, mente: 7, espirito: 5 },
    armor: 'Placas',
    shield: 'Escudo de Batalha',
    attack: {
      name: 'Espada de Guerra',
      attr: 'corpo',
      diceCount: 1,
      diceSides: 3,
      flat: 3,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'bruto',
    name: 'Bruto',
    role: 'Bruto',
    level: 10,
    classId: 'barbaro',
    attrs: { corpo: 12, mente: 7, espirito: 5 },
    armor: 'Placas',
    attack: {
      name: 'Machado de Guerra Rúnico',
      attr: 'corpo',
      diceCount: 3,
      diceSides: 3,
      flat: 2,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'especialista',
    name: 'Especialista',
    role: 'Especialista',
    level: 10,
    classId: 'ladino',
    attrs: { corpo: 7, mente: 12, espirito: 5 },
    armor: 'Traje do Véu',
    shield: 'Broquel Leve',
    attack: {
      name: 'Punhal Sombrio',
      attr: 'mente',
      diceCount: 1,
      diceSides: 3,
      flat: 2,
      vs: 'fisico',
      type: 'fisico',
    },
  },
  {
    id: 'conjurador',
    name: 'Conjurador',
    role: 'Conjurador',
    level: 10,
    classId: 'mago',
    attrs: { corpo: 5, mente: 7, espirito: 12 },
    armor: 'Vestimenta do Arquimago',
    shield: 'Tomo Guardião',
    attack: {
      name: 'Rajada Mística',
      attr: 'espirito',
      diceCount: 3,
      diceSides: 3,
      flat: 0,
      vs: 'magico',
      type: 'mistico',
    },
  },
  {
    id: 'suporte',
    name: 'Suporte',
    role: 'Suporte',
    level: 10,
    classId: 'clerigo',
    attrs: { corpo: 6, mente: 6, espirito: 12 },
    armor: 'Hábito do Penitente',
    attack: {
      name: 'Chama Sagrada',
      attr: 'espirito',
      diceCount: 2,
      diceSides: 3,
      flat: 1,
      vs: 'magico',
      type: 'radiante',
    },
  },
];

function rankForLevel(level: Level): 0 | 1 | 2 {
  if (level === 1) return 0;
  if (level === 5) return 1;
  return 2;
}

function buildProfile(spec: ProfileSpec): ActorTemplate {
  const cls = CLASS_BY_ID.get(spec.classId);
  if (!cls) throw new Error(`Classe ausente: ${spec.classId}`);
  const armor = ITEM_BY_NAME.get(spec.armor);
  if (!armor) throw new Error(`Armadura ausente: ${spec.armor}`);
  const shield = spec.shield ? ITEM_BY_NAME.get(spec.shield) : undefined;
  if (spec.shield && !shield) throw new Error(`Escudo ausente: ${spec.shield}`);

  const armorDef = armor.defBonus ?? 0;
  const shieldDef = shield?.defBonus ?? 0;
  const defenseAttr: Attr =
    cls.primaryAttr === 'mente' && armor.attribute !== 'corpo' ? 'mente' : 'corpo';
  const shieldPhysicalRes =
    shield?.name === 'Escudo de Batalha' ? 1 : 0;
  const magicDefBonus =
    (ITEM_MAGIC_DEF[armor.name] ?? 0) + (shield ? ITEM_MAGIC_DEF[shield.name] ?? 0 : 0);
  const magicResBonus =
    (ITEM_MAGIC_RES[armor.name] ?? 0) +
    (shield ? ITEM_MAGIC_RES[shield.name] ?? 0 : 0);

  const levelGain = Math.round(1.5 * Math.floor(spec.level / 2));
  const hpMax = spec.attrs.corpo + cls.pvDice * 2 + cls.pvBonus + levelGain + 5;
  const ppMax =
    spec.attrs.espirito + cls.ppDice * 2 + cls.ppBonus + levelGain + 5;
  // Custos do manual (docs/mini-d6.md): Rajada Mística 1, Chama Sagrada 3.
  const attackPpCost =
    spec.attack.name === 'Rajada Mística'
      ? 1
      : spec.attack.name === 'Chama Sagrada'
        ? 3
        : 0;

  const attack: AttackTemplate = {
    name: spec.attack.name,
    attr: spec.attack.attr,
    diceCount: spec.attack.diceCount,
    diceSides: spec.attack.diceSides,
    damageFlat: spec.attrs[spec.attack.attr] + spec.attack.flat,
    vs: spec.attack.vs,
    type: spec.attack.type,
    ppCost: attackPpCost,
  };

  const rank = rankForLevel(spec.level);
  const heal: HealTemplate | undefined =
    spec.role === 'Suporte'
      ? {
          name: 'Curar Ferimentos',
          diceCount: rank + 1,
          diceSides: 6,
          bonus: spec.attrs.espirito,
          ppCost: 2, // Curar Ferimentos (manual)
        }
      : undefined;

  return {
    id: `pc-${spec.level}-${spec.id}`,
    name: `${spec.name} Nv ${spec.level}`,
    shortName: `${spec.name}`,
    level: spec.level,
    attrs: { ...spec.attrs },
    hpMax,
    ppMax,
    defPhysical: 10 + spec.attrs[defenseAttr] + armorDef + shieldDef,
    defMagic: 10 + spec.attrs.espirito + magicDefBonus,
    resPhysical:
      (armor.res ?? 0) +
      shieldPhysicalRes +
      Math.floor(spec.attrs.corpo / 4),
    resMagic: magicResBonus + Math.floor(spec.attrs.espirito / 4),
    attack,
    heal,
    criticoAprimorado:
      spec.classId === 'guerreiro' ? ((rank + 1) as 1 | 2 | 3) : 0,
    source: 'personagem',
    gear: spec.shield ? `${spec.armor} + ${spec.shield}` : spec.armor,
  };
}

const PROFILES_BY_LEVEL: Record<Level, ActorTemplate[]> = {
  1: PROFILE_SPECS.filter((spec) => spec.level === 1).map(buildProfile),
  5: PROFILE_SPECS.filter((spec) => spec.level === 5).map(buildProfile),
  10: PROFILE_SPECS.filter((spec) => spec.level === 10).map(buildProfile),
};

function profileOf(level: Level, id: string): ActorTemplate {
  const profile = PROFILES_BY_LEVEL[level].find((entry) =>
    entry.id.endsWith(`-${id}`)
  );
  if (!profile) throw new Error(`Perfil ausente: Nv ${level} ${id}`);
  return profile;
}

function parseAtk(atk: string): { diceCount: number; diceSides: 3 | 6; fixed: number } {
  const match = /(\d+)d(3|6)(?:\s*\+\s*(\d+))?/.exec(atk);
  if (!match) throw new Error(`Atk inválido: ${atk}`);
  return {
    diceCount: Number(match[1]),
    diceSides: Number(match[2]) as 3 | 6,
    fixed: Number(match[3] ?? 0),
  };
}

function buildMonster(
  name: string,
  kind: 'fisico' | 'magico'
): ActorTemplate {
  if (kind === 'magico' && name === 'Referência mágica Nv 1') {
    return {
      id: 'monstro-ref-magico-1',
      name: 'Ataque mágico de referência (Nv 1)',
      shortName: 'Ataque mágico Nv 1',
      level: 1,
      attrs: { corpo: 8, mente: 7, espirito: 7 },
      hpMax: 14,
      ppMax: 0,
      defPhysical: 10,
      defMagic: 11,
      resPhysical: 3,
      resMagic: 3,
      attack: {
        name: 'Rajada arcana',
        attr: 'espirito',
        diceCount: 1,
        diceSides: 6,
        damageFlat: 0,
        vs: 'magico',
        type: 'mistico',
        ppCost: 0,
      },
      source: 'monstro',
    };
  }

  const monster = BESTIARY.find((entry) => entry.nome === name);
  if (!monster) throw new Error(`Monstro ausente: ${name}`);
  const atk = parseAtk(monster.atk);
  return {
    id: `monstro-${monster.nome.toLowerCase().replace(/\s+/g, '-')}`,
    name: monster.nome,
    shortName: monster.nome,
    level: monster.nivel,
    attrs: {
      corpo: monster.corpo ?? 8,
      mente: monster.mente ?? 8,
      espirito: monster.espirito ?? 8,
    },
    hpMax: monster.pv ?? 20,
    ppMax: 0,
    defPhysical: monster.def ?? 12,
    defMagic: monster.mag ?? 13,
    resPhysical: monster.res ?? 3,
    resMagic: monster.res ?? 3,
    attack: {
      name: kind === 'fisico' ? 'Ataque base' : 'Ataque mágico',
      attr: kind === 'fisico' ? 'corpo' : 'espirito',
      diceCount: atk.diceCount,
      diceSides: atk.diceSides,
      damageFlat: atk.fixed,
      vs: kind === 'fisico' ? 'fisico' : 'magico',
      type: kind === 'fisico' ? 'fisico' : name === 'Tau' ? 'mistico' : 'elemental',
      ppCost: 0,
    },
    source: 'monstro',
  };
}

function monsterFor(level: Level, kind: 'fisico' | 'magico'): ActorTemplate {
  if (kind === 'fisico') {
    return buildMonster(
      level === 1
        ? 'Goblin'
        : level === 5
          ? 'Gigante da Colina'
          : 'Dragão Ancestral',
      'fisico'
    );
  }
  return buildMonster(
    level === 1 ? 'Referência mágica Nv 1' : level === 5 ? 'Anhangá' : 'Tau',
    'magico'
  );
}

// --- RNG e dados ---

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

function rollDie(rng: () => number, sides: number): number {
  return 1 + Math.floor(rng() * sides);
}

function roll3d6(rng: () => number): number {
  return rollDie(rng, 6) + rollDie(rng, 6) + rollDie(rng, 6);
}

function roundTo(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// --- Simulação ---

interface SideAccumulator {
  attacks: number;
  hits: number;
  crits: number;
  failCrits: number;
  chaotic: number;
  proezas: number;
  min1Hits: number;
  damage: number;
  healing: number;
  helps: number;
  downs: number;
  deaths: number;
  powerUses: number;
  ppSpent: number;
}

interface CarryState {
  hp: number;
  pp: number;
  alive: boolean;
}

interface BattleResult {
  winner: 'A' | 'B' | 'draw';
  rounds: number;
  accA: SideAccumulator;
  accB: SideAccumulator;
  /** PV/PP restantes do lado A (para o cenário de dia). */
  finalA: CarryState[];
  ppRemainingA: number;
  ppRemainingB: number;
}

function addAccumulator(target: SideAccumulator, source: SideAccumulator): void {
  target.attacks += source.attacks;
  target.hits += source.hits;
  target.crits += source.crits;
  target.failCrits += source.failCrits;
  target.chaotic += source.chaotic;
  target.proezas += source.proezas;
  target.min1Hits += source.min1Hits;
  target.damage += source.damage;
  target.healing += source.healing;
  target.helps += source.helps;
  target.downs += source.downs;
  target.deaths += source.deaths;
  target.powerUses += source.powerUses;
  target.ppSpent += source.ppSpent;
}

const MAX_ROUNDS = 100;

type RollTag =
  | 'normal'
  | 'crit'
  | 'triple6'
  | 'critFail'
  | 'triple1'
  | 'feat';

function classifyAttackRoll(dice: number[], criticoAprimorado = 0): RollTag {
  const sixes = dice.filter((die) => die === 6).length;
  const ones = dice.filter((die) => die === 1).length;
  if (dice.every((die) => die === 6)) return 'triple6';
  if (sixes >= 2) return 'crit';
  // Crítico Aprimorado (Guerreiro): dois dados de face 5 ou 6 também é crítico.
  if (
    criticoAprimorado >= 1 &&
    dice.filter((die) => die >= 5).length >= 2
  ) {
    return 'crit';
  }
  if (ones >= 2) return 'critFail';
  if (dice[0] === dice[1] && dice[1] === dice[2]) return 'feat';
  return 'normal';
}

function emptyAccumulator(): SideAccumulator {
  return {
    attacks: 0,
    hits: 0,
    crits: 0,
    failCrits: 0,
    chaotic: 0,
    proezas: 0,
    min1Hits: 0,
    damage: 0,
    healing: 0,
    helps: 0,
    downs: 0,
    deaths: 0,
    powerUses: 0,
    ppSpent: 0,
  };
}

function cloneFighters(
  teamA: ActorTemplate[],
  teamB: ActorTemplate[]
): Fighter[] {
  const make = (team: ActorTemplate[], side: 'A' | 'B'): Fighter[] =>
    team.map((actor, index) => ({
      ...actor,
      attrs: { ...actor.attrs },
      attack: { ...actor.attack },
      heal: actor.heal ? { ...actor.heal } : undefined,
      key: `${side}${index}`,
      side,
      hp: actor.hpMax,
      pp: actor.ppMax,
      alive: true,
      prone: false,
      down: false,
      deathSuccesses: 0,
      deathFailures: 0,
      skipTurn: false,
    }));
  return [...make(teamA, 'A'), ...make(teamB, 'B')];
}

function aliveOn(fighters: Fighter[], side: 'A' | 'B'): Fighter[] {
  return fighters.filter((fighter) => fighter.side === side && fighter.alive);
}

/** Consciente e capaz de agir/ser alvo. */
function activeOn(fighters: Fighter[], side: 'A' | 'B'): Fighter[] {
  return aliveOn(fighters, side).filter((fighter) => !fighter.down);
}

function downedOn(fighters: Fighter[], side: 'A' | 'B'): Fighter[] {
  return aliveOn(fighters, side).filter((fighter) => fighter.down);
}

/** Aplica dano respeitando 0 PV: personagem cai, monstro morre. */
function applyDamage(
  target: Fighter,
  amount: number,
  isCrit: boolean,
  targetAcc: SideAccumulator
): void {
  if (!target.alive) return;
  if (target.down) {
    target.deathFailures += isCrit ? 2 : 1;
    if (target.deathFailures >= 3) {
      target.alive = false;
      target.down = false;
      targetAcc.deaths += 1;
    }
    return;
  }
  target.hp = Math.max(0, target.hp - amount);
  if (target.hp === 0) {
    if (target.source === 'personagem') {
      target.down = true;
      target.prone = false;
      target.deathSuccesses = 0;
      target.deathFailures = 0;
      targetAcc.downs += 1;
    } else {
      target.alive = false;
      targetAcc.deaths += 1;
    }
  }
}

function targetFor(enemies: Fighter[]): Fighter {
  return [...enemies].sort(
    (a, b) => a.hp - b.hp || a.key.localeCompare(b.key)
  )[0];
}

function healTargetFor(
  healer: Fighter,
  allies: Fighter[]
): Fighter | null {
  if (!healer.heal || healer.pp < healer.heal.ppCost) return null;
  const downed = allies.find((ally) => ally.alive && ally.down);
  if (downed) return downed;
  const candidates = allies
    .filter((ally) => ally.alive && !ally.down && ally.hp < ally.hpMax)
    .sort(
      (a, b) =>
        a.hp / a.hpMax - b.hp / b.hpMax || a.key.localeCompare(b.key)
    );
  const worst = candidates[0];
  if (!worst) return null;
  return worst.hp / worst.hpMax <= 0.6 ? worst : null;
}

function performHeal(
  healer: Fighter,
  target: Fighter,
  rng: () => number,
  acc: SideAccumulator
): void {
  if (!healer.heal || healer.pp < healer.heal.ppCost) return;
  healer.pp -= healer.heal.ppCost;
  acc.powerUses += 1;
  acc.ppSpent += healer.heal.ppCost;
  let amount = healer.heal.bonus;
  for (let i = 0; i < healer.heal.diceCount; i += 1) {
    amount += rollDie(rng, healer.heal.diceSides);
  }
  const healed = Math.min(target.hpMax, target.hp + amount) - target.hp;
  target.hp += healed;
  if (target.down && target.hp > 0) {
    // Cura em caído estabiliza e cancela o teste de morte.
    target.down = false;
    target.deathSuccesses = 0;
    target.deathFailures = 0;
  }
  acc.healing += healed;
}

function performAttack(
  attacker: Fighter,
  target: Fighter,
  rng: () => number,
  acc: SideAccumulator,
  targetAcc: SideAccumulator = acc
): void {
  acc.attacks += 1;
  let attack = attacker.attack;
  if (attack.ppCost > 0) {
    if (attacker.pp >= attack.ppCost) {
      attacker.pp -= attack.ppCost;
      acc.powerUses += 1;
      acc.ppSpent += attack.ppCost;
    } else {
      // Sem PP: ataque básico improvisado (2Mm - 1 + Corpo, físico).
      attack = {
        name: 'Ataque básico',
        attr: 'corpo',
        diceCount: 1,
        diceSides: 3,
        damageFlat: attacker.attrs.corpo,
        vs: 'fisico',
        type: 'fisico',
        ppCost: 0,
      };
    }
  }
  let dice = [rollDie(rng, 6), rollDie(rng, 6), rollDie(rng, 6)];
  if (attacker.prone) {
    // Caído: desvantagem para atacar; levanta-se com metade do movimento.
    dice = [...dice, rollDie(rng, 6)].sort((a, b) => a - b).slice(0, 3);
    attacker.prone = false;
  }
  const tag = classifyAttackRoll(dice, attacker.criticoAprimorado ?? 0);

  if (tag === 'critFail') {
    acc.failCrits += 1;
    return;
  }
  if (tag === 'triple1') {
    acc.failCrits += 1;
    return;
  }
  if (tag === 'crit') acc.crits += 1;
  if (tag === 'triple6') acc.chaotic += 1;
  if (tag === 'feat') acc.proezas += 1;

  const total = dice[0] + dice[1] + dice[2] + attacker.attrs[attack.attr];
  const defense = attack.vs === 'fisico' ? target.defPhysical : target.defMagic;
  const autoHit = tag === 'crit' || tag === 'triple6' || tag === 'feat';
  if (!autoHit && total < defense) return;

  acc.hits += 1;

  if (tag === 'triple6') {
    const maxDice = attack.diceCount * attack.diceSides + 6;
    const raw = maxDice * 2 + attack.damageFlat;
    applyDamage(target, raw, true, targetAcc);
    acc.damage += raw;
    return;
  }

  let diceDamage = 0;
  for (let i = 0; i < attack.diceCount; i += 1) {
    diceDamage += rollDie(rng, attack.diceSides);
  }
  if (tag === 'crit') {
    diceDamage += rollDie(rng, 6);
    // Crítico Aprimorado NP2: +1 de dano; NP3: +2 (substitui o +1).
    if ((attacker.criticoAprimorado ?? 0) === 2) diceDamage += 1;
    if ((attacker.criticoAprimorado ?? 0) === 3) diceDamage += 2;
  }
  const raw = diceDamage + attack.damageFlat;
  const result = calculateDamage(
    raw,
    attack.type,
    target.resPhysical,
    target.resMagic
  );
  if (raw - result.reduction < 1) acc.min1Hits += 1;
  applyDamage(target, result.final, tag === 'crit', targetAcc);
  acc.damage += result.final;

  // Crítico Aprimorado NP3: derrubada por teste oposto de Corpo.
  if (
    tag === 'crit' &&
    (attacker.criticoAprimorado ?? 0) === 3 &&
    target.alive
  ) {
    const alvo = roll3d6(rng) + target.attrs.corpo;
    const guerreiro = roll3d6(rng) + attacker.attrs.corpo;
    if (alvo < guerreiro && !target.down) target.prone = true;
  }
}

function simulateBattle(
  teamA: ActorTemplate[],
  teamB: ActorTemplate[],
  seedKey: string,
  carryA?: CarryState[]
): BattleResult {
  const rng = mulberry32(hashString(seedKey));
  const fighters = cloneFighters(teamA, teamB);
  if (carryA) {
    fighters
      .filter((fighter) => fighter.side === 'A')
      .forEach((fighter, index) => {
        const carry = carryA[index];
        if (!carry) return;
        fighter.hp = Math.min(fighter.hpMax, Math.max(0, carry.hp));
        fighter.pp = Math.min(fighter.ppMax, Math.max(0, carry.pp));
        fighter.alive = carry.alive;
        fighter.down = carry.alive && fighter.hp === 0;
      });
  }
  const order = fighters
    .map((fighter) => ({
      fighter,
      init: roll3d6(rng) + fighter.attrs.mente,
      tie: rng(),
    }))
    .sort((a, b) => b.init - a.init || b.tie - a.tie)
    .map((entry) => entry.fighter);

  const acc = { A: emptyAccumulator(), B: emptyAccumulator() };
  let winner: 'A' | 'B' | 'draw' | null = null;
  let rounds = 0;

  for (let round = 1; round <= MAX_ROUNDS && !winner; round += 1) {
    rounds = round;
    for (const fighter of order) {
      if (!fighter.alive) continue;
      if (fighter.down) {
        // Teste de morte: Corpo, meta 12, com desvantagem (4d6, 3 menores).
        const dice = [rollDie(rng, 6), rollDie(rng, 6), rollDie(rng, 6), rollDie(rng, 6)]
          .sort((a, b) => a - b)
          .slice(0, 3);
        const critSuccess = dice.filter((die) => die === 6).length >= 2;
        const total = dice[0] + dice[1] + dice[2] + fighter.attrs.corpo;
        if (critSuccess || total >= 12) {
          fighter.deathSuccesses += 1;
          if (fighter.deathSuccesses >= 3) {
            fighter.down = false;
            fighter.hp = critSuccess ? 3 : 1;
            fighter.deathSuccesses = 0;
            fighter.deathFailures = 0;
            fighter.skipTurn = true;
          }
        } else {
          fighter.deathFailures += 1;
          if (fighter.deathFailures >= 3) {
            fighter.alive = false;
            fighter.down = false;
            acc[fighter.side].deaths += 1;
          }
        }
      } else if (fighter.skipTurn) {
        fighter.skipTurn = false;
      } else {
        const enemies = activeOn(fighters, fighter.side === 'A' ? 'B' : 'A');
        const allies = aliveOn(fighters, fighter.side);
        const downedAlly = downedOn(fighters, fighter.side).find(
          (ally) => ally.deathFailures >= 2
        );
        const wounded = healTargetFor(fighter, allies);
        if (wounded) {
          performHeal(fighter, wounded, rng, acc[fighter.side]);
        } else if (downedAlly) {
          // Ajudar: Ação Principal, volta com 1 PV e não age na rodada.
          downedAlly.down = false;
          downedAlly.hp = 1;
          downedAlly.deathSuccesses = 0;
          downedAlly.deathFailures = 0;
          downedAlly.skipTurn = true;
          acc[fighter.side].helps += 1;
        } else if (enemies.length > 0) {
          const target =
            fighter.source === 'monstro'
              ? enemies[Math.floor(rng() * enemies.length)]
              : targetFor(enemies);
          performAttack(
            fighter,
            target,
            rng,
            acc[fighter.side],
            acc[target.side]
          );
        }
      }
      const aAlive = aliveOn(fighters, 'A').length;
      const bAlive = aliveOn(fighters, 'B').length;
      if (aAlive === 0 && bAlive === 0) {
        winner = 'draw';
        break;
      }
      if (aAlive === 0) {
        winner = 'B';
        break;
      }
      if (bAlive === 0) {
        winner = 'A';
        break;
      }
      const aActive = activeOn(fighters, 'A').length;
      const bActive = activeOn(fighters, 'B').length;
      if (aActive === 0 && bActive > 0) {
        winner = 'B';
        break;
      }
      if (bActive === 0 && aActive > 0) {
        winner = 'A';
        break;
      }
    }
  }

  const sideA = fighters.filter((fighter) => fighter.side === 'A');
  const sideB = fighters.filter((fighter) => fighter.side === 'B');
  return {
    winner: winner ?? 'draw',
    rounds,
    accA: acc.A,
    accB: acc.B,
    finalA: sideA.map((fighter) => ({
      hp: fighter.hp,
      pp: fighter.pp,
      alive: fighter.alive,
    })),
    ppRemainingA: sideA.reduce((sum, fighter) => sum + fighter.pp, 0),
    ppRemainingB: sideB.reduce((sum, fighter) => sum + fighter.pp, 0),
  };
}

interface SimulationSummary {
  trials: number;
  winRateA: number;
  winRateB: number;
  drawRate: number;
  avgRounds: number;
  avgRoundsDecided: number;
  hitRateA: number;
  hitRateB: number;
  dprA: number;
  dprB: number;
  critRateA: number;
  critRateB: number;
  min1Rate: number;
  critFailRate: number;
  totalDamageA: number;
  totalDamageB: number;
  helpsPerBattleA: number;
  helpsPerBattleB: number;
  downsPerBattleA: number;
  downsPerBattleB: number;
  powerUsesPerBattleA: number;
  powerUsesPerBattleB: number;
  ppRemainingAvgA: number;
  ppRemainingAvgB: number;
}

function simulateMatchup(
  teamA: ActorTemplate[],
  teamB: ActorTemplate[],
  trials: number,
  seedKey: string
): SimulationSummary {
  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  let roundsSum = 0;
  let decidedRoundsSum = 0;
  let decidedCount = 0;
  const a = emptyAccumulator();
  const b = emptyAccumulator();
  let ppRemainingA = 0;
  let ppRemainingB = 0;

  for (let i = 0; i < trials; i += 1) {
    const result = simulateBattle(teamA, teamB, `${seedKey}#${i}`);
    if (result.winner === 'A') winsA += 1;
    else if (result.winner === 'B') winsB += 1;
    else draws += 1;
    roundsSum += result.rounds;
    if (result.winner !== 'draw') {
      decidedRoundsSum += result.rounds;
      decidedCount += 1;
    }
    addAccumulator(a, result.accA);
    addAccumulator(b, result.accB);
    ppRemainingA += result.ppRemainingA;
    ppRemainingB += result.ppRemainingB;
  }

  const totalHits = a.hits + b.hits;
  return {
    trials,
    winRateA: roundTo(winsA / trials),
    winRateB: roundTo(winsB / trials),
    drawRate: roundTo(draws / trials),
    avgRounds: roundTo(roundsSum / trials, 2),
    avgRoundsDecided: decidedCount
      ? roundTo(decidedRoundsSum / decidedCount, 2)
      : 0,
    hitRateA: a.attacks ? roundTo(a.hits / a.attacks) : 0,
    hitRateB: b.attacks ? roundTo(b.hits / b.attacks) : 0,
    dprA: roundsSum ? roundTo(a.damage / roundsSum, 2) : 0,
    dprB: roundsSum ? roundTo(b.damage / roundsSum, 2) : 0,
    critRateA: a.attacks ? roundTo(a.crits / a.attacks) : 0,
    critRateB: b.attacks ? roundTo(b.crits / b.attacks) : 0,
    min1Rate: totalHits ? roundTo((a.min1Hits + b.min1Hits) / totalHits) : 0,
    critFailRate: a.attacks + b.attacks
      ? roundTo((a.failCrits + b.failCrits) / (a.attacks + b.attacks))
      : 0,
    totalDamageA: roundTo(a.damage, 1),
    totalDamageB: roundTo(b.damage, 1),
    powerUsesPerBattleA: roundTo(a.powerUses / trials, 2),
    powerUsesPerBattleB: roundTo(b.powerUses / trials, 2),
    ppRemainingAvgA: roundTo(ppRemainingA / trials, 1),
    ppRemainingAvgB: roundTo(ppRemainingB / trials, 1),
    helpsPerBattleA: roundTo(a.helps / trials, 2),
    helpsPerBattleB: roundTo(b.helps / trials, 2),
    downsPerBattleA: roundTo(a.downs / trials, 2),
    downsPerBattleB: roundTo(b.downs / trials, 2),
  };
}

// --- Regras e bordas ---

function sum3d6AtLeast(needed: number): number {
  if (needed <= 3) return 216;
  if (needed > 18) return 0;
  let ways = 0;
  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      for (let c = 1; c <= 6; c += 1) {
        if (a + b + c >= needed) ways += 1;
      }
    }
  }
  return ways;
}

function ordinaryAttackWays(attribute: number, defense: number): number {
  let ways = 0;
  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      for (let c = 1; c <= 6; c += 1) {
        const dice = [a, b, c];
        const ones = dice.filter((die) => die === 1).length;
        if (ones >= 2) continue;
        const sixes = dice.filter((die) => die === 6).length;
        const same = a === b && b === c;
        const feat = same && a >= 2 && a <= 5;
        if (sixes >= 2 || feat || a + b + c + attribute >= defense) ways += 1;
      }
    }
  }
  return ways;
}

function attackHitReport(attribute: number, defense: number) {
  const normalNeeded = defense - attribute;
  const normalWays = sum3d6AtLeast(normalNeeded);
  const withSpecial = ordinaryAttackWays(attribute, defense);
  return {
    atributo: attribute,
    defesa: defense,
    chance_somente_total: roundTo(normalWays / 216),
    chance_com_critico_e_proeza: roundTo(withSpecial / 216),
    ganho_automatico_pontos_percentuais: roundTo(
      ((withSpecial - normalWays) / 216) * 100,
      2
    ),
  };
}

function esquivaChance(
  mente: number,
  defesaAtual: number,
  totalAtaque: number
): number {
  if (totalAtaque <= defesaAtual) return 0;
  const needed = totalAtaque - mente + 1; // 3d6 + mente > totalAtaque
  const ways = sum3d6AtLeast(needed);
  return roundTo(ways / 216);
}

function buildRulesReport() {
  const dano = (incoming: number, type: DamageType, rf: number, rm: number) =>
    calculateDamage(incoming, type, rf, rm);

  const semTeto = calculatePhysicalDefense('corpo', 12, 5, 10);
  const semTetoMente = calculatePhysicalDefense('mente', 5, 12, 10, 'corpo');
  const semTetoMenteLivre = calculatePhysicalDefense('mente', 5, 12, 10);
  const comTetoAntigo = 10 + 12 + 5;

  return {
    dano_minimo_1: {
      fisico_30_res10: dano(30, 'fisico', 10, 0),
      fisico_9_res100: dano(9, 'fisico', 100, 0),
      elemental_10_rm20: dano(10, 'elemental', 0, 20),
      psiquico_10_rm30: dano(10, 'psiquico', 0, 30),
      radiante_10_rm8: dano(10, 'radiante', 0, 8),
      zero: dano(0, 'fisico', 100, 100),
    },
    defesa_sem_teto: {
      corpo_12_externo_10: semTeto,
      defesa_com_teto_antigo: comTetoAntigo,
      exemplo_armadura_escudo: 'Capa de Dysenai (+5) + Proteção de Dysenai (+5)',
      mente_com_armadura_corpo: {
        com_armadura_corpo: semTetoMente,
        sem_armadura_corpo: semTetoMenteLivre,
      },
    },
    criticos_e_automaticos: {
      prob_critico_dois_6_ou_triplo6: roundTo(
        [...Array(216).keys()]
          .map((index) => [
            Math.floor(index / 36) + 1,
            Math.floor(index / 6) % 6 + 1,
            (index % 6) + 1,
          ])
          .filter(
            (dice) =>
              dice.filter((die) => die === 6).length >= 2
          ).length / 216
      ),
      defesa_extrema_attr18_def32: attackHitReport(18, 32),
      defesa_extrema_attr20_def34: attackHitReport(20, 34),
    },
    esquiva: {
      exemplo_mente10_def20_ataque22: {
        chance_virar_erro: esquivaChance(10, 20, 22),
      },
      exemplo_mente10_def20_ataque25: {
        chance_virar_erro: esquivaChance(10, 20, 25),
      },
      observacao:
        'Uma vez por rodada; consome a Reação; só vale para ataque físico visível; esquiva não entra na simulação de rodadas.',
    },
    catalogo: {
      armaduras: OFFICIAL_ITEMS.filter((item) => item.category === 'armadura').length,
      escudos: OFFICIAL_ITEMS.filter((item) => item.category === 'escudo').length,
      maior_defesa_armadura: Math.max(
        ...OFFICIAL_ITEMS.filter((item) => item.category === 'armadura').map(
          (item) => item.defBonus ?? 0
        )
      ),
      maior_defesa_escudo: Math.max(
        ...OFFICIAL_ITEMS.filter((item) => item.category === 'escudo').map(
          (item) => item.defBonus ?? 0
        )
      ),
      tom_guardiao_so_magia: (() => {
        const tomo = OFFICIAL_ITEMS.find((item) => item.name === 'Tomo Guardião')!;
        return {
          defBonus_fisico: tomo.defBonus ?? 0,
          efeito: tomo.effect,
        };
      })(),
    },
    ataques_inimigos: {
      n5: MONSTER_TIERS.find((tier) => tier.id === 'n5')!.atk,
      elite: MONSTER_TIERS.find((tier) => tier.id === 'elite')!.atk,
      supremo: MONSTER_TIERS.find((tier) => tier.id === 'supremo')!.atk,
      lendario: MONSTER_TIERS.find((tier) => tier.id === 'lendario')!.atk,
    },
  };
}

// --- Baliza do caminho do meio ---

interface BalanceBand {
  winMin: number;
  winMax: number;
  roundMin: number;
  roundMax: number;
}

const MIDDLE_PATH_BANDS: Record<string, BalanceBand> = {
  pveSolo: { winMin: 0.35, winMax: 0.75, roundMin: 3, roundMax: 12 },
  pveGrupo: { winMin: 0.55, winMax: 0.85, roundMin: 3, roundMax: 12 },
  pvpDuelo: { winMin: 0.35, winMax: 0.65, roundMin: 3, roundMax: 12 },
  pvpEquipe: { winMin: 0.35, winMax: 0.65, roundMin: 3, roundMax: 12 },
};

type BalanceStatus = 'equilibrado' | 'atencao' | 'fora_da_faixa';

function classifyBalance(
  winRate: number,
  avgRounds: number,
  band: BalanceBand
): BalanceStatus {
  if (
    winRate < 0.15 ||
    winRate > 0.85 ||
    avgRounds < 2 ||
    avgRounds > 18
  ) {
    return 'fora_da_faixa';
  }
  if (
    winRate >= band.winMin &&
    winRate <= band.winMax &&
    avgRounds >= band.roundMin &&
    avgRounds <= band.roundMax
  ) {
    return 'equilibrado';
  }
  return 'atencao';
}

/**
 * Dia de aventura: 3 combates do grupo contra 2 monstros do nível, com
 * descanso curto (2Mm + 1 PV e 2Mm + 1 PP, teto no máximo) entre eles. PV, PP e
 * mortes carregam; caído que sobreviveu estabiliza e descansa.
 */
function simulateDay(level: Level, trials: number) {
  const partyIds = ['tanque', 'especialista', 'conjurador', 'suporte'];
  const party = partyIds.map((id) => profileOf(level, id));
  const monsters = [monsterFor(level, 'fisico'), monsterFor(level, 'magico')];
  let daysWon = 0;
  let combatsWon = 0;
  let powerUses = 0;
  let ppEnd = 0;
  let hpEnd = 0;
  for (let i = 0; i < trials; i += 1) {
    const rng = mulberry32(hashString(`v400-bateria:dia:${level}#${i}:descanso`));
    let carry: CarryState[] | undefined;
    let wonAll = true;
    for (let combat = 0; combat < 3; combat += 1) {
      const result = simulateBattle(
        party,
        monsters,
        `v400-bateria:dia:${level}#${i}:combate${combat}`,
        carry
      );
      powerUses += result.accA.powerUses;
      if (result.winner === 'A') combatsWon += 1;
      else wonAll = false;
      carry = result.finalA;
      if (combat < 2) {
        carry = carry.map((state, index) =>
          state.alive
            ? {
                alive: true,
                hp: Math.min(
                  party[index].hpMax,
                  state.hp + rollDie(rng, 3) + rollDie(rng, 3)
                ),
                pp: Math.min(
                  party[index].ppMax,
                  state.pp + rollDie(rng, 3) + rollDie(rng, 3)
                ),
              }
            : state
        );
      }
    }
    if (wonAll) daysWon += 1;
    ppEnd += (carry ?? []).reduce((sum, state) => sum + state.pp, 0);
    hpEnd += (carry ?? []).reduce((sum, state) => sum + state.hp, 0);
  }
  return {
    nivel: level,
    grupo: party.map((entry) => entry.shortName),
    encontro: monsters.map((entry) => entry.name),
    trials,
    winRateDia: roundTo(daysWon / trials),
    combatesVencidosMedia: roundTo(combatsWon / trials, 2),
    usosPoderPorDia: roundTo(powerUses / trials, 1),
    ppRestanteFimDia: roundTo(ppEnd / trials, 1),
    pvRestanteFimDia: roundTo(hpEnd / trials, 1),
    ppMaxGrupo: party.reduce((sum, entry) => sum + entry.ppMax, 0),
  };
}

function buildBatteryReport() {
  const TRIALS = 1000;
  const levels: Level[] = [1, 5, 10];

  const pveSolo = levels.flatMap((level) =>
    PROFILES_BY_LEVEL[level].flatMap((profile) =>
      (['fisico', 'magico'] as const).map((kind) => {
        const monster = monsterFor(level, kind);
        const sim = simulateMatchup(
          [profile],
          [monster],
          TRIALS,
          `v400-bateria:pve-solo:${level}:${profile.shortName}:${kind}`
        );
        return {
          nivel: level,
          perfil: profile.shortName,
          perfil_stats: {
            pv: profile.hpMax,
            def_fisica: profile.defPhysical,
            def_magica: profile.defMagic,
            res_fisica: profile.resPhysical,
            res_magica: profile.resMagic,
            ataque: profile.attack,
          },
          monstro: monster.name,
          monstro_tipo: kind,
          monstro_pv: monster.hpMax,
          ...sim,
          status_meio: classifyBalance(
            sim.winRateA,
            sim.avgRounds,
            MIDDLE_PATH_BANDS.pveSolo
          ),
        };
      })
    )
  );

  const pveGrupo = levels.map((level) => {
    const partyIds = ['tanque', 'especialista', 'conjurador', 'suporte'];
    const party = partyIds.map((id) => profileOf(level, id));
    const monsters = [
      monsterFor(level, 'fisico'),
      monsterFor(level, 'magico'),
    ];
    const sim = simulateMatchup(
      party,
      monsters,
      TRIALS,
      `v400-bateria:pve-grupo:${level}`
    );
    return {
      nivel: level,
      grupo: party.map((entry) => entry.shortName),
      encontro: monsters.map((entry) => entry.name),
      ...sim,
      status_meio: classifyBalance(
        sim.winRateA,
        sim.avgRounds,
        MIDDLE_PATH_BANDS.pveGrupo
      ),
    };
  });

  const pveGrupoChefe = levels.map((level) => {
    const partyIds = ['tanque', 'especialista', 'conjurador', 'suporte'];
    const party = partyIds.map((id) => profileOf(level, id));
    const monster = monsterFor(level, 'fisico');
    const sim = simulateMatchup(
      party,
      [monster],
      TRIALS,
      `v400-bateria:pve-grupo-chefe:${level}`
    );
    return {
      nivel: level,
      grupo: party.map((entry) => entry.shortName),
      encontro: [monster.name],
      ...sim,
      status_meio: classifyBalance(
        sim.winRateA,
        sim.avgRounds,
        MIDDLE_PATH_BANDS.pveGrupo
      ),
    };
  });

  const pvpDuelos = levels.flatMap((level) => {
    const profiles = PROFILES_BY_LEVEL[level];
    const rows = [];
    for (let i = 0; i < profiles.length; i += 1) {
      for (let j = i; j < profiles.length; j += 1) {
        const left = profiles[i];
        const right = profiles[j];
        const sim = simulateMatchup(
          [left],
          [right],
          TRIALS,
          `v400-bateria:pvp-duelo:${level}:${left.shortName}:${right.shortName}`
        );
        rows.push({
          nivel: level,
          lado_a: left.shortName,
          lado_b: right.shortName,
          espelho: i === j,
          ...sim,
          status_meio: classifyBalance(
            sim.winRateA,
            sim.avgRounds,
            MIDDLE_PATH_BANDS.pvpDuelo
          ),
        });
      }
    }
    return rows;
  });

  const teamDefinitions = [
    { id: 'controle', a: ['tanque', 'conjurador'], b: ['bruto', 'especialista'] },
    { id: 'misto', a: ['tanque', 'suporte'], b: ['bruto', 'conjurador'] },
    { id: 'pressao', a: ['especialista', 'conjurador'], b: ['tanque', 'suporte'] },
    { id: 'espelho', a: ['tanque', 'conjurador'], b: ['tanque', 'conjurador'] },
  ] as const;

  const pvpEquipes = levels.flatMap((level) =>
    teamDefinitions.map((definition) => {
      const teamA = definition.a.map((id) => profileOf(level, id));
      const teamB = definition.b.map((id) => profileOf(level, id));
      const sim = simulateMatchup(
        teamA,
        teamB,
        TRIALS,
        `v400-bateria:pvp-equipe:${level}:${definition.id}`
      );
      return {
        nivel: level,
        composicao: definition.id,
        lado_a: teamA.map((entry) => entry.shortName),
        lado_b: teamB.map((entry) => entry.shortName),
        espelho: definition.id === 'espelho',
        ...sim,
        status_meio: classifyBalance(
          sim.winRateA,
          sim.avgRounds,
          MIDDLE_PATH_BANDS.pvpEquipe
        ),
      };
    })
  );

  const allScenarios = [
    ...pveSolo.map((row) => ({ grupo: 'pve_solo', ...row })),
    ...pveGrupo.map((row) => ({ grupo: 'pve_grupo', ...row })),
    ...pveGrupoChefe.map((row) => ({ grupo: 'pve_grupo_chefe', ...row })),
    ...pvpDuelos.map((row) => ({ grupo: 'pvp_duelo', ...row })),
    ...pvpEquipes.map((row) => ({ grupo: 'pvp_equipe', ...row })),
  ];

  const countStatus = (rows: Array<{ status_meio: BalanceStatus }>) => ({
    equilibrado: rows.filter((row) => row.status_meio === 'equilibrado').length,
    atencao: rows.filter((row) => row.status_meio === 'atencao').length,
    fora_da_faixa: rows.filter((row) => row.status_meio === 'fora_da_faixa').length,
  });

  return {
    meta: {
      versao: '4.0.0',
      harness: 'v400-bateria-completa',
      trials_por_cenario: TRIALS,
      modelo:
        'Perfis-arquétipo simplificados (sem condições/controle, com 2 curas no Suporte, Guerreiro com Crítico Aprimorado (NP pelo rank do perfil), 0 PV/Ajudar/teste de morte, orçamento de PP e cenário de dia, sem Esquiva na simulação); ataques básicos; crítico/falha crítica/proeza; dano mínimo 1; PvE com monstros do bestiário atual.',
      baliza_caminho_do_meio: MIDDLE_PATH_BANDS,
      status_significado: {
        equilibrado: 'Dentro da faixa central do caminho do meio',
        atencao: 'Fora da faixa central, mas ainda longe dos extremos',
        fora_da_faixa: 'Abaixo de 15%/acima de 85% de vitória ou menos de 2/mais de 18 rodadas',
      },
    },
    regras_e_bordas: buildRulesReport(),
    perfis: levels.flatMap((level) =>
      PROFILES_BY_LEVEL[level].map((profile) => ({
        nivel: level,
        perfil: profile.shortName,
        equipamento: profile.gear,
        pv: profile.hpMax,
        pp: profile.ppMax,
        def_fisica: profile.defPhysical,
        def_magica: profile.defMagic,
        res_fisica: profile.resPhysical,
        res_magica: profile.resMagic,
        ataque: profile.attack,
        cura: profile.heal,
      }))
    ),
    pve: {
      solo: pveSolo,
      grupo: pveGrupo,
      grupo_chefe: pveGrupoChefe,
      dia_grupo: levels.map((level) => simulateDay(level, 500)),
    },
    pvp: { duelos: pvpDuelos, equipes: pvpEquipes },
    resumo: {
      total_cenarios: allScenarios.length,
      pve_solo: countStatus(pveSolo),
      pve_grupo: countStatus(pveGrupo),
      pve_grupo_chefe: countStatus(pveGrupoChefe),
      pvp_duelos: countStatus(pvpDuelos),
      pvp_equipes: countStatus(pvpEquipes),
      total: countStatus(allScenarios),
      draws: allScenarios.reduce((sum, row) => sum + row.drawRate, 0),
      tempo_total_rodadas_medio: roundTo(
        allScenarios.reduce((sum, row) => sum + row.avgRounds, 0) /
          allScenarios.length,
        2
      ),
      min1_rate_medio: roundTo(
        allScenarios.reduce((sum, row) => sum + row.min1Rate, 0) /
          allScenarios.length
      ),
    },
  };
}

const report = buildBatteryReport();

describe('Bateria completa v4.0 — PvE, PvP, regras e bordas', () => {
  it('confere as regras de dano mínimo 1, defesa sem teto e críticos', () => {
    const r = report.regras_e_bordas;
    expect(r.dano_minimo_1.fisico_30_res10.final).toBe(20);
    expect(r.dano_minimo_1.fisico_30_res10.minimum).toBe(1);
    expect(r.dano_minimo_1.fisico_9_res100.final).toBe(1);
    expect(r.dano_minimo_1.elemental_10_rm20.final).toBe(1);
    expect(r.dano_minimo_1.psiquico_10_rm30.final).toBe(1);
    expect(r.dano_minimo_1.radiante_10_rm8.final).toBe(6);
    expect(r.dano_minimo_1.zero.final).toBe(0);

    expect(r.defesa_sem_teto.corpo_12_externo_10.external).toBe(10);
    expect(r.defesa_sem_teto.corpo_12_externo_10.total).toBe(32);
    expect(r.defesa_sem_teto.defesa_com_teto_antigo).toBe(27);
    expect(r.defesa_sem_teto.mente_com_armadura_corpo.com_armadura_corpo.attribute).toBe(
      'corpo'
    );
    expect(r.defesa_sem_teto.mente_com_armadura_corpo.com_armadura_corpo.total).toBe(
      25
    );
    expect(r.defesa_sem_teto.mente_com_armadura_corpo.sem_armadura_corpo.attribute).toBe(
      'mente'
    );
    expect(r.defesa_sem_teto.mente_com_armadura_corpo.sem_armadura_corpo.total).toBe(
      32
    );

    expect(r.criticos_e_automaticos.prob_critico_dois_6_ou_triplo6).toBeCloseTo(
      16 / 216,
      4
    );
    expect(
      r.criticos_e_automaticos.defesa_extrema_attr18_def32
        .chance_com_critico_e_proeza
    ).toBeGreaterThan(
      r.criticos_e_automaticos.defesa_extrema_attr18_def32.chance_somente_total
    );
    expect(
      r.criticos_e_automaticos.defesa_extrema_attr20_def34
        .chance_com_critico_e_proeza
    ).toBeGreaterThan(0);

    expect(r.esquiva.exemplo_mente10_def20_ataque22.chance_virar_erro).toBeGreaterThan(0);
    expect(r.esquiva.exemplo_mente10_def20_ataque22.chance_virar_erro).toBeLessThanOrEqual(1);

    expect(r.catalogo.armaduras).toBe(26);
    expect(r.catalogo.escudos).toBe(15);
    expect(r.catalogo.maior_defesa_armadura).toBe(5);
    expect(r.catalogo.maior_defesa_escudo).toBe(5);
    expect(r.catalogo.tom_guardiao_so_magia.defBonus_fisico).toBe(0);
    expect(r.catalogo.tom_guardiao_so_magia.efeito).toContain('+3 Defesa Mágica');

    expect(r.ataques_inimigos.n5).toBe('2d6 + 7 (ou especial)');
    expect(r.ataques_inimigos.elite).toBe('3d6 + 7');
    expect(r.ataques_inimigos.supremo).toBe('3d6 + 6 a 4d6 + 6');
    expect(r.ataques_inimigos.lendario).toBe('4d6 + 10 (ou especial)');
  });

  it('produz cenários de PvE e PvP válidos, sem timeouts', () => {
    expect(report.pve.solo).toHaveLength(30);
    expect(report.pve.grupo).toHaveLength(3);
    expect(report.pve.grupo_chefe).toHaveLength(3);
    expect(report.pvp.duelos).toHaveLength(45);
    expect(report.pvp.equipes).toHaveLength(12);
    expect(report.resumo.total_cenarios).toBe(93);

    const all = [
      ...report.pve.solo,
      ...report.pve.grupo,
      ...report.pve.grupo_chefe,
      ...report.pvp.duelos,
      ...report.pvp.equipes,
    ];
    for (const row of all) {
      expect(row.winRateA, `${row.grupo ?? ''}`).toBeGreaterThanOrEqual(0);
      expect(row.winRateA).toBeLessThanOrEqual(1);
      expect(row.winRateB).toBeGreaterThanOrEqual(0);
      expect(row.winRateB).toBeLessThanOrEqual(1);
      expect(row.winRateA + row.winRateB + row.drawRate).toBeCloseTo(1, 3);
      expect(row.avgRounds).toBeGreaterThan(0);
      expect(row.avgRounds).toBeLessThanOrEqual(100);
      expect(row.drawRate).toBeLessThanOrEqual(0.02);
      expect(row.hitRateA).toBeGreaterThanOrEqual(0);
      expect(row.hitRateA).toBeLessThanOrEqual(1);
      expect(row.hitRateB).toBeGreaterThanOrEqual(0);
      expect(row.hitRateB).toBeLessThanOrEqual(1);
      expect(row.min1Rate).toBeGreaterThanOrEqual(0);
      expect(row.min1Rate).toBeLessThanOrEqual(1);
    }

    expect(report.resumo.min1_rate_medio).toBeLessThan(0.1);
    expect(report.resumo.draws).toBeLessThan(0.5);
  });

  it('mantém duelos espelho perto de 50% e PvE/ PvP coerentes', () => {
    const mirrorDuels = report.pvp.duelos.filter((row) => row.espelho);
    expect(mirrorDuels).toHaveLength(15);
    for (const row of mirrorDuels) {
      expect(Math.abs(row.winRateA - 0.5), `${row.nivel} ${row.lado_a}`).toBeLessThanOrEqual(
        0.06
      );
      expect(Math.abs(row.winRateA - row.winRateB), `${row.nivel} ${row.lado_a}`).toBeLessThanOrEqual(
        0.12
      );
    }

    const mirrorTeams = report.pvp.equipes.filter((row) => row.espelho);
    expect(mirrorTeams).toHaveLength(3);
    for (const row of mirrorTeams) {
      expect(Math.abs(row.winRateA - 0.5), `equipe ${row.nivel}`).toBeLessThanOrEqual(
        0.06
      );
    }

    expect(report.pve.dia_grupo).toHaveLength(3);
    for (const row of report.pve.dia_grupo) {
      expect(row.winRateDia).toBeGreaterThanOrEqual(0);
      expect(row.winRateDia).toBeLessThanOrEqual(1);
      expect(row.combatesVencidosMedia).toBeLessThanOrEqual(3);
      expect(row.usosPoderPorDia).toBeGreaterThan(0);
      expect(row.ppRestanteFimDia).toBeGreaterThanOrEqual(0);
    }
    expect(report.pvp.duelos.some((row) => row.nivel === 10)).toBe(true);
    expect(report.pve.grupo_chefe).toHaveLength(3);
  });

  it('mantém o relatório determinístico e grava o JSON quando solicitado', () => {
    const again = buildBatteryReport();
    expect(again.resumo).toEqual(report.resumo);
    expect(again.pvp.duelos[0]).toEqual(report.pvp.duelos[0]);

    if (process.env.WRITE_PLAYTEST_RESULTS === '1') {
      const outputPath =
        process.env.PLAYTEST_OUTPUT ??
        'qa/v4.0/resultados-bateria-completa-v400.json';
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
    }
  });
});
