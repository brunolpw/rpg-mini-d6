import { api } from './http';
import type { ItemCategory } from '../data/itemsData';
import type { RoomRole } from './rooms';

export type ShopItemSource = 'official' | 'creation' | 'custom';
export type ShopItemAttribute =
  | 'corpo'
  | 'mente'
  | 'espirito'
  | 'corpo/mente'
  | 'corpo/espirito'
  | 'geral';

export interface NpcShopItem {
  id: string;
  source: ShopItemSource;
  refId: string;
  name: string;
  category: ItemCategory;
  attribute?: ShopItemAttribute;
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

export type NpcShopItemInput = Omit<NpcShopItem, 'id'> & { id?: string };

export interface NpcShop {
  id: string;
  name: string;
  npcName: string;
  location: string;
  description: string;
  visible: boolean;
  buysItems: boolean;
  items: NpcShopItem[];
  version: number;
  position: number;
  createdAt: number;
  updatedAt: number;
}

export interface NpcShopInput {
  name: string;
  npcName: string;
  location: string;
  description: string;
  visible: boolean;
  buysItems: boolean;
  items: NpcShopItemInput[];
}

export interface NpcShopPayload {
  role: RoomRole;
  shops: NpcShop[];
}

export interface NpcShopTradeResult {
  item: NpcShopItem;
  qty: number;
  unitPrice: number;
  total: number;
}

export function getNpcShops(code: string): Promise<NpcShopPayload> {
  return api(`/api/rooms/${code}/shops`);
}

export function createNpcShop(
  code: string,
  input: NpcShopInput
): Promise<{ shop: NpcShop }> {
  return api(`/api/rooms/${code}/shops`, { method: 'POST', body: input });
}

export function updateNpcShop(
  code: string,
  shopId: string,
  input: NpcShopInput,
  version: number
): Promise<{ shop: NpcShop }> {
  return api(`/api/rooms/${code}/shops/${encodeURIComponent(shopId)}`, {
    method: 'PUT',
    body: { ...input, version },
  });
}

export function setNpcShopVisibility(
  code: string,
  shopId: string,
  visible: boolean
): Promise<{ shop: NpcShop }> {
  return api(`/api/rooms/${code}/shops/${encodeURIComponent(shopId)}`, {
    method: 'PATCH',
    body: { visible },
  });
}

export function deleteNpcShop(
  code: string,
  shopId: string
): Promise<{ ok: boolean }> {
  return api(`/api/rooms/${code}/shops/${encodeURIComponent(shopId)}`, {
    method: 'DELETE',
  });
}

export function buyFromNpcShop(
  code: string,
  shopId: string,
  payload: { itemId: string; qty: number; characterId: string }
): Promise<NpcShopTradeResult> {
  return api(`/api/rooms/${code}/shops/${encodeURIComponent(shopId)}/buy`, {
    method: 'POST',
    body: payload,
  });
}

export function sellToNpcShop(
  code: string,
  shopId: string,
  payload: { itemId: string; qty: number; characterId: string }
): Promise<NpcShopTradeResult> {
  return api(`/api/rooms/${code}/shops/${encodeURIComponent(shopId)}/sell`, {
    method: 'POST',
    body: payload,
  });
}
