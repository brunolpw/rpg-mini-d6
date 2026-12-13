import { exec, one } from './db';
import { ApiError } from './http';

export const MAP_MIN_COLS = 8;
export const MAP_MAX_COLS = 40;
export const MAP_MIN_ROWS = 8;
export const MAP_MAX_ROWS = 30;
export const MAP_MAX_ELEMENTS = 2000;
export const MAP_MAX_TOKENS = 80;

export type MapElementType = 'wall' | 'floor' | 'door' | 'object' | 'label';

export interface MapElement {
  id: string;
  type: MapElementType;
  x: number;
  y: number;
  w?: number;
  h?: number;
  dir?: 'h' | 'v';
  icon?: string;
  label?: string;
  color?: string;
  text?: string;
}

export interface MapToken {
  id: string;
  kind: 'character' | 'monster';
  ref?: string;
  name: string;
  color?: string;
  x: number;
  y: number;
}

export interface RoomMap {
  cols: number;
  rows: number;
  cell: number;
  elements: MapElement[];
  tokens: MapToken[];
}

export function defaultMap(): RoomMap {
  return { cols: 24, rows: 16, cell: 40, elements: [], tokens: [] };
}

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.round(parsed)));
}

function coordinate(value: unknown, max: number): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed >= max) return -1;
  return parsed;
}

function shortText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  return text ? text.slice(0, max) : undefined;
}

function validColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const color = value.trim();
  if (!/^#[0-9a-f]{6}$/i.test(color)) return undefined;
  return color;
}

export function normalizeMap(raw: unknown): RoomMap {
  if (!raw || typeof raw !== 'object') {
    throw new ApiError(400, 'invalid_map', 'Mapa inválido.');
  }

  const source = raw as Partial<RoomMap>;
  const cols = clampInt(source.cols, MAP_MIN_COLS, MAP_MAX_COLS, 24);
  const rows = clampInt(source.rows, MAP_MIN_ROWS, MAP_MAX_ROWS, 16);
  const cell = clampInt(source.cell, 24, 64, 40);

  const elements: MapElement[] = [];
  if (Array.isArray(source.elements)) {
    for (const item of source.elements.slice(0, MAP_MAX_ELEMENTS)) {
      if (!item || typeof item !== 'object') continue;
      const candidate = item as Partial<MapElement>;
      const type = candidate.type;
      if (!['wall', 'floor', 'door', 'object', 'label'].includes(String(type))) {
        continue;
      }
      const x = coordinate(candidate.x, cols);
      const y = coordinate(candidate.y, rows);
      if (x < 0 || y < 0) continue;

      elements.push({
        id: shortText(candidate.id, 64) || crypto.randomUUID(),
        type: type as MapElementType,
        x,
        y,
        w: clampInt(candidate.w, 1, cols - x, 1),
        h: clampInt(candidate.h, 1, rows - y, 1),
        dir: candidate.dir === 'v' ? 'v' : candidate.dir === 'h' ? 'h' : undefined,
        icon: shortText(candidate.icon, 32),
        label: shortText(candidate.label, 60),
        color: validColor(candidate.color),
        text: shortText(candidate.text, 120),
      });
    }
  }

  const tokens: MapToken[] = [];
  if (Array.isArray(source.tokens)) {
    for (const item of source.tokens.slice(0, MAP_MAX_TOKENS)) {
      if (!item || typeof item !== 'object') continue;
      const candidate = item as Partial<MapToken>;
      const name = shortText(candidate.name, 60);
      if (!name) continue;
      const x = coordinate(candidate.x, cols);
      const y = coordinate(candidate.y, rows);
      if (x < 0 || y < 0) continue;

      tokens.push({
        id: shortText(candidate.id, 64) || crypto.randomUUID(),
        kind: candidate.kind === 'monster' ? 'monster' : 'character',
        ref: shortText(candidate.ref, 64),
        name,
        color: validColor(candidate.color) ?? '#4f46e5',
        x,
        y,
      });
    }
  }

  return { cols, rows, cell, elements, tokens };
}

export async function loadMap(
  env: Env,
  roomId: string
): Promise<{ map: RoomMap; version: number }> {
  const row = await one<{ data_json: string; version: number }>(
    env,
    'SELECT data_json, version FROM room_map WHERE room_id = ?',
    roomId
  );

  if (!row) return { map: defaultMap(), version: 0 };

  try {
    return { map: normalizeMap(JSON.parse(row.data_json)), version: row.version };
  } catch {
    return { map: defaultMap(), version: row.version };
  }
}

export async function saveMap(
  env: Env,
  roomId: string,
  expectedVersion: number,
  rawMap: unknown
): Promise<{ map: RoomMap; version: number }> {
  const map = normalizeMap(rawMap);
  const now = Date.now();

  if (expectedVersion <= 0) {
    const result = await exec(
      env,
      'INSERT INTO room_map (room_id, version, data_json, updated_at) VALUES (?, 1, ?, ?) ON CONFLICT(room_id) DO NOTHING',
      roomId,
      JSON.stringify(map),
      now
    );
    if ((result.meta.changes ?? 0) === 0) {
      throw new ApiError(409, 'map_conflict', 'O mapa mudou. Recarregue e tente novamente.');
    }
    await exec(env, 'UPDATE rooms SET last_active_at = ? WHERE id = ?', now, roomId);
    return { map, version: 1 };
  }

  const result = await exec(
    env,
    'UPDATE room_map SET version = version + 1, data_json = ?, updated_at = ? WHERE room_id = ? AND version = ?',
    JSON.stringify(map),
    now,
    roomId,
    expectedVersion
  );

  if ((result.meta.changes ?? 0) === 0) {
    throw new ApiError(409, 'map_conflict', 'O mapa mudou. Recarregue e tente novamente.');
  }

  await exec(env, 'UPDATE rooms SET last_active_at = ? WHERE id = ?', now, roomId);
  return { map, version: expectedVersion + 1 };
}
