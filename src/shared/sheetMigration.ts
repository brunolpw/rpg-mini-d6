import { CLASSES, RACES } from '../data/gameData';
import { OFFICIAL_ITEMS, type GameItem } from '../data/itemsData';
import { findArmorBonuses, findShieldBonuses } from './equipment';
import { CREATION_PP_BONUS, CREATION_PV_BONUS } from './rules';

/**
 * Versão do schema/regras aplicada às fichas salvas.
 * Sempre que uma mudança de regra alterar campos persistidos, incremente esta
 * versão e adicione a migração correspondente em `migrateCharacterSheet`.
 */
export const SHEET_VERSION = 2;

type SheetRecord = Record<string, any>;

function asRecord(value: unknown): SheetRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as SheetRecord)
    : null;
}

function normalizedName(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function baseName(value: string): string {
  const clean = value.trim().replace(/\s*\[2 Mãos\]$/i, '').trim();
  const parenthesis = clean.indexOf(' (');
  return (parenthesis >= 0 ? clean.slice(0, parenthesis) : clean).trim();
}

function matchesName(itemName: string, query: string): boolean {
  const name = normalizedName(itemName);
  return name === normalizedName(query) || name === normalizedName(baseName(query));
}

function officialItemForBackpack(item: SheetRecord): GameItem | undefined {
  if (item.isCustom) return undefined;
  if (typeof item.catalogId === 'string' && item.catalogId) {
    const byId = OFFICIAL_ITEMS.find((entry) => entry.id === item.catalogId);
    if (byId) return byId;
  }
  const name = normalizedName(item.name);
  if (!name) return undefined;
  const matches = OFFICIAL_ITEMS.filter(
    (entry) => normalizedName(entry.name) === name
  );
  const category = typeof item.category === 'string' ? item.category : '';
  return matches.find((entry) => entry.category === category) ?? matches[0];
}

function migrateBackpackItems(rawItems: unknown): unknown {
  if (!Array.isArray(rawItems)) return rawItems;
  return rawItems.map((entry) => {
    const item = asRecord(entry);
    if (!item) return entry;
    const official = officialItemForBackpack(item);
    if (!official) return entry;
    return {
      ...item,
      catalogId: official.id,
      name: official.name,
      category: official.category,
      attribute: official.attribute,
      price: official.price,
      effect: official.effect,
      isCustom: false,
      isMagic: Boolean(official.isMagic),
      twoHanded: Boolean(official.isTwoHanded),
      res: official.res,
      defBonus: official.defBonus,
      magicDefBonus: official.magicDefBonus,
      magicResBonus: official.magicResBonus,
    };
  });
}

function canonicalItemName(value: unknown, categories: string[]): unknown {
  if (typeof value !== 'string' || !value.trim()) return value;
  const official = OFFICIAL_ITEMS.find(
    (entry) =>
      categories.includes(entry.category) && matchesName(entry.name, value)
  );
  return official ? official.name : value;
}

function canonicalWeaponName(value: unknown): unknown {
  if (typeof value !== 'string' || !value.trim()) return value;
  if (value.trim() === 'Ocupada (Arma de 2 Mãos)') return value;
  const official = OFFICIAL_ITEMS.find(
    (entry) => entry.category === 'arma' && matchesName(entry.name, value)
  );
  return official ? official.name : value;
}

function raceBonusFor(
  sheet: SheetRecord
): { corpo: number; mente: number; espirito: number } {
  const raceId = typeof sheet.raceId === 'string' ? sheet.raceId : 'humano';
  const race = RACES.find((entry) => entry.id === raceId) ?? RACES[0];
  if (raceId === 'humano') {
    const attr =
      sheet.humanBonusAttr === 'mente' || sheet.humanBonusAttr === 'espirito'
        ? sheet.humanBonusAttr
        : 'corpo';
    return {
      corpo: attr === 'corpo' ? 1 : 0,
      mente: attr === 'mente' ? 1 : 0,
      espirito: attr === 'espirito' ? 1 : 0,
    };
  }
  return { ...race.bonus };
}

function recomputeResourceMax(
  rawMax: unknown,
  attrTotal: number,
  diceCount: number,
  classBonus: number,
  creationBonus: number
): number {
  const stored = Number(rawMax);
  const inferredDice = stored - attrTotal - classBonus - creationBonus;
  const minDice = diceCount;
  const maxDice = diceCount * 3;
  const diceTotal = Number.isFinite(inferredDice)
    ? Math.min(maxDice, Math.max(minDice, Math.round(inferredDice)))
    : diceCount * 2;
  return Math.max(1, attrTotal + diceTotal + classBonus + creationBonus);
}

function applyV1ToV2(sheet: SheetRecord): SheetRecord {
  const next: SheetRecord = { ...sheet };

  next.backpackItems = migrateBackpackItems(sheet.backpackItems);
  next.weaponMain = canonicalWeaponName(sheet.weaponMain);
  next.weaponSec = canonicalWeaponName(sheet.weaponSec);
  next.armorDesc = canonicalItemName(sheet.armorDesc, ['armadura']);
  next.shieldDesc = canonicalItemName(sheet.shieldDesc, ['escudo', 'foco']);

  const armor = findArmorBonuses(next.armorDesc, next.backpackItems);
  const shield = findShieldBonuses(next.shieldDesc, next.backpackItems);

  next.armorRes = armor?.res ?? 0;
  next.armorDefBonus = armor?.defBonus ?? 0;
  next.armorMagicDefBonus = armor?.magicDefBonus ?? 0;
  next.armorMagicResBonus = armor?.magicResBonus ?? 0;
  next.shieldBonus = shield?.defBonus ?? 0;
  next.shieldResBonus = shield?.res ?? 0;
  next.shieldMagicDefBonus = shield?.magicDefBonus ?? 0;
  next.shieldMagicResBonus = shield?.magicResBonus ?? 0;

  // A migração v4.0 zera os campos manuais antigos (dados de teste) e
  // recalcula tudo o que vem dos equipamentos e das regras atuais.
  next.defenseBonus = 0;
  next.magicDefenseBonus = 0;
  next.magicRes = 0;

  const cls = CLASSES.find((entry) => entry.id === sheet.classId) ?? CLASSES[0];
  const raceBonus = raceBonusFor(sheet);
  const totalCorpo = (Number(sheet.corpo) || 0) + raceBonus.corpo;
  const totalEspirito = (Number(sheet.espirito) || 0) + raceBonus.espirito;

  const pvMax = recomputeResourceMax(
    sheet.pvMax,
    totalCorpo,
    cls.pvDice,
    cls.pvBonus,
    CREATION_PV_BONUS
  );
  const ppMax = recomputeResourceMax(
    sheet.ppMax,
    totalEspirito,
    cls.ppDice,
    cls.ppBonus,
    CREATION_PP_BONUS
  );
  next.pvMax = pvMax;
  next.ppMax = ppMax;

  const pvCurrent = Number(sheet.pvCurrent);
  const ppCurrent = Number(sheet.ppCurrent);
  next.pvCurrent = Number.isFinite(pvCurrent)
    ? Math.min(Math.max(0, Math.round(pvCurrent)), pvMax)
    : pvMax;
  next.ppCurrent = Number.isFinite(ppCurrent)
    ? Math.min(Math.max(0, Math.round(ppCurrent)), ppMax)
    : ppMax;

  next.sheetVersion = SHEET_VERSION;
  return next;
}

/**
 * Migra uma ficha persistida para a versão atual das regras.
 * É idempotente: fichas já na versão atual são devolvidas sem alterações.
 */
export function migrateCharacterSheet(rawSheet: unknown): SheetRecord {
  const sheet = asRecord(rawSheet);
  if (!sheet) return {};

  const rawVersion = Number(sheet.sheetVersion);
  const version =
    Number.isFinite(rawVersion) && rawVersion >= 1
      ? Math.floor(rawVersion)
      : 1;

  if (version > SHEET_VERSION) {
    return { ...sheet };
  }
  if (version === SHEET_VERSION) {
    return { ...sheet, sheetVersion: SHEET_VERSION };
  }

  let current = { ...sheet };
  if (version < 2) {
    current = applyV1ToV2(current);
  }
  current.sheetVersion = SHEET_VERSION;
  return current;
}
