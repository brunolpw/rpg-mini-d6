import { exec, many, one } from './db';
import { ApiError } from './http';
import {
  NPC_SHOP_MAX_ITEMS,
  NPC_SHOP_MAX_PER_ROOM,
  NPC_SHOP_MAX_PRICE,
  NPC_SHOP_MAX_QTY,
  NPC_SHOP_MAX_STOCK,
  defaultNpcShopSellPrice,
} from '../../src/shared/npcShops';

export const SHOP_MAX_PER_ROOM = NPC_SHOP_MAX_PER_ROOM;
export const SHOP_MAX_ITEMS = NPC_SHOP_MAX_ITEMS;
export const SHOP_MAX_STOCK = NPC_SHOP_MAX_STOCK;
export const SHOP_MAX_PRICE = NPC_SHOP_MAX_PRICE;
export const SHOP_MAX_QTY = NPC_SHOP_MAX_QTY;
const SHOP_MAX_JSON_BYTES = 64 * 1024;

export const SHOP_CATEGORIES = [
  'arma',
  'armadura',
  'escudo',
  'foco',
  'consumivel',
  'utilitario',
] as const;
export type ShopCategory = (typeof SHOP_CATEGORIES)[number];

export const SHOP_ATTRIBUTES = [
  'corpo',
  'mente',
  'espirito',
  'corpo/mente',
  'corpo/espirito',
  'geral',
] as const;
export type ShopAttribute = (typeof SHOP_ATTRIBUTES)[number];

export const SHOP_ITEM_SOURCES = ['official', 'creation', 'custom'] as const;
export type ShopItemSource = (typeof SHOP_ITEM_SOURCES)[number];

export interface ShopItem {
  id: string;
  source: ShopItemSource;
  refId: string;
  name: string;
  category: ShopCategory;
  attribute?: ShopAttribute;
  effect?: string;
  basePrice: number;
  price: number;
  sellPrice: number;
  stock: number;
  isCustom?: boolean;
  isMagic?: boolean;
  twoHanded?: boolean;
  res?: number;
  defBonus?: number;
  magicDefBonus?: number;
  magicResBonus?: number;
  description?: string;
}

export interface Shop {
  id: string;
  name: string;
  npcName: string;
  location: string;
  description: string;
  visible: boolean;
  buysItems: boolean;
  items: ShopItem[];
  version: number;
  position: number;
  createdAt: number;
  updatedAt: number;
}

export interface ShopInput {
  name: string;
  npcName: string;
  location: string;
  description: string;
  visible: boolean;
  buysItems: boolean;
  items: ShopItem[];
}

export interface ShopTradeResult {
  shop: Shop;
  item: ShopItem;
  qty: number;
  unitPrice: number;
  total: number;
}

interface ShopRow {
  id: string;
  room_id: string;
  name: string;
  npc_name: string;
  location: string;
  description: string;
  visible: number;
  buys_items: number;
  data_json: string;
  version: number;
  position: number;
  created_at: number;
  updated_at: number;
}

export function defaultSellPrice(basePrice: number): number {
  return defaultNpcShopSellPrice(basePrice);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function shortText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function optionalText(value: unknown, max: number): string | undefined {
  const text = shortText(value, max);
  return text || undefined;
}

function clampInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.round(parsed)));
}

function optionalInt(
  value: unknown,
  min: number,
  max: number
): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return undefined;
  return Math.max(min, Math.min(max, Math.round(parsed)));
}

function validCategory(value: unknown): ShopCategory {
  return SHOP_CATEGORIES.includes(value as ShopCategory)
    ? (value as ShopCategory)
    : 'utilitario';
}

function validAttribute(value: unknown): ShopAttribute | undefined {
  return SHOP_ATTRIBUTES.includes(value as ShopAttribute)
    ? (value as ShopAttribute)
    : undefined;
}

function validSource(value: unknown): ShopItemSource {
  return SHOP_ITEM_SOURCES.includes(value as ShopItemSource)
    ? (value as ShopItemSource)
    : 'custom';
}

export function normalizeShopItem(raw: unknown): ShopItem | null {
  const source = asRecord(raw);
  if (!source) return null;

  const name = shortText(source.name, 80);
  if (!name) return null;

  const id = shortText(source.id, 64) || crypto.randomUUID();
  const refId =
    shortText(source.refId, 128) || shortText(source.catalogId, 128) || id;
  const hasBasePrice =
    source.basePrice !== undefined &&
    source.basePrice !== null &&
    source.basePrice !== '';
  const basePrice = clampInt(
    hasBasePrice ? source.basePrice : source.price,
    0,
    SHOP_MAX_PRICE,
    0
  );
  const price = clampInt(source.price, 0, SHOP_MAX_PRICE, basePrice);
  const sellPrice =
    source.sellPrice === undefined ||
    source.sellPrice === null ||
    source.sellPrice === ''
      ? defaultSellPrice(basePrice)
      : clampInt(
          source.sellPrice,
          0,
          SHOP_MAX_PRICE,
          defaultSellPrice(basePrice)
        );
  const stock = clampInt(source.stock, 0, SHOP_MAX_STOCK, 1);

  return {
    id,
    source: validSource(source.source),
    refId,
    name,
    category: validCategory(source.category),
    attribute: validAttribute(source.attribute),
    effect: optionalText(source.effect, 400),
    basePrice,
    price,
    sellPrice,
    stock,
    isCustom: source.isCustom === true,
    isMagic: source.isMagic === true,
    twoHanded: source.twoHanded === true,
    res: optionalInt(source.res, -999, 999),
    defBonus: optionalInt(source.defBonus, -999, 999),
    magicDefBonus: optionalInt(source.magicDefBonus, -999, 999),
    magicResBonus: optionalInt(source.magicResBonus, -999, 999),
    description: optionalText(source.description, 600),
  };
}

export function normalizeShopInput(raw: unknown): ShopInput {
  const source = asRecord(raw);
  if (!source) {
    throw new ApiError(400, 'invalid_shop', 'Loja inválida.');
  }

  const name = shortText(source.name, 80);
  if (!name) {
    throw new ApiError(400, 'invalid_shop', 'Dê um nome à loja.');
  }
  const npcName = shortText(source.npcName, 80);
  if (!npcName) {
    throw new ApiError(400, 'invalid_shop', 'Informe o nome do NPC.');
  }

  const items: ShopItem[] = [];
  if (Array.isArray(source.items)) {
    for (const rawItem of source.items.slice(0, SHOP_MAX_ITEMS)) {
      const item = normalizeShopItem(rawItem);
      if (item) items.push(item);
    }
  }

  const input: ShopInput = {
    name,
    npcName,
    location: shortText(source.location, 80),
    description: shortText(source.description, 600),
    visible: source.visible === true,
    buysItems: source.buysItems !== false,
    items,
  };

  if (new TextEncoder().encode(JSON.stringify(input)).length > SHOP_MAX_JSON_BYTES) {
    throw new ApiError(
      413,
      'shop_too_large',
      'A loja passou do tamanho máximo permitido.'
    );
  }

  return input;
}

export function shopIdFromParams(
  params: Record<string, string | string[]>
): string {
  const raw = Array.isArray(params.shopId) ? params.shopId[0] : params.shopId;
  if (typeof raw !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(raw)) {
    throw new ApiError(400, 'invalid_shop', 'Loja inválida.');
  }
  return raw;
}

function parseItems(raw: string): ShopItem[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const items: ShopItem[] = [];
    for (const entry of parsed.slice(0, SHOP_MAX_ITEMS)) {
      const item = normalizeShopItem(entry);
      if (item) items.push(item);
    }
    return items;
  } catch {
    return [];
  }
}

function rowToShop(row: ShopRow): Shop {
  return {
    id: row.id,
    name: row.name,
    npcName: row.npc_name,
    location: row.location,
    description: row.description,
    visible: row.visible === 1,
    buysItems: row.buys_items === 1,
    items: parseItems(row.data_json),
    version: row.version,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listShops(
  env: Env,
  roomId: string,
  includeHidden: boolean
): Promise<Shop[]> {
  const rows = includeHidden
    ? await many<ShopRow>(
        env,
        'SELECT * FROM room_shops WHERE room_id = ? ORDER BY position ASC, created_at ASC',
        roomId
      )
    : await many<ShopRow>(
        env,
        'SELECT * FROM room_shops WHERE room_id = ? AND visible = 1 ORDER BY position ASC, created_at ASC',
        roomId
      );
  return rows.map(rowToShop);
}

export async function loadShop(
  env: Env,
  roomId: string,
  shopId: string
): Promise<Shop | null> {
  const row = await one<ShopRow>(
    env,
    'SELECT * FROM room_shops WHERE id = ? AND room_id = ?',
    shopId,
    roomId
  );
  return row ? rowToShop(row) : null;
}

export async function createShop(
  env: Env,
  roomId: string,
  input: ShopInput
): Promise<Shop> {
  const countRow = await one<{ total: number }>(
    env,
    'SELECT COUNT(*) AS total FROM room_shops WHERE room_id = ?',
    roomId
  );
  if ((countRow?.total ?? 0) >= SHOP_MAX_PER_ROOM) {
    throw new ApiError(
      409,
      'shop_limit',
      `A mesa já tem o máximo de ${SHOP_MAX_PER_ROOM} lojas.`
    );
  }

  const positionRow = await one<{ next: number }>(
    env,
    'SELECT COALESCE(MAX(position), 0) + 1 AS next FROM room_shops WHERE room_id = ?',
    roomId
  );
  const now = Date.now();
  const id = crypto.randomUUID();
  const position = Number(positionRow?.next) || 1;

  await exec(
    env,
    `INSERT INTO room_shops
       (id, room_id, name, npc_name, location, description, visible, buys_items, data_json, version, position, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
    id,
    roomId,
    input.name,
    input.npcName,
    input.location,
    input.description,
    input.visible ? 1 : 0,
    input.buysItems ? 1 : 0,
    JSON.stringify(input.items),
    position,
    now,
    now
  );

  await exec(
    env,
    'UPDATE rooms SET last_active_at = ? WHERE id = ?',
    now,
    roomId
  );

  return {
    id,
    name: input.name,
    npcName: input.npcName,
    location: input.location,
    description: input.description,
    visible: input.visible,
    buysItems: input.buysItems,
    items: input.items,
    version: 1,
    position,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateShop(
  env: Env,
  roomId: string,
  shopId: string,
  expectedVersion: number,
  input: ShopInput
): Promise<Shop> {
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    throw new ApiError(400, 'invalid_version', 'Versão da loja inválida.');
  }

  const now = Date.now();
  const result = await exec(
    env,
    `UPDATE room_shops
        SET name = ?, npc_name = ?, location = ?, description = ?,
            visible = ?, buys_items = ?, data_json = ?,
            version = version + 1, updated_at = ?
      WHERE id = ? AND room_id = ? AND version = ?`,
    input.name,
    input.npcName,
    input.location,
    input.description,
    input.visible ? 1 : 0,
    input.buysItems ? 1 : 0,
    JSON.stringify(input.items),
    now,
    shopId,
    roomId,
    expectedVersion
  );

  if ((result.meta.changes ?? 0) === 0) {
    const existing = await one<{ version: number }>(
      env,
      'SELECT version FROM room_shops WHERE id = ? AND room_id = ?',
      shopId,
      roomId
    );
    if (!existing) {
      throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
    }
    throw new ApiError(
      409,
      'shop_conflict',
      'A loja foi alterada (compra, venda ou outra edição). Recarregue e tente novamente.'
    );
  }

  await exec(
    env,
    'UPDATE rooms SET last_active_at = ? WHERE id = ?',
    now,
    roomId
  );

  const updated = await loadShop(env, roomId, shopId);
  if (!updated) {
    throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
  }
  return updated;
}

export async function setShopVisibility(
  env: Env,
  roomId: string,
  shopId: string,
  visible: boolean
): Promise<Shop> {
  const now = Date.now();
  const result = await exec(
    env,
    `UPDATE room_shops
        SET visible = ?, version = version + 1, updated_at = ?
      WHERE id = ? AND room_id = ?`,
    visible ? 1 : 0,
    now,
    shopId,
    roomId
  );
  if ((result.meta.changes ?? 0) === 0) {
    throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
  }

  await exec(
    env,
    'UPDATE rooms SET last_active_at = ? WHERE id = ?',
    now,
    roomId
  );

  const updated = await loadShop(env, roomId, shopId);
  if (!updated) {
    throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
  }
  return updated;
}

export async function deleteShop(
  env: Env,
  roomId: string,
  shopId: string
): Promise<boolean> {
  const result = await exec(
    env,
    'DELETE FROM room_shops WHERE id = ? AND room_id = ?',
    shopId,
    roomId
  );
  if ((result.meta.changes ?? 0) > 0) {
    await exec(
      env,
      'UPDATE rooms SET last_active_at = ? WHERE id = ?',
      Date.now(),
      roomId
    );
    return true;
  }
  return false;
}

export function parseShopQty(value: unknown): number {
  const qty =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : Number.NaN;
  if (!Number.isInteger(qty) || qty < 1 || qty > SHOP_MAX_QTY) {
    throw new ApiError(
      400,
      'invalid_qty',
      `Quantidade inválida (use de 1 a ${SHOP_MAX_QTY}).`
    );
  }
  return qty;
}

function findShopItemIndex(shop: Shop, itemId: unknown): number {
  const id = typeof itemId === 'string' ? itemId.trim() : '';
  if (!id) {
    throw new ApiError(400, 'invalid_item', 'Escolha um item.');
  }
  const index = shop.items.findIndex((item) => item.id === id);
  if (index < 0) {
    throw new ApiError(
      404,
      'item_not_found',
      'Este item não está disponível nesta loja.'
    );
  }
  return index;
}

export function buyFromShop(
  shop: Shop,
  itemId: unknown,
  qtyRaw: unknown
): ShopTradeResult {
  const qty = parseShopQty(qtyRaw);
  if (!shop.visible) {
    throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
  }
  const index = findShopItemIndex(shop, itemId);
  const item = shop.items[index];
  if (item.stock < qty) {
    throw new ApiError(
      409,
      'out_of_stock',
      item.stock <= 0
        ? 'Este item está esgotado.'
        : `Só restam ${item.stock} unidade(s) em estoque.`
    );
  }

  const updatedItem: ShopItem = { ...item, stock: item.stock - qty };
  const items = shop.items.map((entry, entryIndex) =>
    entryIndex === index ? updatedItem : entry
  );
  return {
    shop: { ...shop, items },
    item: updatedItem,
    qty,
    unitPrice: item.price,
    total: item.price * qty,
  };
}

export function sellToShop(
  shop: Shop,
  itemId: unknown,
  qtyRaw: unknown
): ShopTradeResult {
  const qty = parseShopQty(qtyRaw);
  if (!shop.visible) {
    throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
  }
  if (!shop.buysItems) {
    throw new ApiError(
      403,
      'buyback_disabled',
      'Este NPC não está comprando itens dos jogadores.'
    );
  }
  const index = findShopItemIndex(shop, itemId);
  const item = shop.items[index];
  if (item.stock + qty > SHOP_MAX_STOCK) {
    throw new ApiError(
      409,
      'stock_limit',
      `O estoque desta loja chegou ao limite de ${SHOP_MAX_STOCK}.`
    );
  }

  const updatedItem: ShopItem = { ...item, stock: item.stock + qty };
  const items = shop.items.map((entry, entryIndex) =>
    entryIndex === index ? updatedItem : entry
  );
  return {
    shop: { ...shop, items },
    item: updatedItem,
    qty,
    unitPrice: item.sellPrice,
    total: item.sellPrice * qty,
  };
}

/**
 * Aplica uma compra/venda com atualização versionada do estoque.
 * Repete a leitura quando outra pessoa altera a mesma loja ao mesmo tempo.
 */
export async function transactShop(
  env: Env,
  roomId: string,
  shopId: string,
  action: 'buy' | 'sell',
  itemId: unknown,
  qty: unknown
): Promise<ShopTradeResult> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const shop = await loadShop(env, roomId, shopId);
    if (!shop) {
      throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
    }

    const result =
      action === 'buy'
        ? buyFromShop(shop, itemId, qty)
        : sellToShop(shop, itemId, qty);

    const now = Date.now();
    const update = await exec(
      env,
      `UPDATE room_shops
          SET data_json = ?, version = version + 1, updated_at = ?
        WHERE id = ? AND room_id = ? AND version = ?`,
      JSON.stringify(result.shop.items),
      now,
      shopId,
      roomId,
      shop.version
    );

    if ((update.meta.changes ?? 0) > 0) {
      await exec(
        env,
        'UPDATE rooms SET last_active_at = ? WHERE id = ?',
        now,
        roomId
      );
      return {
        ...result,
        shop: {
          ...result.shop,
          version: shop.version + 1,
          updatedAt: now,
        },
      };
    }
  }

  throw new ApiError(
    409,
    'shop_conflict',
    'Muitas compras ao mesmo tempo nesta loja. Tente novamente.'
  );
}

export async function recordShopTrade(
  env: Env,
  input: {
    roomId: string;
    shopId: string;
    shopName: string;
    kind: 'buy' | 'sell';
    item: ShopItem;
    qty: number;
    unitPrice: number;
    total: number;
    accountId: string;
    characterId: string;
    characterName: string;
  }
): Promise<void> {
  await exec(
    env,
    `INSERT INTO room_shop_trades
       (id, room_id, shop_id, shop_name, kind, item_id, item_ref, item_name, qty, unit_price, total, account_id, character_id, character_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    crypto.randomUUID(),
    input.roomId,
    input.shopId,
    input.shopName,
    input.kind,
    input.item.id,
    input.item.refId,
    input.item.name,
    input.qty,
    input.unitPrice,
    input.total,
    input.accountId,
    input.characterId,
    input.characterName,
    Date.now()
  );
}
