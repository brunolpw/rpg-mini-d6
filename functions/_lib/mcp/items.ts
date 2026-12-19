import {
  OFFICIAL_ITEMS,
  type GameItem,
  type ItemCategory,
} from '../../../src/data/itemsData';
import { normalizeKey, normalizeText } from './manual';
import { describeRarity, rarityBandForPrice } from './queries';

export const ITEM_CATEGORIES: ItemCategory[] = [
  'arma',
  'armadura',
  'escudo',
  'foco',
  'consumivel',
  'utilitario',
];

export const ITEM_ATTRIBUTES = [
  'corpo',
  'mente',
  'espirito',
  'corpo/mente',
  'corpo/espirito',
  'geral',
] as const;

export type ItemAttribute = (typeof ITEM_ATTRIBUTES)[number];

const DEFAULT_ATTRIBUTE_BY_CATEGORY: Record<ItemCategory, ItemAttribute> = {
  arma: 'corpo',
  armadura: 'corpo',
  escudo: 'corpo',
  foco: 'espirito',
  consumivel: 'geral',
  utilitario: 'geral',
};

function normalizeCategory(value: unknown): ItemCategory | null {
  if (typeof value !== 'string') return null;
  const key = normalizeKey(value);
  if (key === 'consumivel' || key === 'consumível') return 'consumivel';
  if (key === 'util' || key === 'utilitario' || key === 'utilitário') {
    return 'utilitario';
  }
  return ITEM_CATEGORIES.find((category) => normalizeKey(category) === key) ?? null;
}

function normalizeAttribute(value: unknown): ItemAttribute | null {
  if (typeof value !== 'string') return null;
  const key = normalizeKey(value);
  const aliases: Record<string, ItemAttribute> = {
    corpo: 'corpo',
    mente: 'mente',
    espirito: 'espirito',
    'corpo/mente': 'corpo/mente',
    'corpo-mente': 'corpo/mente',
    'corpo/espirito': 'corpo/espirito',
    'corpo-espirito': 'corpo/espirito',
    geral: 'geral',
  };
  return aliases[key] ?? null;
}

function normalizeHands(
  value: unknown
): '1 Mão' | '2 Mãos' | 'N/A' | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') return null;
  const key = normalizeKey(value);
  if (key === '1-mao' || key === '1-maos' || key === 'uma-mao') return '1 Mão';
  if (key === '2-maos' || key === 'duas-maos' || key === '2-mao') {
    return '2 Mãos';
  }
  if (key === 'n-a' || key === 'na' || key === 'none' || key === 'nenhuma') {
    return 'N/A';
  }
  return null;
}

function toStringValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function toNumberValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export interface BuildItemInput {
  nome: string;
  categoria: ItemCategory;
  efeito: string;
  preco: number;
  atributo?: string;
  maos?: string;
  magico?: boolean;
  res?: number;
  bonus_defesa?: number;
  descricao?: string;
}

function buildFromNormalizedFields(raw: {
  name: unknown;
  category: unknown;
  effect: unknown;
  price: unknown;
  attribute: unknown;
  hands: unknown;
  isMagic: unknown;
  res: unknown;
  defBonus: unknown;
  description: unknown;
  id: unknown;
  isCustom: unknown;
}) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const guidance: string[] = [];

  const name = toStringValue(raw.name);
  if (!name) errors.push('Campo obrigatório ausente: nome.');

  const category = normalizeCategory(raw.category);
  if (!category) {
    errors.push(
      `Categoria inválida: "${String(raw.category ?? '')}". Use: ${ITEM_CATEGORIES.join(', ')}.`
    );
  }

  const effect = toStringValue(raw.effect);
  if (!effect) errors.push('Campo obrigatório ausente: efeito.');

  const price = toNumberValue(raw.price);
  if (price === null || price < 0) {
    errors.push('Preço (PO) deve ser um número maior ou igual a 0.');
  }
  const finalPrice = Math.max(0, price ?? 0);

  const attrInput = raw.attribute;
  let attribute: ItemAttribute | null = null;
  if (attrInput !== undefined && attrInput !== null && attrInput !== '') {
    attribute = normalizeAttribute(attrInput);
    if (!attribute) {
      errors.push(
        `Atributo inválido: "${String(attrInput)}". Use: ${ITEM_ATTRIBUTES.join(', ')}.`
      );
    }
  }
  if (!attribute && category) {
    attribute = DEFAULT_ATTRIBUTE_BY_CATEGORY[category];
  }
  if (!attribute) attribute = 'geral';

  const handsInput = raw.hands;
  let hands: '1 Mão' | '2 Mãos' | 'N/A' | null = null;
  if (handsInput !== undefined && handsInput !== null && handsInput !== '') {
    hands = normalizeHands(handsInput);
    if (!hands) {
      errors.push(
        `Mãos inválido: "${String(handsInput)}". Use: "1 Mão", "2 Mãos" ou "N/A".`
      );
    }
  }
  if (!hands) {
    if (category === 'arma') hands = '1 Mão';
    else hands = 'N/A';
  }
  if (category === 'arma' && hands === 'N/A') {
    errors.push('Armas precisam usar "1 Mão" ou "2 Mãos".');
  }
  if (category && category !== 'arma' && hands === '2 Mãos') {
    warnings.push(
      'Apenas armas usam o campo de duas mãos no criador do app; o valor foi mantido no JSON gerado.'
    );
  }

  const isMagic =
    raw.isMagic === undefined || raw.isMagic === null
      ? false
      : typeof raw.isMagic === 'boolean'
        ? raw.isMagic
        : ['sim', 'true', '1'].includes(normalizeText(String(raw.isMagic)));

  let res: number | undefined;
  const resValue = toNumberValue(raw.res);
  if (category === 'armadura') {
    res = Math.max(0, resValue ?? 0);
    if (resValue !== null && resValue < 0) {
      errors.push('Resistência (res) não pode ser negativa.');
    }
  } else if (resValue !== null && resValue !== 0) {
    warnings.push(
      'O campo res (Resistência Física) só se aplica a armaduras no formato do app; ele foi omitido.'
    );
  }

  let defBonus: number | undefined;
  const defValue = toNumberValue(raw.defBonus);
  if (category === 'armadura' || category === 'escudo') {
    defBonus = Math.max(0, defValue ?? 0);
    if (defValue !== null && defValue < 0) {
      errors.push('Bônus de defesa não pode ser negativo.');
    }
  } else if (defValue !== null && defValue !== 0) {
    warnings.push(
      'O campo defBonus só se aplica a armaduras e escudos no formato do app; ele foi omitido.'
    );
  }

  if (defBonus !== undefined && defBonus > 5) {
    guidance.push(
      'Bônus de defesa acima de +5: o manual limita o bônus externo total a +5 na ficha (o escudo soma o próprio bônus separadamente); existem itens oficiais acima disso, como a Proteção de Dysenai (+7), então avalie o balanceamento com o mestre.'
    );
  }

  const description =
    toStringValue(raw.description) ||
    'Item customizado criado para a campanha.';

  const band = rarityBandForPrice(finalPrice);
  if (/dysenai/i.test(name) && band.nome !== 'Lendário') {
    warnings.push(
      'Itens com "Dysenai" no nome são sempre Lendários (faixa 1301+ PO) segundo o manual.'
    );
  }

  const normalizedCategory = category ?? 'utilitario';
  const item: GameItem = {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `custom-${crypto.randomUUID()}`,
    name: name || 'Item sem nome',
    category: normalizedCategory,
    attribute,
    hands: hands ?? 'N/A',
    isTwoHanded: (hands ?? 'N/A') === '2 Mãos',
    isMagic,
    effect: effect || 'Sem efeito especial',
    price: finalPrice,
    ...(normalizedCategory === 'armadura' ? { res: res ?? 0 } : {}),
    ...(normalizedCategory === 'armadura' || normalizedCategory === 'escudo'
      ? { defBonus: defBonus ?? 0 }
      : {}),
    isCustom: raw.isCustom === false ? false : true,
    description,
  };

  const similar = OFFICIAL_ITEMS.filter(
    (official) =>
      official.category === normalizedCategory &&
      (official.attribute === undefined ||
        item.attribute === undefined ||
        official.attribute === item.attribute ||
        item.attribute === 'geral')
  );
  const comparisonPool = similar.length > 0
    ? similar
    : OFFICIAL_ITEMS.filter(
        (official) => official.category === normalizedCategory
      );
  const itensSemelhantes = comparisonPool
    .slice()
    .sort(
      (a, b) =>
        Math.abs(a.price - item.price) - Math.abs(b.price - item.price)
    )
    .slice(0, 5)
    .map((official) => ({
      id: official.id,
      nome: official.name,
      preco: official.price,
      raridade: rarityBandForPrice(official.price).nome,
      efeito: official.effect,
    }));

  const resumo = `${item.name} (${item.category}${
    item.attribute ? `, ${item.attribute}` : ''
  }) — ${item.effect} — ${item.price} PO (${band.nome})`;

  return {
    item,
    resumo,
    validacao: {
      ok: errors.length === 0,
      erros: errors,
      avisos: warnings,
    },
    contexto: {
      raridade: describeRarity(item.price),
      nivel_drop: band.nivelDrop,
      itens_semelhantes: itensSemelhantes,
      orientacao_balanceamento: guidance,
      observacao:
        'O manual não traz uma fórmula oficial de precificação/balanceamento para itens novos; a validação é estrutural e compara com itens oficiais de faixa de preço próxima.',
    },
    fonte: {
      secao: 'Itens e Equipamentos',
      ancora: 'itens-e-equipamentos',
      subsecao: 'Loot (raridade e nível de drop)',
    },
  };
}

export function buildItem(input: BuildItemInput) {
  return buildFromNormalizedFields({
    name: input.nome,
    category: input.categoria,
    effect: input.efeito,
    price: input.preco,
    attribute: input.atributo,
    hands: input.maos,
    isMagic: input.magico,
    res: input.res,
    defBonus: input.bonus_defesa,
    description: input.descricao,
    id: undefined,
    isCustom: true,
  });
}

export function validateItemInput(raw: Record<string, unknown>) {
  return buildFromNormalizedFields({
    name: raw.name ?? raw.nome,
    category: raw.category ?? raw.categoria,
    effect: raw.effect ?? raw.efeito,
    price: raw.price ?? raw.preco,
    attribute: raw.attribute ?? raw.atributo,
    hands: raw.hands ?? raw.maos,
    isMagic: raw.isMagic ?? raw.magico,
    res: raw.res ?? raw.resistencia,
    defBonus: raw.defBonus ?? raw.bonus_defesa,
    description: raw.description ?? raw.descricao,
    id: raw.id,
    isCustom: raw.isCustom ?? raw.customizado,
  });
}


