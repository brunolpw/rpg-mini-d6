import {
  MONSTER_RANGES,
  MONSTER_TIERS,
  MONSTER_TYPES,
  getMonsterTier,
  getTierForLevel,
  suggestLoot,
  suggestMonster,
  validateMonster,
  type CustomMonster,
  type MonsterAttackAttr,
  type MonsterRange,
  type MonsterRole,
} from '../../../src/data/monsterData';
import { normalizeKey } from './manual';

export interface GenerateMonsterInput {
  nivel?: number;
  tier?: string;
  papel?: MonsterRole;
  tipo?: string;
  nome?: string;
  corpo?: number;
  mente?: number;
  espirito?: number;
  pv?: number;
  def?: number;
  mag?: number;
  res?: number;
  atk?: string;
  xp?: number;
  multiataque?: number;
  attackAttr?: MonsterAttackAttr;
  range?: MonsterRange;
  descricao?: string;
  especial?: string;
  loot?: string;
  notas?: string;
}

function findTier(query: string) {
  const key = normalizeKey(query);
  const found = MONSTER_TIERS.find(
    (tier) =>
      normalizeKey(tier.id) === key ||
      normalizeKey(tier.label) === key ||
      normalizeKey(tier.label).startsWith(key) ||
      normalizeKey(tier.id).includes(key)
  );
  if (found) return found;
  if (/^\d+$/.test(query.trim())) {
    const level = Number(query);
    if (level >= 1) return getTierForLevel(level);
  }
  const options = MONSTER_TIERS.map(
    (tier) => `${tier.id} (${tier.label})`
  ).join(', ');
  throw new Error(`Tier não encontrado: "${query}". Opções: ${options}.`);
}

export function formatCustomMonsterBlock(monster: CustomMonster): string {
  const lines = [
    `### ${monster.name} *(${monster.type}${monster.role === 'chefe' ? ' • Chefe' : ''})*`,
    monster.description || undefined,
    `- **PV:** ${monster.pv}`,
    `- **Atributos:** Corpo: ${monster.corpo} | Mente: ${monster.mente} | Espírito: ${monster.espirito} | Def: Fís: ${monster.def} / Mág: ${monster.mag} | Res: ${monster.res} | Atk: ${monster.atk}`,
    `- **XP:** ${monster.xp} por jogador`,
    monster.special ? `- **Especial:** ${monster.special}` : undefined,
    monster.loot ? `- **Loot:** ${monster.loot}` : undefined,
    monster.multiattack > 1
      ? `- **Multiataque:** ${monster.multiattack} ataques por turno`
      : undefined,
    monster.notes ? `- **Notas:** ${monster.notes}` : undefined,
  ];
  return lines.filter(Boolean).join('\n');
}

function checkMonsterWarnings(monster: CustomMonster): string[] {
  const warnings = validateMonster(monster);
  if (!MONSTER_TYPES.includes(monster.type)) {
    warnings.push(
      `Tipo "${monster.type}" não está na lista de tipos do manual (${MONSTER_TYPES.join(', ')}).`
    );
  }
  if (
    !MONSTER_RANGES.some((range) => range.id === monster.range)
  ) {
    warnings.push(`Alcance inválido: ${monster.range}.`);
  }
  if (monster.multiattack < 1 || !Number.isInteger(monster.multiattack)) {
    warnings.push('Multiataque deve ser um inteiro maior ou igual a 1.');
  }
  return warnings;
}

export function generateMonster(input: GenerateMonsterInput) {
  let tier = input.tier ? findTier(input.tier) : undefined;
  if (input.nivel !== undefined && input.nivel < 1) {
    throw new Error('Nível deve ser maior ou igual a 1.');
  }
  if (!tier) {
    tier = input.nivel !== undefined ? getTierForLevel(input.nivel) : getMonsterTier('n1');
  }

  const suggested = suggestMonster(tier.id);
  const level = input.nivel ?? suggested.level ?? tier.levelMin;
  const role = input.papel ?? 'comum';
  const type = input.tipo?.trim() || 'Monstruosidade';
  const name = input.nome?.trim() || `Criatura Nível ${level}`;

  const monster: CustomMonster = {
    id: `custom-${crypto.randomUUID()}`,
    name,
    type,
    tierId: tier.id,
    level,
    role,
    corpo: input.corpo ?? suggested.corpo ?? tier.attrMin,
    mente: input.mente ?? suggested.mente ?? tier.attrMin,
    espirito: input.espirito ?? suggested.espirito ?? tier.attrMin,
    pv: input.pv ?? suggested.pv ?? tier.pvMin,
    def: input.def ?? suggested.def ?? tier.defMin,
    mag: input.mag ?? suggested.mag ?? tier.defMin + 1,
    res: input.res ?? suggested.res ?? tier.resMin,
    atk: input.atk?.trim() || suggested.atk || tier.atk,
    xp: input.xp ?? suggested.xp ?? tier.xpMin,
    attackAttr: input.attackAttr ?? 'corpo',
    range: input.range ?? 'corpo',
    multiattack: Math.max(1, Math.floor(input.multiataque ?? 1)),
    description: input.descricao?.trim() ?? '',
    special: input.especial?.trim() ?? '',
    loot: input.loot?.trim() || suggestLoot(level, role),
    notes: input.notas?.trim() ?? '',
    createdAt: new Date().toISOString(),
    visibility: 'private',
  };

  const warnings = checkMonsterWarnings(monster);
  return {
    monstro: monster,
    validacao: {
      ok: warnings.length === 0,
      erros: [],
      avisos: warnings,
    },
    ficha_markdown: formatCustomMonsterBlock(monster),
    tier: {
      id: tier.id,
      label: tier.label,
      faixas: {
        nivel: [tier.levelMin, tier.levelMax],
        atributos: [tier.attrMin, tier.attrMax],
        pv: [tier.pvMin, tier.pvMax],
        defesa: [tier.defMin, tier.defMax],
        resistencia: [tier.resMin, tier.resMax],
        xp: tier.xpLabel,
        ataque_sugerido: tier.atk,
      },
    },
    fonte: {
      secao: 'Bestiário',
      ancora: 'bestiário',
      subsecao: 'Gerador de Monstros Express (Fórmula)',
    },
    observacao:
      'Ajustes fora das faixas são permitidos a critério do mestre; a validação apenas sinaliza. A criatura gerada é uma sugestão de base — a IA cliente pode preencher nome, descrição e especial.',
  };
}

export function validateMonsterInput(raw: Record<string, unknown>) {
  const errors: string[] = [];
  const asNumber = (value: unknown, fallback: number): number => {
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  const name =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim()
      : typeof raw.nome === 'string' && raw.nome.trim()
        ? raw.nome.trim()
        : '';
  if (!name) errors.push('Campo obrigatório ausente: name (nome).');
  const level = asNumber(raw.level ?? raw.nivel, 1);
  if (!Number.isInteger(level) || level < 1) {
    errors.push('Campo level (nível) deve ser um inteiro maior ou igual a 1.');
  }
  const tier = getTierForLevel(level);
  let tierId = tier.id;
  if (typeof raw.tierId === 'string' && raw.tierId.trim()) {
    try {
      tierId = findTier(raw.tierId).id;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  const requiredNumbers = [
    ['corpo', tier.attrMin],
    ['mente', tier.attrMin],
    ['espirito', tier.attrMin],
    ['pv', tier.pvMin],
    ['def', tier.defMin],
    ['res', tier.resMin],
    ['xp', tier.xpMin],
  ] as const;
  for (const [field, fallback] of requiredNumbers) {
    if (raw[field] === undefined) {
      errors.push(`Campo obrigatório ausente: ${field}.`);
    }
    if (asNumber(raw[field], fallback) < 0) {
      errors.push(`Campo ${field} não pode ser negativo.`);
    }
  }
  if (raw.type === undefined) {
    errors.push('Campo obrigatório ausente: type (tipo).');
  }
  if (raw.atk === undefined) {
    errors.push('Campo obrigatório ausente: atk (ataque).');
  }

  const type =
    typeof raw.type === 'string' && raw.type.trim()
      ? raw.type.trim()
      : MONSTER_TYPES[0];
  const role: MonsterRole = raw.role === 'chefe' ? 'chefe' : 'comum';
  const attackAttr: MonsterAttackAttr =
    raw.attackAttr === 'mente' || raw.attackAttr === 'espirito'
      ? raw.attackAttr
      : 'corpo';
  const range: MonsterRange =
    raw.range === 'curta' || raw.range === 'media' || raw.range === 'longa'
      ? raw.range
      : 'corpo';
  const def = asNumber(raw.def ?? raw.defesa, tier.defMin);
  const monster: CustomMonster = {
    id: typeof raw.id === 'string' ? raw.id : `custom-${crypto.randomUUID()}`,
    name: name || 'Sem nome',
    type,
    tierId,
    level: Number.isInteger(level) && level >= 1 ? level : 1,
    role,
    corpo: asNumber(raw.corpo, tier.attrMin),
    mente: asNumber(raw.mente, tier.attrMin),
    espirito: asNumber(raw.espirito, tier.attrMin),
    pv: asNumber(raw.pv, tier.pvMin),
    def,
    mag: asNumber(raw.mag, def + 1),
    res: asNumber(raw.res, tier.resMin),
    atk: typeof raw.atk === 'string' ? raw.atk : String(raw.atk ?? ''),
    xp: asNumber(raw.xp, tier.xpMin),
    attackAttr,
    range,
    multiattack: Math.max(1, Math.floor(asNumber(raw.multiattack, 1))),
    description: typeof raw.description === 'string' ? raw.description : '',
    special: typeof raw.special === 'string' ? raw.special : '',
    loot:
      typeof raw.loot === 'string'
        ? raw.loot
        : suggestLoot(level, role),
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt
        : new Date().toISOString(),
  };

  const warnings = checkMonsterWarnings(monster);
  return {
    monstro: monster,
    validacao: {
      ok: errors.length === 0 && warnings.length === 0,
      erros: errors,
      avisos: warnings,
    },
    ficha_markdown: formatCustomMonsterBlock(monster),
    fonte: {
      secao: 'Bestiário',
      ancora: 'bestiário',
      subsecao: 'Gerador de Monstros Express (Fórmula)',
    },
  };
}
