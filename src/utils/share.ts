import LZString from 'lz-string';
import { CLASSES, RACES } from '../data/gameData';
import { getMonsterTier, type CustomMonster } from '../data/monsterData';
import { migrateCharacterSheet } from '../shared/sheetMigration';
import type {
  Character,
  CharacterCondition,
  ConcentrationEffect,
  PowerSlot,
} from '../components/CharacterSheet';

export type ShareKind = 'monster' | 'sheet';

export interface MonsterSharePayload {
  v: 1;
  kind: 'monster';
  data: CustomMonster;
}

export interface SheetSharePayload {
  v: 1;
  kind: 'sheet';
  data: Character;
}

export type SharePayload = MonsterSharePayload | SheetSharePayload;

export interface SharePreview {
  kind: ShareKind;
  name: string;
  subtitle: string;
  details: string[];
}

export interface ShareHashResult {
  payload: SharePayload | null;
  error: string;
}

const SHARE_HASH_PREFIX = '#share=';
const MAX_DECODED_LENGTH = 200_000;
const MAX_NAME_LENGTH = 120;
const MAX_TEXT_LENGTH = 20_000;
const MAX_POWERS = 40;
const MAX_CONDITIONS = 40;
const MAX_BACKPACK_ITEMS = 200;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeString(value: unknown, maxLength = MAX_TEXT_LENGTH): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function safeNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function safeInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  return Math.round(safeNumber(value, min, max, fallback));
}

function sanitizePowers(raw: unknown): PowerSlot[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_POWERS).map((power) => {
    const item = isObject(power) ? power : {};
    return {
      name: safeString(item.name, MAX_NAME_LENGTH),
      level:
        item.level === 2 || item.level === 3
          ? item.level
          : (1 as 1 | 2 | 3),
      pp: safeString(item.pp, 12) || '0',
      notes: safeString(item.notes, 2_000),
    };
  });
}

function sanitizeConditions(raw: unknown): CharacterCondition[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_CONDITIONS).map((condition) => {
    const item = isObject(condition) ? condition : {};
    return {
      id:
        typeof item.id === 'string' && item.id
          ? item.id
          : crypto.randomUUID(),
      name: safeString(item.name, MAX_NAME_LENGTH),
      duration: safeString(item.duration, 120),
      suppressed: Boolean(item.suppressed),
      note: safeString(item.note, 1_000) || undefined,
      remaining:
        typeof item.remaining === 'number' && Number.isFinite(item.remaining)
          ? Math.max(0, Math.round(item.remaining))
          : undefined,
    };
  });
}

function sanitizeConcentration(raw: unknown): ConcentrationEffect | null {
  if (!isObject(raw)) return null;
  const name = safeString(raw.name, MAX_NAME_LENGTH);
  if (!name) return null;
  return { name, note: safeString(raw.note, 1_000) || undefined };
}

function sanitizeMonster(raw: Record<string, unknown>): CustomMonster {
  const attackAttr =
    raw.attackAttr === 'mente' || raw.attackAttr === 'espirito'
      ? raw.attackAttr
      : 'corpo';
  const range =
    raw.range === 'curta' || raw.range === 'media' || raw.range === 'longa'
      ? raw.range
      : 'corpo';

  return {
    id: crypto.randomUUID(),
    name: safeString(raw.name, MAX_NAME_LENGTH),
    type: safeString(raw.type, 80) || 'Aberração',
    tierId: getMonsterTier(safeString(raw.tierId, 20) || 'n1').id,
    level: safeInt(raw.level, 1, 15, 1),
    role: raw.role === 'chefe' ? 'chefe' : 'comum',
    corpo: safeInt(raw.corpo, 0, 100, 7),
    mente: safeInt(raw.mente, 0, 100, 7),
    espirito: safeInt(raw.espirito, 0, 100, 7),
    pv: safeInt(raw.pv, 1, 10_000, 12),
    def: safeInt(raw.def, 0, 100, 10),
    mag: safeInt(raw.mag, 0, 100, 11),
    res: safeInt(raw.res, 0, 100, 2),
    atk: safeString(raw.atk, 120),
    xp: safeInt(raw.xp, 0, 10_000, 2),
    attackAttr,
    range,
    multiattack: safeInt(raw.multiattack, 1, 10, 1),
    description: safeString(raw.description),
    special: safeString(raw.special),
    loot: safeString(raw.loot, 2_000),
    notes: safeString(raw.notes, 4_000),
    createdAt: new Date().toISOString(),
  };
}

function sanitizeSheet(raw: Record<string, unknown>): Character {
  const rawRaceId = safeString(raw.raceId, 40);
  const rawClassId = safeString(raw.classId, 40);
  const data: Record<string, unknown> = {
    id: crypto.randomUUID(),
    sheetVersion: safeInt(raw.sheetVersion, 1, 999, 1),
    name: safeString(raw.name, MAX_NAME_LENGTH),
    raceId: RACES.some((race) => race.id === rawRaceId)
      ? rawRaceId
      : 'humano',
    classId: CLASSES.some((cls) => cls.id === rawClassId)
      ? rawClassId
      : 'guerreiro',
    level: safeInt(raw.level, 1, 99, 1),
    xp: safeInt(raw.xp, 0, 1_000_000, 0),
    gold: safeInt(raw.gold, 0, 1_000_000_000, 100),
    corpo: safeInt(raw.corpo, 0, 100, 5),
    mente: safeInt(raw.mente, 0, 100, 5),
    espirito: safeInt(raw.espirito, 0, 100, 2),
    pvCurrent: safeInt(raw.pvCurrent, 0, 100_000, 14),
    pvMax: safeInt(raw.pvMax, 1, 100_000, 14),
    ppCurrent: safeInt(raw.ppCurrent, 0, 100_000, 9),
    ppMax: safeInt(raw.ppMax, 1, 100_000, 9),
    shieldBonus: safeInt(raw.shieldBonus, -100, 100, 0),
    shieldResBonus: safeInt(raw.shieldResBonus, 0, 100, 0),
    armorRes: safeInt(raw.armorRes, 0, 100, 0),
    magicRes: safeInt(raw.magicRes, 0, 100, 0),
    defenseBonus: safeInt(raw.defenseBonus, 0, 100, 0),
    armorDefBonus: safeInt(raw.armorDefBonus, 0, 100, 0),
    armorMagicDefBonus: safeInt(raw.armorMagicDefBonus, 0, 100, 0),
    armorMagicResBonus: safeInt(raw.armorMagicResBonus, 0, 100, 0),
    shieldMagicDefBonus: safeInt(raw.shieldMagicDefBonus, 0, 100, 0),
    shieldMagicResBonus: safeInt(raw.shieldMagicResBonus, 0, 100, 0),
    magicDefenseBonus: safeInt(raw.magicDefenseBonus, 0, 100, 0),
    movement: safeInt(raw.movement, 0, 100, 5),
    initiativeBonus: safeInt(raw.initiativeBonus, -100, 100, 0),
    round: safeInt(raw.round, 1, 1_000_000, 1),
    deathSuccesses: safeInt(raw.deathSuccesses, 0, 3, 0),
    deathFailures: safeInt(raw.deathFailures, 0, 3, 0),
    weaponMain: safeString(raw.weaponMain, MAX_NAME_LENGTH),
    weaponSec: safeString(raw.weaponSec, MAX_NAME_LENGTH),
    armorDesc: safeString(raw.armorDesc, MAX_NAME_LENGTH),
    shieldDesc: safeString(raw.shieldDesc, MAX_NAME_LENGTH),
    backpack: safeString(raw.backpack),
    notes: safeString(raw.notes),
    powers: sanitizePowers(raw.powers),
    conditions: sanitizeConditions(raw.conditions),
    concentration: sanitizeConcentration(raw.concentration),
    backpackItems: Array.isArray(raw.backpackItems)
      ? raw.backpackItems.slice(0, MAX_BACKPACK_ITEMS)
      : [],
    isLocked: false,
  };

  if (
    raw.humanBonusAttr === 'corpo' ||
    raw.humanBonusAttr === 'mente' ||
    raw.humanBonusAttr === 'espirito'
  ) {
    data.humanBonusAttr = raw.humanBonusAttr;
  }

  return migrateCharacterSheet(data) as unknown as Character;
}

export function validateSharePayload(raw: unknown): SharePayload {
  if (!isObject(raw)) {
    throw new Error('O link não contém um objeto de compartilhamento válido.');
  }
  if (raw.v !== 1) {
    throw new Error('Versão de compartilhamento desconhecida. Atualize o app.');
  }
  if (raw.kind !== 'monster' && raw.kind !== 'sheet') {
    throw new Error('Tipo de compartilhamento inválido.');
  }
  if (!isObject(raw.data)) {
    throw new Error('Os dados do compartilhamento estão vazios.');
  }

  const name = safeString(raw.data.name, MAX_NAME_LENGTH).trim();
  if (!name) {
    throw new Error('O compartilhamento não possui um nome.');
  }

  if (raw.kind === 'monster') {
    return {
      v: 1,
      kind: 'monster',
      data: sanitizeMonster(raw.data),
    };
  }

  if (!Array.isArray(raw.data.powers)) {
    throw new Error('A ficha compartilhada não possui uma lista de poderes.');
  }

  return {
    v: 1,
    kind: 'sheet',
    data: sanitizeSheet(raw.data),
  };
}

export function extractShareCode(input: string): string {
  const trimmed = input.trim();
  const hashIndex = trimmed.indexOf(SHARE_HASH_PREFIX);
  if (hashIndex >= 0) {
    return trimmed.slice(hashIndex + SHARE_HASH_PREFIX.length);
  }
  return trimmed.replace(/^#?share=/, '');
}

export function encodeShare(payload: SharePayload): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeShare(input: string): SharePayload {
  const code = extractShareCode(input);
  if (!code) {
    throw new Error('Cole um link ou código de compartilhamento.');
  }

  const decompressed = LZString.decompressFromEncodedURIComponent(code);
  if (!decompressed) {
    throw new Error('Não foi possível ler os dados. O link pode estar incompleto.');
  }
  if (decompressed.length > MAX_DECODED_LENGTH) {
    throw new Error('O compartilhamento é grande demais para ser importado.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(decompressed);
  } catch {
    throw new Error('Os dados do link estão corrompidos.');
  }

  return validateSharePayload(parsed);
}

export function buildShareUrl(payload: SharePayload): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${SHARE_HASH_PREFIX}${encodeShare(payload)}`;
}

export function readShareFromHash(
  hash: string = window.location.hash
): ShareHashResult | null {
  if (!hash || !hash.startsWith(SHARE_HASH_PREFIX)) return null;
  try {
    return { payload: decodeShare(hash), error: '' };
  } catch (error) {
    return {
      payload: null,
      error:
        error instanceof Error
          ? error.message
          : 'Não foi possível ler o compartilhamento.',
    };
  }
}

export function clearShareHash(): void {
  history.replaceState(
    null,
    '',
    `${window.location.pathname}${window.location.search}`
  );
}

export function getSharePreview(payload: SharePayload): SharePreview {
  if (payload.kind === 'monster') {
    const monster = payload.data;
    return {
      kind: 'monster',
      name: monster.name,
      subtitle: `${monster.type} • Nível ${monster.level}`,
      details: [
        `PV ${monster.pv} • Def ${monster.def} / Mág ${monster.mag}`,
        `Res ${monster.res} • XP ${monster.xp}`,
        `Atk ${monster.atk || '—'}`,
      ],
    };
  }

  const sheet = payload.data;
  const race = RACES.find((item) => item.id === sheet.raceId);
  const cls = CLASSES.find((item) => item.id === sheet.classId);

  return {
    kind: 'sheet',
    name: sheet.name,
    subtitle: `${race?.name ?? sheet.raceId} • ${cls?.name ?? sheet.classId} • Nv ${sheet.level}`,
    details: [
      `Corpo ${sheet.corpo} • Mente ${sheet.mente} • Espírito ${sheet.espirito}`,
      `PV ${sheet.pvCurrent}/${sheet.pvMax} • PP ${sheet.ppCurrent}/${sheet.ppMax}`,
      `Poderes: ${sheet.powers.length}`,
    ],
  };
}

export const SHARE_QR_MAX_LENGTH = 2_000;
