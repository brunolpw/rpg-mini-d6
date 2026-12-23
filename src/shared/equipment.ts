import { ARMORS, CLASSES, SHIELDS_AND_FOCI } from '../data/gameData';
import { OFFICIAL_ITEMS } from '../data/itemsData';
import {
  calculatePhysicalDefense,
  type DefenseAttribute,
} from './rules';

export interface EquipmentLookupItem {
  name?: unknown;
  category?: unknown;
  attribute?: unknown;
  res?: unknown;
  defBonus?: unknown;
  magicDefBonus?: unknown;
  magicResBonus?: unknown;
}

export interface EquippedBonuses {
  attribute?: string;
  res: number;
  defBonus: number;
  magicDefBonus: number;
  magicResBonus: number;
}

export interface SheetDefenseSummary {
  attribute: DefenseAttribute;
  base: number;
  external: number;
  defense: number;
  magicDefense: number;
}

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizedName(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function matchingBackpackItem(
  description: unknown,
  categories: string[],
  backpackItems: unknown
): EquipmentLookupItem | undefined {
  const name = normalizedName(description);
  if (!name || !Array.isArray(backpackItems)) return undefined;
  return (backpackItems as EquipmentLookupItem[]).find(
    (item) =>
      item &&
      typeof item.name === 'string' &&
      categories.includes(String(item.category ?? '')) &&
      normalizedName(item.name) === name
  );
}

export function findArmorBonuses(
  armorDesc: unknown,
  backpackItems?: unknown
): EquippedBonuses | null {
  const name = normalizedName(armorDesc);
  if (!name) return null;
  const backpack = matchingBackpackItem(armorDesc, ['armadura'], backpackItems);
  const catalog = OFFICIAL_ITEMS.find(
    (item) =>
      item.category === 'armadura' && normalizedName(item.name) === name
  );
  const preset = ARMORS.find((armor) => normalizedName(armor.label) === name);
  if (!backpack && !catalog && !preset) return null;

  return {
    attribute:
      typeof backpack?.attribute === 'string'
        ? backpack.attribute
        : catalog?.attribute ?? preset?.attribute,
    res: Math.max(
      0,
      toNumber(backpack?.res ?? catalog?.res ?? preset?.res)
    ),
    defBonus: toNumber(
      backpack?.defBonus ?? catalog?.defBonus ?? preset?.defBonus
    ),
    magicDefBonus: Math.max(
      0,
      toNumber(
        backpack?.magicDefBonus ??
          catalog?.magicDefBonus ??
          preset?.magicDefBonus
      )
    ),
    magicResBonus: Math.max(
      0,
      toNumber(
        backpack?.magicResBonus ??
          catalog?.magicResBonus ??
          preset?.magicResBonus
      )
    ),
  };
}

export function findShieldBonuses(
  shieldDesc: unknown,
  backpackItems?: unknown
): EquippedBonuses | null {
  const name = normalizedName(shieldDesc);
  if (!name) return null;
  const backpack = matchingBackpackItem(
    shieldDesc,
    ['escudo', 'foco'],
    backpackItems
  );
  const catalog = OFFICIAL_ITEMS.find(
    (item) =>
      (item.category === 'escudo' || item.category === 'foco') &&
      normalizedName(item.name) === name
  );
  const preset = SHIELDS_AND_FOCI.find(
    (entry) => normalizedName(entry.label) === name
  );
  if (!backpack && !catalog && !preset) return null;

  return {
    res: Math.max(
      0,
      toNumber(backpack?.res ?? catalog?.res ?? preset?.res)
    ),
    defBonus: toNumber(
      backpack?.defBonus ?? catalog?.defBonus ?? preset?.defBonus
    ),
    magicDefBonus: Math.max(
      0,
      toNumber(
        backpack?.magicDefBonus ??
          catalog?.magicDefBonus ??
          preset?.magicDefBonus
      )
    ),
    magicResBonus: Math.max(
      0,
      toNumber(
        backpack?.magicResBonus ??
          catalog?.magicResBonus ??
          preset?.magicResBonus
      )
    ),
  };
}

/**
 * Calcula Defesa Física (respeitando o atributo de defesa da classe e a
 * restrição de armadura de Corpo) e Defesa Mágica (incluindo os bônus
 * estruturados de armadura, escudo/foco e extras) para resumos e prévias.
 */
export function computeSheetDefenses(sheet: unknown): SheetDefenseSummary {
  const data = (
    sheet && typeof sheet === 'object' ? sheet : {}
  ) as Record<string, unknown>;
  const armor = findArmorBonuses(data.armorDesc, data.backpackItems);
  const shield = findShieldBonuses(data.shieldDesc, data.backpackItems);
  const classId = typeof data.classId === 'string' ? data.classId : '';
  const primaryAttr =
    CLASSES.find((cls) => cls.id === classId)?.primaryAttr ?? 'corpo';

  const armorDefBonus =
    data.armorDefBonus === undefined
      ? armor?.defBonus ?? 0
      : toNumber(data.armorDefBonus);
  const shieldBonus =
    data.shieldBonus === undefined
      ? shield?.defBonus ?? 0
      : toNumber(data.shieldBonus);
  const defenseBonus = toNumber(data.defenseBonus);
  const external = armorDefBonus + shieldBonus + defenseBonus;

  const physical = calculatePhysicalDefense(
    primaryAttr,
    toNumber(data.corpo),
    toNumber(data.mente),
    external,
    armor?.attribute
  );

  const armorMagicDefBonus =
    data.armorMagicDefBonus === undefined
      ? armor?.magicDefBonus ?? 0
      : Math.max(0, toNumber(data.armorMagicDefBonus));
  const shieldMagicDefBonus =
    data.shieldMagicDefBonus === undefined
      ? shield?.magicDefBonus ?? 0
      : Math.max(0, toNumber(data.shieldMagicDefBonus));
  const extraMagicDefense = Math.max(0, toNumber(data.magicDefenseBonus));

  return {
    attribute: physical.attribute,
    base: physical.base,
    external,
    defense: physical.total,
    magicDefense:
      10 +
      toNumber(data.espirito) +
      armorMagicDefBonus +
      shieldMagicDefBonus +
      extraMagicDefense,
  };
}
