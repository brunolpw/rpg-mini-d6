import type { RemoteCreation } from '../api/creations';
import type { CharacterBackpackItem } from '../components/sheet/model';
import { persistSheets, readSheets } from './sheetStorage';

const BACKPACK_CATEGORIES = [
  'arma',
  'armadura',
  'escudo',
  'foco',
  'consumivel',
  'utilitario',
] as const;

type BackpackCategory = (typeof BACKPACK_CATEGORIES)[number];

function asCategory(value: unknown): BackpackCategory {
  return BACKPACK_CATEGORIES.includes(value as BackpackCategory)
    ? (value as BackpackCategory)
    : 'utilitario';
}

/**
 * Adiciona a criação importada à mochila do personagem local.
 * A ficha continua sendo a fonte da verdade; o sync normal envia ao servidor.
 */
export function addCreationToBackpack(
  characterId: string,
  creation: RemoteCreation
): boolean {
  const data = (creation.data ?? {}) as Record<string, unknown>;
  const sheets = readSheets();
  if (!sheets.some((sheet) => sheet.id === characterId)) return false;

  const item: CharacterBackpackItem = {
    id: crypto.randomUUID(),
    catalogId: creation.id,
    name: creation.name,
    category: asCategory(data.category),
    attribute:
      typeof data.attribute === 'string'
        ? (data.attribute as CharacterBackpackItem['attribute'])
        : undefined,
    qty: 1,
    price: Number(data.price) || 0,
    effect: typeof data.effect === 'string' ? data.effect : undefined,
    isCustom: true,
    isMagic: Boolean(data.isMagic),
    twoHanded: Boolean(data.isTwoHanded),
    res: typeof data.res === 'number' ? data.res : undefined,
    defBonus: typeof data.defBonus === 'number' ? data.defBonus : undefined,
    magicDefBonus:
      typeof data.magicDefBonus === 'number' ? data.magicDefBonus : undefined,
    magicResBonus:
      typeof data.magicResBonus === 'number' ? data.magicResBonus : undefined,
  };

  const next = sheets.map((sheet) =>
    sheet.id === characterId
      ? { ...sheet, backpackItems: [item, ...(sheet.backpackItems ?? [])] }
      : sheet
  );

  persistSheets(next);
  return true;
}
