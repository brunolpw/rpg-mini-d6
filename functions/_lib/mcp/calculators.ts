import { calculateDamage, type DamageType } from '../../../src/shared/damage';
import {
  calculateNaturalResistance,
  calculateTotalMagicResistance,
  calculateTotalPhysicalResistance,
} from '../../../src/shared/rules';
import {
  performRoll,
  rollDie,
  type RollMode,
  type RollOutcome,
  type RollTagKind,
} from '../../../src/shared/dice';
import {
  calculateEncounter,
  getTierForLevel,
  type CustomMonster,
} from '../../../src/data/monsterData';
import { OFFICIAL_ITEMS, type GameItem } from '../../../src/data/itemsData';
import {
  RARITY_BANDS,
  isDistanceWeapon,
  rarityBandForPrice,
  type RarityBand,
} from './queries';

export type RollModo =
  | '3d6'
  | 'vantagem'
  | 'desvantagem'
  | '1d6'
  | 'mm';

const TAG_NOTES: Record<NonNullable<RollTagKind>, string> = {
  chaotic_crit:
    'Crítico Caótico [6,6,6]: acerto automático, maximiza e dobra todos os dados de dano (incluindo o +1d6 do crítico), ignora reduções de dano e gera impacto monumental na cena.',
  crit: 'Sucesso Crítico (dois 6s): acerto automático independentemente da Defesa e +1d6 de dano adicional (somado antes das reduções).',
  chaotic_fail:
    'Desastre Caótico [1,1,1]: falha catastrófica — arma quebra ou voa longe, corda arrebenta ou magia sofre refluxo causando 1d6 de dano no conjurador.',
  fail: 'Falha Crítica (dois 1s): a ação falha automaticamente, mesmo que o total supere a dificuldade, e gera uma complicação imediata.',
  feat: 'Proeza Menor (triplo 2–5): sucesso automático no teste mesmo sem alcançar a dificuldade. Escolha um benefício: recuperar 1 PP, mover 2 m sem provocar Golpe de Oportunidade ou ganhar +1 de Defesa até o próximo turno.',
};

interface ExpressionTerm {
  sign: 1 | -1;
  count?: number;
  sides?: number;
  mm?: boolean;
  constant?: number;
  label: string;
}

export function parseDiceExpression(expression: string): ExpressionTerm[] {
  const compact = expression.replace(/\s+/g, '').toLowerCase();
  if (!compact) throw new Error('Expressão de dados vazia.');
  const pattern = /([+-]?)(?:(\d*)mm|(\d*)d(\d+)|(\d+))/y;
  const terms: ExpressionTerm[] = [];
  let index = 0;
  let totalDice = 0;

  while (index < compact.length) {
    pattern.lastIndex = index;
    const match = pattern.exec(compact);
    if (!match) {
      throw new Error(
        `Expressão de dados inválida: "${expression}". Exemplos: 3d6, 2d6 + 3, 2Mm + 1.`
      );
    }
    const sign: 1 | -1 = match[1] === '-' ? -1 : 1;
    if (match[2] !== undefined) {
      const count = match[2] ? Number(match[2]) : 1;
      if (!Number.isInteger(count) || count < 1 || count > 50) {
        throw new Error('Quantidade de dados deve estar entre 1 e 50.');
      }
      totalDice += count;
      if (totalDice > 50) {
        throw new Error('A expressão pode rolar no máximo 50 dados.');
      }
      terms.push({ sign, count, mm: true, label: `${match[1] ?? ''}${count}Mm` });
    } else if (match[4]) {
      const count = match[3] ? Number(match[3]) : 1;
      const sides = Number(match[4]);
      if (!Number.isInteger(count) || count < 1 || count > 50) {
        throw new Error('Quantidade de dados deve estar entre 1 e 50.');
      }
      if (!Number.isInteger(sides) || sides < 2 || sides > 100) {
        throw new Error('Faces do dado devem estar entre 2 e 100.');
      }
      totalDice += count;
      if (totalDice > 50) {
        throw new Error('A expressão pode rolar no máximo 50 dados.');
      }
      terms.push({
        sign,
        count,
        sides,
        label: `${match[1] ?? ''}${count}d${sides}`,
      });
    } else if (match[5]) {
      terms.push({
        sign,
        constant: Number(match[5]),
        label: `${match[1] ?? ''}${match[5]}`,
      });
    }
    index = pattern.lastIndex;
  }

  if (terms.length === 0) {
    throw new Error(
      `Expressão de dados inválida: "${expression}". Exemplos: 3d6, 2d6 + 3, 2Mm + 1.`
    );
  }
  return terms;
}

export function rollExpression(expression: string, modifier = 0) {
  const terms = parseDiceExpression(expression);
  const groups = terms.map((term) => {
    if (term.mm && term.count) {
      const dados = Array.from({ length: term.count }, () => rollDie(6));
      const subtotal = dados.reduce((sum, face) => sum + (face >= 4 ? 2 : 1), 0);
      return {
        termo: term.label,
        dados,
        subtotal: term.sign * subtotal,
      };
    }
    if (term.sides && term.count) {
      const dados = Array.from({ length: term.count }, () => rollDie(term.sides));
      const subtotal = dados.reduce((sum, die) => sum + die, 0);
      return {
        termo: term.label,
        dados,
        subtotal: term.sign * subtotal,
      };
    }
    return {
      termo: term.label,
      dados: [] as number[],
      subtotal: term.sign * (term.constant ?? 0),
    };
  });
  const total =
    groups.reduce((sum, group) => sum + group.subtotal, 0) + modifier;
  const parts = groups.map((group, index) => {
    const negative = group.termo.startsWith('-');
    const label = group.termo.replace(/^[+-]/, '');
    const body =
      group.dados.length > 0 ? `${label} [${group.dados.join(', ')}]` : label;
    const prefix =
      index === 0 ? (negative ? '−' : '') : negative ? ' − ' : ' + ';
    return `${prefix}${body}`;
  });
  if (modifier !== 0) {
    parts.push(`${modifier > 0 ? ' + ' : ' − '}${Math.abs(modifier)}`);
  }

  return {
    expressao: expression,
    grupos: groups,
    modificador: modifier,
    total,
    detalhe: `${parts.join('')} = ${total}`,
  };
}

function modeToPerformRoll(
  modo: Exclude<RollModo, 'mm'>
): RollMode {
  switch (modo) {
    case 'vantagem':
      return 'adv';
    case 'desvantagem':
      return 'dis';
    default:
      return modo;
  }
}

function outcomeResult(
  outcome: RollOutcome,
  difficulty?: number
): { sucesso: boolean | null; margem: number | null; observacao?: string } {
  if (difficulty === undefined) {
    return { sucesso: null, margem: null };
  }
  if (outcome.kept.length !== 3) {
    const success = outcome.total >= difficulty;
    return {
      sucesso: success,
      margem: outcome.total - difficulty,
    };
  }
  if (
    outcome.tagKind === 'fail' ||
    outcome.tagKind === 'chaotic_fail'
  ) {
    return {
      sucesso: false,
      margem: outcome.total - difficulty,
      observacao:
        outcome.tagKind === 'chaotic_fail'
          ? 'Falha automática por Desastre Caótico, mesmo que o total alcance a dificuldade.'
          : 'Falha automática por Falha Crítica, mesmo que o total alcance a dificuldade.',
    };
  }
  if (
    outcome.tagKind === 'crit' ||
    outcome.tagKind === 'chaotic_crit' ||
    outcome.tagKind === 'feat'
  ) {
    return {
      sucesso: true,
      margem: outcome.total - difficulty,
      observacao: 'Sucesso automático pela regra especial da rolagem.',
    };
  }
  return {
    sucesso: outcome.total >= difficulty,
    margem: outcome.total - difficulty,
  };
}

export function roll(input: {
  modo?: RollModo;
  expressao?: string;
  modificador?: number;
  dificuldade?: number;
  rotulo?: string;
}) {
  const rotulo = input.rotulo;
  const modifier = input.modificador ?? 0;

  if (input.expressao) {
    const result = rollExpression(input.expressao, modifier);
    return {
      rotulo,
      modo: 'expressao',
      ...result,
    };
  }

  const modo = input.modo ?? '3d6';
  if (modo === 'mm') {
    const face = rollDie();
    const maior = face >= 4;
    return {
      rotulo,
      modo: 'mm',
      dado: face,
      resultado: maior ? 'maior' : 'menor',
      valor: maior ? 2 : 1,
      observacao:
        'Mm: 1–3 = menor (+1); 4–6 = maior (+2). Usado na criação de atributos e em decisões de jogo.',
    };
  }

  const outcome = performRoll(modeToPerformRoll(modo), modifier);
  const result = outcomeResult(outcome, input.dificuldade);
  return {
    rotulo,
    modo,
    dados: outcome.dice,
    dados_mantidos: outcome.kept,
    dado_descartado: outcome.dropped,
    modificador: outcome.modifier,
    total: outcome.total,
    dificuldade: input.dificuldade,
    ...result,
    tag: outcome.tag,
    tipo_tag: outcome.tagKind,
    efeito_tag: outcome.tagKind ? TAG_NOTES[outcome.tagKind] : undefined,
  };
}

export function calculateDamageTool(input: {
  dano: number;
  tipo: DamageType;
  resistencia_fisica?: number;
  resistencia_magica?: number;
  corpo?: number;
  espirito?: number;
}) {
  const physicalBase = input.resistencia_fisica ?? 0;
  const magicBase = input.resistencia_magica ?? 0;
  const naturalPhys =
    input.corpo === undefined ? 0 : calculateNaturalResistance(input.corpo);
  const naturalMagic =
    input.espirito === undefined ? 0 : calculateNaturalResistance(input.espirito);
  const armorRes =
    input.corpo === undefined
      ? physicalBase
      : calculateTotalPhysicalResistance(physicalBase, input.corpo);
  const magicRes =
    input.espirito === undefined
      ? magicBase
      : calculateTotalMagicResistance(magicBase, input.espirito);
  const result = calculateDamage(input.dano, input.tipo, armorRes, magicRes);
  const reductionSource =
    input.tipo === 'fisico'
      ? 'Resistência Física (armadura/escudo/itens/poderes + natural)'
      : input.tipo === 'psiquico' || input.tipo === 'radiante'
        ? 'metade da Resistência Mágica total (arredondada para baixo)'
        : 'Resistência Mágica total (itens/poderes + natural)';
  return {
    dano_original: input.dano,
    tipo: input.tipo,
    fonte_reducao: reductionSource,
    resistencia_fisica_base: physicalBase,
    resistencia_fisica_natural: naturalPhys,
    resistencia_fisica_total: armorRes,
    resistencia_magica_base: magicBase,
    resistencia_magica_natural: naturalMagic,
    resistencia_magica_total: magicRes,
    reducao: result.reduction,
    dano_final: result.final,
    minimo: result.minimum,
    formula: 'dano_final = max(1, dano_original - reducao)',
    observacao:
      input.dano <= 0
        ? 'Dano zero ou negativo não causa dano.'
        : result.reduction >= input.dano
          ? 'A redução cobre todo o dano, mas o mínimo de 1 é aplicado.'
          : undefined,
    fonte: {
      secao: 'Danos e condições',
      ancora: 'danos-e-condições',
    },
  };
}

export interface EncounterMonsterInput {
  nome?: string;
  nivel: number;
  xp?: number;
  quantidade?: number;
  multiataque?: number;
}

export function calculateEncounterTool(input: {
  tamanho_grupo: number;
  nivel_grupo: number;
  monstros: EncounterMonsterInput[];
}) {
  const normalized = input.monstros.map((entry, index) => {
    const tier = getTierForLevel(entry.nivel);
    const xp = entry.xp ?? tier.xpMin;
    const multiattack = Math.max(1, entry.multiataque ?? 1);
    const monster: CustomMonster = {
      id: `mcp-${index + 1}`,
      name: entry.nome ?? `Criatura nível ${entry.nivel}`,
      type: 'Humanoide',
      tierId: tier.id,
      level: entry.nivel,
      role: 'comum',
      corpo: tier.attrMin,
      mente: tier.attrMin,
      espirito: tier.attrMin,
      pv: tier.pvMin,
      def: tier.defMin,
      mag: tier.defMin + 1,
      res: tier.resMin,
      atk: tier.atk,
      xp,
      attackAttr: 'corpo',
      range: 'corpo',
      multiattack,
      description: '',
      special: '',
      loot: '',
      notes: '',
      createdAt: new Date().toISOString(),
    };
    return {
      monster,
      count: Math.max(0, Math.floor(entry.quantidade ?? 1)),
      nome: entry.nome ?? `Criatura nível ${entry.nivel}`,
      nivel: entry.nivel,
      xp,
      multiataque: multiattack,
    };
  });

  const result = calculateEncounter(
    input.tamanho_grupo,
    input.nivel_grupo,
    normalized.map((entry) => ({
      monster: entry.monster,
      count: entry.count,
    }))
  );

  return {
    tamanho_grupo: input.tamanho_grupo,
    nivel_grupo: input.nivel_grupo,
    monstros: normalized.map((entry) => ({
      nome: entry.nome,
      nivel: entry.nivel,
      quantidade: entry.count,
      xp: entry.xp,
      multiataque: entry.multiataque,
    })),
    resultado: {
      monstros_efetivos: result.effectiveCount,
      dificuldade: result.difficulty,
      xp_por_jogador: result.xpPerPlayer,
      observacoes: result.notes,
    },
    metodo:
      'Referência para grupo de 4: 1 monstro = Fácil; 2 = Médio; 3–4 = Difícil; 5+ = Mortal. Monstro um nível acima conta como 2; um nível abaixo como 1/2; cada ataque extra conta como um monstro. Grupo menor/maior que 4 ajusta a dificuldade.',
    fonte: {
      secao: 'Regras de Apoio',
      ancora: 'regras-de-apoio',
      subsecao: 'Orçamento de Encontros',
    },
  };
}

interface ProgressionRow {
  nivel: number;
  xpProximo: number;
  progressao: number;
  ganho: string;
}

export const PROGRESSION_TABLE: ProgressionRow[] = [
  { nivel: 1, xpProximo: 10, progressao: 0, ganho: 'N/A' },
  { nivel: 2, xpProximo: 15, progressao: 5, ganho: 'PV/PP' },
  { nivel: 3, xpProximo: 20, progressao: 5, ganho: 'NP + atributo' },
  { nivel: 4, xpProximo: 30, progressao: 10, ganho: 'PV/PP' },
  { nivel: 5, xpProximo: 40, progressao: 10, ganho: 'NP' },
  { nivel: 6, xpProximo: 55, progressao: 15, ganho: 'PV/PP + atributo' },
  { nivel: 7, xpProximo: 70, progressao: 15, ganho: 'NP' },
  { nivel: 8, xpProximo: 90, progressao: 20, ganho: 'PV/PP' },
  { nivel: 9, xpProximo: 110, progressao: 20, ganho: 'NP + atributo' },
  { nivel: 10, xpProximo: 135, progressao: 25, ganho: 'PV/PP' },
  { nivel: 11, xpProximo: 160, progressao: 25, ganho: 'NP' },
  { nivel: 12, xpProximo: 190, progressao: 30, ganho: 'PV/PP + atributo' },
  { nivel: 13, xpProximo: 220, progressao: 30, ganho: 'NP' },
  { nivel: 14, xpProximo: 255, progressao: 35, ganho: 'PV/PP' },
  { nivel: 15, xpProximo: 290, progressao: 35, ganho: 'NP + atributo' },
];

export function progressionTool(input: { nivel: number; xp?: number }) {
  if (input.nivel < 1 || input.nivel > 15) {
    throw new Error('Nível deve estar entre 1 e 15.');
  }
  const startingRow = PROGRESSION_TABLE[input.nivel - 1];
  let currentLevel = input.nivel;
  let remainingXp = input.xp ?? 0;
  const levelsReached: Array<{
    nivel: number;
    ganhos: string;
    xp_restante: number;
  }> = [];

  if (input.xp !== undefined) {
    while (
      currentLevel < 15 &&
      remainingXp >= PROGRESSION_TABLE[currentLevel - 1].xpProximo
    ) {
      remainingXp -= PROGRESSION_TABLE[currentLevel - 1].xpProximo;
      currentLevel += 1;
      levelsReached.push({
        nivel: currentLevel,
        ganhos: PROGRESSION_TABLE[currentLevel - 1].ganho,
        xp_restante: remainingXp,
      });
    }
  }

  const currentRow = PROGRESSION_TABLE[currentLevel - 1];
  const nextRow =
    currentLevel < 15 ? PROGRESSION_TABLE[currentLevel] : undefined;

  return {
    nivel_inicial: input.nivel,
    xp_inicial: input.xp,
    nivel_atual: currentLevel,
    xp_atual: input.xp !== undefined ? remainingXp : undefined,
    xp_para_proximo: currentLevel < 15 ? currentRow.xpProximo : null,
    xp_faltando:
      input.xp !== undefined && currentLevel < 15
        ? Math.max(0, currentRow.xpProximo - remainingXp)
        : undefined,
    progressao: startingRow.progressao,
    ganhos_ao_subir: nextRow
      ? nextRow.ganho
      : 'Nível 15 é o máximo da tabela. A mesa pode continuar com +35 a cada dois níveis.',
    niveis_alcancados: input.xp !== undefined ? levelsReached : undefined,
    xp_excedente:
      input.xp !== undefined && currentLevel === 15 ? remainingXp : undefined,
    observacao:
      currentLevel === 15
        ? 'Nível 15 é o máximo registrado na tabela; o custo de 290 XP seria para o nível 16 em uma progressão estendida (+35 a cada dois níveis).'
        : undefined,
    tabela: PROGRESSION_TABLE,
    fonte: {
      secao: 'Experiência e Nível',
      ancora: 'experiência-e-nível',
    },
  };
}

const DROP_TYPES: Array<{
  rolagem: number;
  nome: string;
  matches: (item: GameItem) => boolean;
}> = [
  {
    rolagem: 1,
    nome: 'Arma corpo-a-corpo',
    matches: (item) => item.category === 'arma' && !isDistanceWeapon(item),
  },
  {
    rolagem: 2,
    nome: 'Arma de distância',
    matches: (item) => item.category === 'arma' && isDistanceWeapon(item),
  },
  {
    rolagem: 3,
    nome: 'Armadura',
    matches: (item) => item.category === 'armadura',
  },
  {
    rolagem: 4,
    nome: 'Escudo',
    matches: (item) => item.category === 'escudo',
  },
  {
    rolagem: 5,
    nome: 'Foco',
    matches: (item) => item.category === 'foco',
  },
  {
    rolagem: 6,
    nome: 'Consumível',
    matches: (item) => item.category === 'consumivel',
  },
];

function maxRarityIndexFor(level: number, role: string): number {
  if (level <= 2) return 0;
  if (level <= 4) return 1;
  if (level <= 7) return 2;
  if (level <= 9) return 3;
  return role === 'chefe' ? 4 : 3;
}

function itemInBand(item: GameItem, band: RarityBand): boolean {
  return rarityBandForPrice(item.price).nome === band.nome;
}

export function lootTool(input: {
  nivel: number;
  papel?: 'comum' | 'chefe';
  jogadores?: number;
  rolar?: boolean;
}) {
  const level = Math.max(1, Math.floor(input.nivel));
  const role = input.papel ?? 'comum';
  const players = Math.max(1, Math.floor(input.jogadores ?? 4));
  const shouldRoll = input.rolar ?? true;
  const multiplier = role === 'chefe' ? players : 1;
  const levelSquared = level * level;
  const minCoins = levelSquared * multiplier;
  const maxCoins = levelSquared * 6 * multiplier;
  const maxRarityIndex = maxRarityIndexFor(level, role);
  const maxRarity = RARITY_BANDS[maxRarityIndex];

  const coinFormula =
    role === 'chefe'
      ? `1d6 × ${levelSquared} × ${players} PO`
      : `1d6 × ${levelSquared} PO`;

  let coinRoll: number | null = null;
  let coinTotal: number | null = null;
  let dropResult:
    | {
        mm: number;
        caiu_item: boolean;
        tipo?: string;
        item?: {
          id: string;
          nome: string;
          preco: number;
          raridade: string;
          efeito: string;
        };
        raridade_usada?: string;
      }
    | undefined;

  if (shouldRoll) {
    coinRoll = rollDie();
    coinTotal = coinRoll * levelSquared * multiplier;

    const mm = rollDie();
    const dropped = mm >= 4;
    if (dropped) {
      const typeRoll = rollDie();
      const dropType = DROP_TYPES[typeRoll - 1];
      let usedBandIndex = maxRarityIndex;
      let eligible: GameItem[] = [];
      while (usedBandIndex >= 0) {
        const band = RARITY_BANDS[usedBandIndex];
        eligible = OFFICIAL_ITEMS.filter(
          (item) => dropType.matches(item) && itemInBand(item, band)
        );
        if (eligible.length > 0) break;
        usedBandIndex -= 1;
      }
      const chosen =
        eligible.length > 0
          ? eligible[rollDie(eligible.length) - 1]
          : undefined;
      dropResult = {
        mm,
        caiu_item: true,
        tipo: dropType.nome,
        raridade_usada: RARITY_BANDS[Math.max(0, usedBandIndex)].nome,
        item: chosen
          ? {
              id: chosen.id,
              nome: chosen.name,
              preco: chosen.price,
              raridade: rarityBandForPrice(chosen.price).nome,
              efeito: chosen.effect,
            }
          : undefined,
      };
    } else {
      dropResult = { mm, caiu_item: false };
    }
  }

  return {
    nivel: level,
    papel: role,
    jogadores: players,
    formula: coinFormula,
    faixa_po: [minCoins, maxCoins] as [number, number],
    rolagem_po: shouldRoll
      ? {
          dado: coinRoll,
          total: coinTotal,
        }
      : undefined,
    raridade_maxima: {
      nome: maxRarity.nome,
      faixa_preco: `${maxRarity.min}–${maxRarity.max ?? '∞'} PO`,
      nivel_drop: maxRarity.nivelDrop,
    },
    chance_item: {
      procedimento:
        'Role Mm (1d6): 4–6 = maior (M) concede chance de item; depois role 1d6 para o tipo: 1 Arma corpo-a-corpo, 2 Arma de distância, 3 Armadura, 4 Escudo, 5 Foco, 6 Consumível. A raridade é limitada pelo nível do monstro.',
      rolagem: dropResult,
    },
    observacao:
      'Itens com "Dysenai" no nome são sempre Lendários e só aparecem em chefe de nível 10+. Se não houver item do tipo sorteado na raridade permitida, use o de maior raridade abaixo do limite.',
    fonte: {
      secao: 'Bestiário',
      ancora: 'bestiário',
      subsecao: 'Loot',
    },
  };
}
