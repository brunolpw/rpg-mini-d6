import {
  listCatalog,
  listCreations,
  type RemoteCreation,
} from '../api/creations';
import type {
  NpcShopItemInput,
  ShopItemAttribute,
  ShopItemSource,
} from '../api/npcShops';
import { getCustomItems } from '../components/ItemCreator';
import {
  OFFICIAL_ITEMS,
  type GameItem,
  type ItemCategory,
} from '../data/itemsData';
import { defaultNpcShopSellPrice } from '../shared/npcShops';

export const SHOP_CATEGORY_LABELS: Record<ItemCategory, string> = {
  arma: 'Arma',
  armadura: 'Armadura',
  escudo: 'Escudo',
  foco: 'Foco',
  consumivel: 'Consumível',
  utilitario: 'Utilitário',
};

export const SHOP_CATEGORIES = Object.keys(
  SHOP_CATEGORY_LABELS
) as ItemCategory[];

export interface CatalogEntry {
  key: string;
  source: ShopItemSource;
  refId: string;
  name: string;
  category: ItemCategory;
  attribute?: ShopItemAttribute;
  effect: string;
  basePrice: number;
  isCustom: boolean;
  isMagic: boolean;
  twoHanded: boolean;
  res?: number;
  defBonus?: number;
  magicDefBonus?: number;
  magicResBonus?: number;
  description?: string;
  authorSignature?: string;
}

const ATTRIBUTES: ShopItemAttribute[] = [
  'corpo',
  'mente',
  'espirito',
  'corpo/mente',
  'corpo/espirito',
  'geral',
];

function asCategory(value: unknown): ItemCategory {
  return SHOP_CATEGORIES.includes(value as ItemCategory)
    ? (value as ItemCategory)
    : 'utilitario';
}

function asAttribute(value: unknown): ShopItemAttribute | undefined {
  return ATTRIBUTES.includes(value as ShopItemAttribute)
    ? (value as ShopItemAttribute)
    : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.round(value);
}

function optionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  return text || undefined;
}

function positivePrice(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}

export function catalogEntryFromGameItem(
  item: GameItem,
  source: ShopItemSource
): CatalogEntry {
  return {
    key: `${source}:${item.id}`,
    source,
    refId: item.id,
    name: item.name,
    category: asCategory(item.category),
    attribute: asAttribute(item.attribute),
    effect: item.effect ?? '',
    basePrice: positivePrice(item.price),
    isCustom: source !== 'official' || Boolean(item.isCustom),
    isMagic: Boolean(item.isMagic),
    twoHanded: Boolean(item.isTwoHanded) || item.hands === '2 Mãos',
    res: optionalNumber(item.res),
    defBonus: optionalNumber(item.defBonus),
    magicDefBonus: optionalNumber(item.magicDefBonus),
    magicResBonus: optionalNumber(item.magicResBonus),
    description: optionalString(item.description),
    authorSignature: item.authorSignature,
  };
}

export function catalogEntryFromCreation(
  creation: RemoteCreation
): CatalogEntry {
  const data = (creation.data ?? {}) as Record<string, unknown>;
  return {
    key: `creation:${creation.id}`,
    source: 'creation',
    refId: creation.id,
    name: creation.name,
    category: asCategory(data.category),
    attribute: asAttribute(data.attribute),
    effect: typeof data.effect === 'string' ? data.effect : '',
    basePrice: positivePrice(data.price),
    isCustom: true,
    isMagic: Boolean(data.isMagic),
    twoHanded: Boolean(data.isTwoHanded) || data.hands === '2 Mãos',
    res: optionalNumber(data.res),
    defBonus: optionalNumber(data.defBonus),
    magicDefBonus: optionalNumber(data.magicDefBonus),
    magicResBonus: optionalNumber(data.magicResBonus),
    description: optionalString(data.description),
    authorSignature: creation.authorSignature,
  };
}

export function itemInputFromCatalog(entry: CatalogEntry): NpcShopItemInput {
  const basePrice = positivePrice(entry.basePrice);
  return {
    source: entry.source,
    refId: entry.refId,
    name: entry.name,
    category: entry.category,
    attribute: entry.attribute,
    effect: entry.effect,
    basePrice,
    price: basePrice,
    sellPrice: defaultNpcShopSellPrice(basePrice),
    stock: 1,
    isCustom: entry.isCustom,
    isMagic: entry.isMagic,
    twoHanded: entry.twoHanded,
    res: entry.res,
    defBonus: entry.defBonus,
    magicDefBonus: entry.magicDefBonus,
    magicResBonus: entry.magicResBonus,
    description: entry.description,
  };
}

export interface CatalogLoadResult {
  entries: CatalogEntry[];
  warning: string | null;
}

/**
 * Catálogo geral da campanha: itens oficiais, itens locais do mestre e
 * criações (públicas da comunidade + criações da própria conta).
 */
export async function loadCampaignCatalog(): Promise<CatalogLoadResult> {
  const entries: CatalogEntry[] = [];
  const seen = new Set<string>();

  const push = (entry: CatalogEntry) => {
    if (seen.has(entry.key)) return;
    seen.add(entry.key);
    entries.push(entry);
  };

  for (const item of OFFICIAL_ITEMS) {
    push(catalogEntryFromGameItem(item, 'official'));
  }
  for (const item of getCustomItems()) {
    push(catalogEntryFromGameItem(item, 'custom'));
  }

  const [publicResult, ownResult] = await Promise.allSettled([
    listCatalog('item'),
    listCreations('item'),
  ]);

  const creations = new Map<string, RemoteCreation>();
  if (publicResult.status === 'fulfilled') {
    for (const creation of publicResult.value.creations) {
      creations.set(creation.id, creation);
    }
  }
  if (ownResult.status === 'fulfilled') {
    for (const creation of ownResult.value.creations) {
      creations.set(creation.id, creation);
    }
  }

  const warnings: string[] = [];
  if (publicResult.status === 'rejected') {
    warnings.push('não foi possível carregar as criações públicas');
  }
  if (ownResult.status === 'rejected') {
    warnings.push('não foi possível carregar suas criações');
  }

  for (const creation of creations.values()) {
    push(catalogEntryFromCreation(creation));
  }

  return {
    entries,
    warning: warnings.length > 0 ? `Aviso: ${warnings.join(' e ')}.` : null,
  };
}
