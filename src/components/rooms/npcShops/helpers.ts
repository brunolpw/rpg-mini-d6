import { ApiError } from '../../../api/http';
import type { NpcShopItem } from '../../../api/npcShops';
import type { CharacterBackpackItem } from '../../sheet/model';
import type { SheetShopItemInput } from '../../../utils/sheetShop';
import type { CatalogEntry } from '../../../utils/npcShopCatalog';

export function shopErrorMessage(
  error: unknown,
  fallback = 'Não foi possível falar com as lojas agora.'
): string {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

export function matchShopItemForStack(
  items: NpcShopItem[],
  stack: CharacterBackpackItem
): NpcShopItem | null {
  if (stack.catalogId) {
    const byRef = items.find((item) => item.refId === stack.catalogId);
    if (byRef) return byRef;
  }
  const name = stack.name.trim().toLowerCase();
  return (
    items.find((item) => item.name.trim().toLowerCase() === name) ?? null
  );
}

export function shopItemToSheetInput(
  item: NpcShopItem
): SheetShopItemInput {
  return {
    catalogId: item.refId,
    name: item.name,
    category: item.category,
    attribute: item.attribute,
    basePrice: item.basePrice,
    effect: item.effect,
    isCustom: item.isCustom,
    isMagic: item.isMagic,
    twoHanded: item.twoHanded,
    res: item.res,
    defBonus: item.defBonus,
    magicDefBonus: item.magicDefBonus,
    magicResBonus: item.magicResBonus,
  };
}

export function catalogSourceLabel(entry: CatalogEntry): string {
  if (entry.source === 'official') return 'Oficial';
  if (entry.source === 'custom') return 'Local';
  return entry.authorSignature
    ? `Criação ${entry.authorSignature}`
    : 'Criação';
}
