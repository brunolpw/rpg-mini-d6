import type {
  Character,
  CharacterBackpackItem,
} from '../components/sheet/model';
import { persistSheets, readSheets } from './sheetStorage';

export interface SheetShopItemInput {
  catalogId?: string;
  name: string;
  category: CharacterBackpackItem['category'];
  attribute?: CharacterBackpackItem['attribute'];
  basePrice?: number;
  effect?: string;
  isCustom?: boolean;
  isMagic?: boolean;
  twoHanded?: boolean;
  res?: number;
  defBonus?: number;
  magicDefBonus?: number;
  magicResBonus?: number;
}

export type BuySheetResult =
  | { ok: true; sheet: Character; total: number }
  | { ok: false; reason: 'insufficient_gold' | 'invalid_qty' };

export type SellSheetResult =
  | { ok: true; sheet: Character; total: number }
  | {
      ok: false;
      reason: 'not_found' | 'insufficient_qty' | 'invalid_qty';
    };

export type LocalBuyResult =
  | BuySheetResult
  | { ok: false; reason: 'sheet_not_found' };
export type LocalSellResult =
  | SellSheetResult
  | { ok: false; reason: 'sheet_not_found' };

function safePrice(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
}

/** Compra um item e desconta o ouro da ficha (função pura). */
export function buyItemOnSheet(
  sheet: Character,
  item: SheetShopItemInput,
  unitPrice: number,
  qty = 1
): BuySheetResult {
  if (!Number.isInteger(qty) || qty < 1) {
    return { ok: false, reason: 'invalid_qty' };
  }
  const name = item.name.trim();
  if (!name) return { ok: false, reason: 'invalid_qty' };

  const total = safePrice(unitPrice) * qty;
  if (sheet.gold < total) {
    return { ok: false, reason: 'insufficient_gold' };
  }

  const backpack = sheet.backpackItems ?? [];
  const existingIdx = backpack.findIndex(
    (entry) => entry.name.trim().toLowerCase() === name.toLowerCase()
  );

  let nextBackpack: CharacterBackpackItem[];
  if (existingIdx >= 0) {
    nextBackpack = backpack.map((entry, index) =>
      index === existingIdx
        ? { ...entry, qty: entry.qty + qty }
        : entry
    );
  } else {
    nextBackpack = [
      ...backpack,
      {
        id: crypto.randomUUID(),
        catalogId: item.catalogId,
        name,
        category: item.category,
        attribute: item.attribute,
        qty,
        price: item.basePrice ?? safePrice(unitPrice),
        effect: item.effect,
        isCustom: Boolean(item.isCustom),
        isMagic: Boolean(item.isMagic),
        twoHanded: Boolean(item.twoHanded),
        res: item.res,
        defBonus: item.defBonus,
        magicDefBonus: item.magicDefBonus,
        magicResBonus: item.magicResBonus,
      },
    ];
  }

  return {
    ok: true,
    sheet: {
      ...sheet,
      gold: sheet.gold - total,
      backpackItems: nextBackpack,
    },
    total,
  };
}

function equipmentPatchForSale(
  sheet: Character,
  item: CharacterBackpackItem
): Partial<Character> {
  const patch: Partial<Character> = {};
  if (sheet.weaponMain === item.name) {
    patch.weaponMain = '';
    if (sheet.weaponSec === 'Ocupada (Arma de 2 Mãos)') {
      patch.weaponSec = '';
    }
  }
  if (sheet.weaponSec === item.name) {
    patch.weaponSec = '';
  }
  if (sheet.armorDesc === item.name) {
    patch.armorDesc = '';
    patch.armorRes = 0;
    patch.armorDefBonus = 0;
    patch.armorMagicDefBonus = 0;
    patch.armorMagicResBonus = 0;
  }
  if (sheet.shieldDesc === item.name) {
    patch.shieldDesc = '';
    patch.shieldBonus = 0;
    patch.shieldResBonus = 0;
    patch.shieldMagicDefBonus = 0;
    patch.shieldMagicResBonus = 0;
  }
  return patch;
}

/** Vende um stack da mochila e soma o ouro à ficha (função pura). */
export function sellItemFromSheet(
  sheet: Character,
  backpackItemId: string,
  unitPrice: number,
  qty = 1
): SellSheetResult {
  if (!Number.isInteger(qty) || qty < 1) {
    return { ok: false, reason: 'invalid_qty' };
  }
  const backpack = sheet.backpackItems ?? [];
  const index = backpack.findIndex((entry) => entry.id === backpackItemId);
  if (index < 0) return { ok: false, reason: 'not_found' };

  const current = backpack[index];
  if (qty > current.qty) {
    return { ok: false, reason: 'insufficient_qty' };
  }

  const total = safePrice(unitPrice) * qty;
  const remaining = current.qty - qty;
  const nextBackpack =
    remaining <= 0
      ? backpack.filter((_, entryIndex) => entryIndex !== index)
      : backpack.map((entry, entryIndex) =>
          entryIndex === index ? { ...entry, qty: remaining } : entry
        );

  const equipmentPatch =
    remaining <= 0 ? equipmentPatchForSale(sheet, current) : {};

  return {
    ok: true,
    sheet: {
      ...sheet,
      ...equipmentPatch,
      gold: sheet.gold + total,
      backpackItems: nextBackpack,
    },
    total,
  };
}

export function readLocalCharacter(characterId: string): Character | null {
  return readSheets().find((sheet) => sheet.id === characterId) ?? null;
}

export function buyOnLocalSheet(
  characterId: string,
  item: SheetShopItemInput,
  unitPrice: number,
  qty = 1
): LocalBuyResult {
  const sheets = readSheets();
  const index = sheets.findIndex((sheet) => sheet.id === characterId);
  if (index < 0) return { ok: false, reason: 'sheet_not_found' };

  const result = buyItemOnSheet(sheets[index], item, unitPrice, qty);
  if (!result.ok) return result;

  persistSheets(
    sheets.map((sheet, sheetIndex) =>
      sheetIndex === index ? result.sheet : sheet
    )
  );
  return result;
}

export function sellOnLocalSheet(
  characterId: string,
  backpackItemId: string,
  unitPrice: number,
  qty = 1
): LocalSellResult {
  const sheets = readSheets();
  const index = sheets.findIndex((sheet) => sheet.id === characterId);
  if (index < 0) return { ok: false, reason: 'sheet_not_found' };

  const result = sellItemFromSheet(
    sheets[index],
    backpackItemId,
    unitPrice,
    qty
  );
  if (!result.ok) return result;

  persistSheets(
    sheets.map((sheet, sheetIndex) =>
      sheetIndex === index ? result.sheet : sheet
    )
  );
  return result;
}
