import { CLASSES } from '../../data/gameData';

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

export type DamageType =
  | 'fisico'
  | 'elemental'
  | 'mistico'
  | 'psiquico'
  | 'radiante';

export function calculateDamage(
  incoming: number,
  type: DamageType,
  armorRes: number,
  magicRes: number
): { final: number; minimum: number; reduction: number } {
  if (incoming <= 0) {
    return { final: 0, minimum: 0, reduction: 0 };
  }
  const minimum = Math.max(1, Math.floor(incoming / 3));
  const reduction =
    type === 'fisico'
      ? armorRes
      : type === 'psiquico' || type === 'radiante'
        ? Math.floor(magicRes / 2)
        : magicRes;
  return {
    final: Math.max(minimum, incoming - reduction),
    minimum,
    reduction,
  };
}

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
  equippedSlot?: 'weaponMain' | 'weaponSec' | 'armor' | 'shield';
}

export interface Character {
  id: string;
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
  armorRes: number;
  magicRes?: number;
  defenseBonus?: number;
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
    return {
      id: item.id || crypto.randomUUID(),
      name: item.name || 'Item',
      category: item.category || 'utilitario',
      qty: Math.max(1, Number(item.qty) || 1),
      price: item.price,
      effect: item.effect,
      isCustom: Boolean(item.isCustom),
      isMagic: Boolean(item.isMagic),
      twoHanded: Boolean(item.twoHanded),
      res: item.res,
      defBonus: item.defBonus,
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
  return {
    ...createEmptyCharacter(),
    ...raw,
    id: raw?.id || crypto.randomUUID(),
    backpackItems: normalizeBackpackItems(raw?.backpackItems),
    conditions: normalizeConditions(raw?.conditions, raw?.condition),
    concentration: raw?.concentration ?? null,
    round: Math.max(1, Number(raw?.round) || 1),
    magicRes: Math.max(0, Number(raw?.magicRes) || 0),
    defenseBonus: Number(raw?.defenseBonus) || 0,
    magicDefenseBonus: Number(raw?.magicDefenseBonus) || 0,
  };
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
    pvCurrent: 9,
    pvMax: 9,
    ppCurrent: 4,
    ppMax: 4,
    shieldBonus: 0,
    armorRes: 0,
    magicRes: 0,
    defenseBonus: 0,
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
