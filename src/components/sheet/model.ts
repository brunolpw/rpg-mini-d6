import { CLASSES } from '../../data/gameData';
import { OFFICIAL_ITEMS } from '../../data/itemsData';
import { findArmorBonuses, findShieldBonuses } from '../../shared/equipment';
import { calculateDamage, type DamageType } from '../../shared/damage';
import {
  SHEET_VERSION,
  migrateCharacterSheet,
} from '../../shared/sheetMigration';

export { calculateDamage, SHEET_VERSION };
export type { DamageType };

export interface PowerSlot {
  name: string;
  level: 1 | 2 | 3;
  pp: string;
  notes: string;
}

export const CONDITION_OPTIONS = [
  'Agarrado',
  'Amedrontado',
  'Atordoado',
  'Caído',
  'Cego',
  'Congelado',
  'Eletrocutado',
  'Enfeitiçado',
  'Envenenado',
  'Impedido',
  'Incapacitado',
  'Inconsciente',
  'Invisível',
  'Paralisado',
  'Petrificado',
  'Surdo',
];

export const DAMAGE_STATUS_OPTIONS = [
  'Em Chamas',
  'Sangrando',
  'Intoxicado',
  'Sufocando',
];

export interface CharacterCondition {
  id: string;
  name: string;
  duration: string;
  suppressed: boolean;
  note?: string;
  remaining?: number;
}

export interface ConcentrationEffect {
  name: string;
  note?: string;
}

export interface CharacterBackpackItem {
  id: string;
  catalogId?: string;
  name: string;
  category: 'arma' | 'armadura' | 'escudo' | 'foco' | 'consumivel' | 'utilitario';
  attribute?: 'corpo' | 'mente' | 'espirito' | 'corpo/mente' | 'corpo/espirito' | 'geral';
  qty: number;
  price?: number;
  effect?: string;
  isCustom?: boolean;
  isMagic?: boolean;
  twoHanded?: boolean;
  res?: number;
  defBonus?: number;
  magicDefBonus?: number;
  magicResBonus?: number;
  equippedSlot?: 'weaponMain' | 'weaponSec' | 'armor' | 'shield';
}

export interface Character {
  id: string;
  /** Versão do schema/regras da ficha; ausente = v1 (legado). */
  sheetVersion?: number;
  name: string;
  raceId: string;
  humanBonusAttr?: 'corpo' | 'mente' | 'espirito';
  /** Campo legado mantido apenas para importar fichas antigas. O Elfo não recebe mais +1 atributo. */
  elfBonusAttr?: 'mente' | 'espirito';
  classId: string;
  level: number;
  xp: number;
  gold: number;
  corpo: number;
  mente: number;
  espirito: number;
  pvCurrent: number;
  pvMax: number;
  ppCurrent: number;
  ppMax: number;
  shieldBonus: number;
  shieldResBonus?: number;
  armorRes: number;
  magicRes?: number;
  defenseBonus?: number;
  /** Bônus de Defesa Física concedido pela armadura equipada. */
  armorDefBonus?: number;
  /** Bônus de Defesa Mágica concedido pela armadura equipada. */
  armorMagicDefBonus?: number;
  /** Bônus de Resistência Mágica concedido pela armadura equipada. */
  armorMagicResBonus?: number;
  /** Bônus de Defesa Mágica concedido pelo escudo/foco equipado. */
  shieldMagicDefBonus?: number;
  /** Bônus de Resistência Mágica concedido pelo escudo/foco equipado. */
  shieldMagicResBonus?: number;
  magicDefenseBonus?: number;
  movement: number;
  initiativeBonus: number;
  round?: number;
  /** Campo legado: fichas antigas guardavam apenas uma condição em texto. */
  condition?: string;
  conditions?: CharacterCondition[];
  concentration?: ConcentrationEffect | null;
  deathSuccesses: number;
  deathFailures: number;
  weaponMain: string;
  weaponSec: string;
  armorDesc: string;
  shieldDesc: string;
  backpack: string;
  backpackItems?: CharacterBackpackItem[];
  notes: string;
  powers: PowerSlot[];
  isLocked?: boolean;
}

export const STORAGE_KEY = 'mini-d6-sheets-v1';

function normalizeBackpackItems(rawItems: any[]): CharacterBackpackItem[] {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.map((item) => {
    if (typeof item === 'string') {
      return {
        id: crypto.randomUUID(),
        name: item,
        category: 'utilitario',
        qty: 1,
      };
    }
    const catalog = item.isCustom
      ? undefined
      : OFFICIAL_ITEMS.find(
          (official) =>
            official.name.trim().toLowerCase() ===
              String(item.name || '').trim().toLowerCase() &&
            (!item.category || official.category === item.category)
        );
    return {
      id: item.id || crypto.randomUUID(),
      catalogId: item.catalogId ?? catalog?.id,
      name: item.name || 'Item',
      category: item.category || catalog?.category || 'utilitario',
      attribute: item.attribute ?? catalog?.attribute,
      qty: Math.max(1, Number(item.qty) || 1),
      price: item.price,
      effect: item.effect,
      isCustom: Boolean(item.isCustom),
      isMagic: Boolean(item.isMagic),
      twoHanded: item.twoHanded ?? catalog?.isTwoHanded,
      res: item.res ?? catalog?.res,
      defBonus: item.defBonus ?? catalog?.defBonus,
      magicDefBonus: item.magicDefBonus ?? catalog?.magicDefBonus,
      magicResBonus: item.magicResBonus ?? catalog?.magicResBonus,
      equippedSlot: item.equippedSlot,
    };
  });
}

function normalizeConditions(
  rawConditions: any,
  legacyCondition?: string
): CharacterCondition[] {
  if (Array.isArray(rawConditions)) {
    return rawConditions
      .filter((c) => c && typeof c.name === 'string' && c.name.trim())
      .map((c) => ({
        id: c.id || crypto.randomUUID(),
        name: c.name.trim(),
        duration: typeof c.duration === 'string' ? c.duration : '',
        suppressed: Boolean(c.suppressed),
        note: typeof c.note === 'string' ? c.note : undefined,
        remaining:
          typeof c.remaining === 'number' && Number.isFinite(c.remaining)
            ? Math.max(0, Math.round(c.remaining))
            : undefined,
      }));
  }
  if (
    legacyCondition &&
    legacyCondition.trim() &&
    legacyCondition !== 'Normal / Acordado'
  ) {
    return [
      {
        id: crypto.randomUUID(),
        name:
          legacyCondition.trim() === 'Caído (0 PV)'
            ? 'Caído'
            : legacyCondition.trim(),
        duration: '',
        suppressed: false,
      },
    ];
  }
  return [];
}

export function normalizeCharacter(raw: any): Character {
  const rawSheet = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const rawVersion = Number(rawSheet.sheetVersion);
  const initialVersion =
    Number.isFinite(rawVersion) && rawVersion >= 1
      ? Math.floor(rawVersion)
      : 1;
  const backpackItems = normalizeBackpackItems(rawSheet.backpackItems as any[]);
  const armor = findArmorBonuses(rawSheet.armorDesc, backpackItems);
  const shield = findShieldBonuses(rawSheet.shieldDesc, backpackItems);
  const hasRaw = (key: string): boolean =>
    rawSheet[key] !== undefined && rawSheet[key] !== null;
  const nonNegative = (value: unknown): number =>
    Math.max(0, Number(value) || 0);

  const normalized: Record<string, unknown> = {
    ...createEmptyCharacter(),
    ...raw,
    sheetVersion: initialVersion,
    id: raw?.id || crypto.randomUUID(),
    backpackItems,
    conditions: normalizeConditions(raw?.conditions, raw?.condition),
    concentration: raw?.concentration ?? null,
    round: Math.max(1, Number(raw?.round) || 1),
    armorRes: hasRaw('armorRes')
      ? nonNegative(rawSheet.armorRes)
      : armor?.res ?? 0,
    armorDefBonus: hasRaw('armorDefBonus')
      ? nonNegative(rawSheet.armorDefBonus)
      : armor?.defBonus ?? 0,
    armorMagicDefBonus: hasRaw('armorMagicDefBonus')
      ? nonNegative(rawSheet.armorMagicDefBonus)
      : armor?.magicDefBonus ?? 0,
    armorMagicResBonus: hasRaw('armorMagicResBonus')
      ? nonNegative(rawSheet.armorMagicResBonus)
      : armor?.magicResBonus ?? 0,
    shieldBonus: hasRaw('shieldBonus')
      ? Number(rawSheet.shieldBonus) || 0
      : shield?.defBonus ?? 0,
    shieldResBonus: hasRaw('shieldResBonus')
      ? nonNegative(rawSheet.shieldResBonus)
      : shield?.res ?? 0,
    shieldMagicDefBonus: hasRaw('shieldMagicDefBonus')
      ? nonNegative(rawSheet.shieldMagicDefBonus)
      : shield?.magicDefBonus ?? 0,
    shieldMagicResBonus: hasRaw('shieldMagicResBonus')
      ? nonNegative(rawSheet.shieldMagicResBonus)
      : shield?.magicResBonus ?? 0,
    magicRes: nonNegative(rawSheet.magicRes),
    defenseBonus: Number(rawSheet.defenseBonus) || 0,
    magicDefenseBonus: Number(rawSheet.magicDefenseBonus) || 0,
  };

  return migrateCharacterSheet(normalized) as Character;
}

export function getInitialPowersCount(classId: string, raceId: string): number {
  const cls = CLASSES.find((c) => c.id === classId);
  const base = cls?.initialPowers ?? 2;
  const raceBonus = raceId === 'elfo' ? 1 : 0;
  return base + raceBonus;
}

export function createEmptyCharacter(): Character {
  const initialClassId = 'guerreiro';
  const initialRaceId = 'humano';
  const slotCount = getInitialPowersCount(initialClassId, initialRaceId);

  return {
    id: crypto.randomUUID(),
    sheetVersion: SHEET_VERSION,
    name: 'Novo Aventureiro',
    raceId: initialRaceId,
    humanBonusAttr: 'corpo',
    classId: initialClassId,
    level: 1,
    xp: 0,
    gold: 100,
    corpo: 5,
    mente: 5,
    espirito: 2,
    pvCurrent: 14,
    pvMax: 14,
    ppCurrent: 9,
    ppMax: 9,
    shieldBonus: 0,
    shieldResBonus: 0,
    armorRes: 0,
    magicRes: 0,
    defenseBonus: 0,
    armorDefBonus: 0,
    armorMagicDefBonus: 0,
    armorMagicResBonus: 0,
    shieldMagicDefBonus: 0,
    shieldMagicResBonus: 0,
    magicDefenseBonus: 0,
    movement: 5,
    initiativeBonus: 0,
    round: 1,
    conditions: [],
    concentration: null,
    deathSuccesses: 0,
    deathFailures: 0,
    weaponMain: '',
    weaponSec: '',
    armorDesc: '',
    shieldDesc: '',
    backpack: '',
    backpackItems: [],
    notes: '',
    powers: Array.from({ length: slotCount }, () => ({
      name: '',
      level: 1,
      pp: '0',
      notes: '',
    })),
    isLocked: false,
  };
}
