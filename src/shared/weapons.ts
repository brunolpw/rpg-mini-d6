import { OFFICIAL_ITEMS } from '../data/itemsData';

export type WeaponAttributeKey = 'corpo' | 'mente' | 'espirito';

export interface AttributeTotals {
  corpo: number;
  mente: number;
  espirito: number;
}

export interface WeaponLike {
  name?: unknown;
  category?: unknown;
  attribute?: unknown;
  twoHanded?: unknown;
}

export interface WeaponInfo {
  attribute?: string;
  twoHanded: boolean;
}

export interface WeaponAttackProfile {
  attribute: WeaponAttributeKey;
  label: string;
  total: number;
  twoHanded: boolean;
}

const ATTRIBUTE_LABELS: Record<WeaponAttributeKey, string> = {
  corpo: 'Corpo',
  mente: 'Mente',
  espirito: 'Espírito',
};

function stripTwoHandedSuffix(value: string): string {
  return value.trim().replace(/\s*\[2 Mãos\]$/i, '').trim();
}

function baseWeaponName(value: string): string {
  const clean = stripTwoHandedSuffix(value);
  const parenthesis = clean.indexOf(' (');
  return (parenthesis >= 0 ? clean.slice(0, parenthesis) : clean).trim();
}

function matchesWeaponName(itemName: string, query: string): boolean {
  const item = itemName.trim().toLowerCase();
  const clean = stripTwoHandedSuffix(query).toLowerCase();
  const base = baseWeaponName(query).toLowerCase();
  return item === clean || item === base;
}

/**
 * Descobre atributo e mãos de uma arma equipada, aceitando o nome do item
 * (mochila/catálogo) ou labels legados dos presets com sufixo.
 */
export function resolveWeaponInfo(
  name: string,
  backpackItems?: unknown
): WeaponInfo | null {
  const raw = typeof name === 'string' ? name.trim() : '';
  if (!raw || raw === 'Ocupada (Arma de 2 Mãos)') return null;

  const backpack = Array.isArray(backpackItems)
    ? (backpackItems as WeaponLike[]).find(
        (item) =>
          item &&
          String(item.category ?? '') === 'arma' &&
          typeof item.name === 'string' &&
          matchesWeaponName(item.name, raw)
      )
    : undefined;
  if (backpack) {
    return {
      attribute:
        typeof backpack.attribute === 'string' ? backpack.attribute : undefined,
      twoHanded: Boolean(backpack.twoHanded) || /\[2 Mãos\]$/i.test(raw),
    };
  }

  const catalog = OFFICIAL_ITEMS.find(
    (item) =>
      item.category === 'arma' && matchesWeaponName(item.name, raw)
  );
  if (catalog) {
    return {
      attribute: catalog.attribute,
      twoHanded: Boolean(catalog.isTwoHanded) || /\[2 Mãos\]$/i.test(raw),
    };
  }

  return {
    attribute: undefined,
    twoHanded: /\[2 Mãos\]$/i.test(raw),
  };
}

export function chooseWeaponAttribute(
  attribute: string | undefined,
  totals: AttributeTotals
): { attribute: WeaponAttributeKey; label: string; total: number } {
  const parts = String(attribute ?? 'corpo')
    .split('/')
    .map((part) => part.trim().toLowerCase());
  const validChoices = parts.filter(
    (part): part is WeaponAttributeKey =>
      part === 'corpo' || part === 'mente' || part === 'espirito'
  );
  const choices: WeaponAttributeKey[] =
    validChoices.length > 0 ? validChoices : ['corpo'];
  let best: WeaponAttributeKey = choices[0];
  for (const choice of choices.slice(1)) {
    if (Number(totals[choice] ?? 0) > Number(totals[best] ?? 0)) best = choice;
  }
  return {
    attribute: best,
    label: ATTRIBUTE_LABELS[best],
    total: Number(totals[best] ?? 0),
  };
}

export function weaponAttackProfile(
  name: string,
  backpackItems: unknown,
  totals: AttributeTotals
): WeaponAttackProfile {
  const info = resolveWeaponInfo(name, backpackItems);
  return {
    ...chooseWeaponAttribute(info?.attribute, totals),
    twoHanded: Boolean(info?.twoHanded),
  };
}

export function isTwoHandedWeapon(
  name: string,
  backpackItems?: unknown
): boolean {
  return Boolean(resolveWeaponInfo(name, backpackItems)?.twoHanded);
}
