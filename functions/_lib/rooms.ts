import { exec, many, one } from './db';
import { notifyRoom } from './realtime';
import { ApiError } from './http';

export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;
export const ONLINE_WINDOW_MS = 40_000;
const PRESENCE_WRITE_MS = 20_000;
export const MAX_ROSTER = 12;
export const CONDITIONS_LIMIT = 12;

export type RoomRole = 'gm' | 'player' | 'spectator';

export interface RoomRow {
  id: string;
  code: string;
  name: string;
  password_hash: string | null;
  gm_account_id: string;
  status: string;
  settings_json: string;
  created_at: number;
  last_active_at: number;
}

export interface RosterSummary {
  raceId: string;
  classId: string;
  level: number;
  pv: number;
  pvMax: number;
  pp: number;
  ppMax: number;
  defense: number;
  magicDefense: number;
  initiativeBonus: number;
}

export interface RosterEntry {
  accountId: string;
  name: string;
  summary: RosterSummary;
  conditions: string[];
  shareMode: 'summary' | 'full';
  updatedAt: number;
}

export interface RoomState {
  combat: {
    active: boolean;
    round: number;
    turnIndex: number;
    order: string[];
  };
  roster: Record<string, RosterEntry>;
}

export interface RoomEventRow {
  seq: number;
  kind: string;
  account_id: string | null;
  payload_json: string;
  created_at: number;
}

export interface RoomSummary {
  id: string;
  code: string;
  name: string;
  role: RoomRole;
  status: string;
  hasPassword: boolean;
  memberCount: number;
  onlineCount: number;
  createdAt: number;
  lastActiveAt: number;
}

export function emptyState(): RoomState {
  return {
    combat: { active: false, round: 1, turnIndex: 0, order: [] },
    roster: {},
  };
}

export function normalizeCode(value: unknown): string {
  const code =
    typeof value === 'string'
      ? value.toUpperCase().replace(/[^A-Z0-9]/g, '')
      : '';
  return code.length === CODE_LENGTH ? code : '';
}

export function codeFromParams(
  params: Record<string, string | string[]>
): string {
  const raw = Array.isArray(params.code) ? params.code[0] : params.code;
  const code = normalizeCode(raw);
  if (!code) {
    throw new ApiError(400, 'invalid_code', 'Código de sala inválido.');
  }
  return code;
}

export function generateCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  let code = '';
  for (const byte of bytes) {
    code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return code;
}

export function parseState(raw: string | null | undefined): RoomState {
  if (!raw) return emptyState();
  try {
    const parsed = JSON.parse(raw) as Partial<RoomState>;
    if (!parsed || typeof parsed !== 'object') return emptyState();

    const roster: Record<string, RosterEntry> = {};
    const rawRoster =
      parsed.roster && typeof parsed.roster === 'object' ? parsed.roster : {};

    for (const [id, value] of Object.entries(rawRoster)) {
      const entry = value as Partial<RosterEntry>;
      if (!entry || typeof entry !== 'object' || !entry.summary) continue;
      roster[id] = {
        accountId: String(entry.accountId ?? ''),
        name: String(entry.name ?? ''),
        summary: entry.summary as RosterSummary,
        conditions: Array.isArray(entry.conditions)
          ? entry.conditions.map(String)
          : [],
        shareMode: entry.shareMode === 'full' ? 'full' : 'summary',
        updatedAt: Number(entry.updatedAt) || 0,
      };
    }

    return {
      combat: {
        active: Boolean(parsed.combat?.active),
        round: Number(parsed.combat?.round) || 1,
        turnIndex: Number(parsed.combat?.turnIndex) || 0,
        order: Array.isArray(parsed.combat?.order)
          ? parsed.combat!.order.map(String)
          : [],
      },
      roster,
    };
  } catch {
    return emptyState();
  }
}

export async function findRoomByCode(
  env: Env,
  code: unknown
): Promise<RoomRow | null> {
  const normalized = normalizeCode(code);
  if (!normalized) return null;
  return one<RoomRow>(env, 'SELECT * FROM rooms WHERE code = ?', normalized);
}

export async function requireOpenRoom(
  env: Env,
  code: unknown
): Promise<RoomRow> {
  const room = await findRoomByCode(env, code);
  if (!room) {
    throw new ApiError(404, 'room_not_found', 'Sala não encontrada.');
  }
  if (room.status !== 'open') {
    throw new ApiError(410, 'room_closed', 'Esta sala foi encerrada.');
  }
  return room;
}

export async function roleFor(
  env: Env,
  roomId: string,
  accountId: string
): Promise<RoomRole | null> {
  const row = await one<{ role: RoomRole }>(
    env,
    'SELECT role FROM room_members WHERE room_id = ? AND account_id = ?',
    roomId,
    accountId
  );
  return row?.role ?? null;
}

export async function requireMember(
  env: Env,
  room: RoomRow,
  accountId: string
): Promise<RoomRole> {
  const role = await roleFor(env, room.id, accountId);
  if (!role) {
    throw new ApiError(403, 'not_a_member', 'Você não participa desta sala.');
  }
  return role;
}

export function canPlay(role: RoomRole): boolean {
  return role === 'gm' || role === 'player';
}

export async function loadState(
  env: Env,
  roomId: string
): Promise<{ state: RoomState; version: number }> {
  const row = await one<{ state_json: string; version: number }>(
    env,
    'SELECT state_json, version FROM room_state WHERE room_id = ?',
    roomId
  );
  return {
    state: parseState(row?.state_json),
    version: row?.version ?? 0,
  };
}

export async function mutateState(
  env: Env,
  roomId: string,
  mutate: (state: RoomState) => void
): Promise<{ state: RoomState; version: number }> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const current = await loadState(env, roomId);
    const next = parseState(JSON.stringify(current.state));
    mutate(next);

    const now = Date.now();
    const result = await exec(
      env,
      'UPDATE room_state SET state_json = ?, version = version + 1, updated_at = ? WHERE room_id = ? AND version = ?',
      JSON.stringify(next),
      now,
      roomId,
      current.version
    );

    if ((result.meta.changes ?? 0) > 0) {
      await exec(
        env,
        'UPDATE rooms SET last_active_at = ? WHERE id = ?',
        now,
        roomId
      );
      return { state: next, version: current.version + 1 };
    }
  }

  throw new ApiError(
    409,
    'state_conflict',
    'Muitas alterações ao mesmo tempo. Tente novamente.'
  );
}

export async function touchPresence(
  env: Env,
  roomId: string,
  accountId: string
): Promise<void> {
  const now = Date.now();
  await exec(
    env,
    `INSERT INTO room_presence (room_id, account_id, last_seen)
     VALUES (?, ?, ?)
     ON CONFLICT(room_id, account_id) DO UPDATE SET last_seen = excluded.last_seen
     WHERE excluded.last_seen - room_presence.last_seen >= ?`,
    roomId,
    accountId,
    now,
    PRESENCE_WRITE_MS
  );
}

export async function onlineAccounts(
  env: Env,
  roomId: string
): Promise<string[]> {
  const rows = await many<{ account_id: string }>(
    env,
    'SELECT account_id FROM room_presence WHERE room_id = ? AND last_seen > ?',
    roomId,
    Date.now() - ONLINE_WINDOW_MS
  );
  return rows.map((row) => row.account_id);
}

export async function appendEvent(
  env: Env,
  roomId: string,
  kind: string,
  accountId: string | null,
  payload: unknown
): Promise<{ seq: number; kind: string; accountId: string | null; payload: unknown; createdAt: number }> {
  const now = Date.now();
  const result = await exec(
    env,
    'INSERT INTO room_events (room_id, kind, account_id, payload_json, created_at) VALUES (?, ?, ?, ?, ?)',
    roomId,
    kind,
    accountId,
    JSON.stringify(payload),
    now
  );

  const event = {
    seq: Number(result.meta.last_row_id ?? 0),
    kind,
    accountId,
    payload,
    createdAt: now,
  };

  await notifyRoom(env, roomId, { type: 'event', event });
  return event;
}

export async function listEvents(
  env: Env,
  roomId: string,
  after: number,
  limit = 50
) {
  const rows = await many<RoomEventRow>(
    env,
    'SELECT seq, kind, account_id, payload_json, created_at FROM room_events WHERE room_id = ? AND seq > ? ORDER BY seq ASC LIMIT ?',
    roomId,
    Math.max(0, after),
    limit
  );

  return rows.map((row) => {
    let payload: unknown = null;
    try {
      payload = JSON.parse(row.payload_json);
    } catch {
      payload = null;
    }
    return {
      seq: row.seq,
      kind: row.kind,
      accountId: row.account_id,
      payload,
      createdAt: row.created_at,
    };
  });
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function summaryFromSheet(sheet: unknown): RosterSummary {
  const data = (sheet ?? {}) as Record<string, unknown>;
  const corpo = toNumber(data.corpo);
  const espirito = toNumber(data.espirito);

  return {
    raceId: String(data.raceId ?? ''),
    classId: String(data.classId ?? ''),
    level: toNumber(data.level, 1),
    pv: toNumber(data.pvCurrent),
    pvMax: toNumber(data.pvMax, 1),
    pp: toNumber(data.ppCurrent),
    ppMax: toNumber(data.ppMax, 1),
    defense:
      10 +
      corpo +
      toNumber(data.shieldBonus) +
      toNumber(data.armorDefBonus) +
      toNumber(data.defenseBonus),
    magicDefense: 10 + espirito + toNumber(data.magicDefenseBonus),
    initiativeBonus: toNumber(data.initiativeBonus),
  };
}

export function conditionsFromSheet(sheet: unknown): string[] {
  const data = (sheet ?? {}) as Record<string, unknown>;
  if (!Array.isArray(data.conditions)) return [];
  return data.conditions
    .map((condition) => {
      if (typeof condition === 'string') return condition;
      if (condition && typeof condition === 'object') {
        const item = condition as Record<string, unknown>;
        const name = typeof item.name === 'string' ? item.name.trim() : '';
        const duration =
          typeof item.duration === 'string' && item.duration.trim()
            ? ` (${item.duration.trim()})`
            : '';
        return `${name}${duration}`.trim();
      }
      return '';
    })
    .filter(Boolean)
    .slice(0, CONDITIONS_LIMIT);
}

export function toRoomSummary(
  row: RoomRow,
  role: RoomRole,
  memberCount: number,
  onlineCount: number
): RoomSummary {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    role,
    status: row.status,
    hasPassword: Boolean(row.password_hash),
    memberCount,
    onlineCount,
    createdAt: row.created_at,
    lastActiveAt: row.last_active_at,
  };
}

const ROOM_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const ACTIVE_ROOM_TTL_MS = 90 * 1000;
const ACTIVE_ROOM_WRITE_MS = 30 * 1000;

/**
 * Garante que o jogador está ativo em uma única mesa por vez.
 * Lança 409 quando outra sala foi vista recentemente.
 */
export async function claimActiveRoom(
  env: Env,
  account: { id: string; active_room_id?: string | null; active_room_seen_at?: number | null },
  room: RoomRow
): Promise<void> {
  const now = Date.now();
  const activeId = account.active_room_id ?? null;
  const lastSeen = account.active_room_seen_at ?? 0;

  if (activeId && activeId !== room.id && lastSeen > now - ACTIVE_ROOM_TTL_MS) {
    const other = await one<{ code: string; name: string }>(
      env,
      'SELECT code, name FROM rooms WHERE id = ?',
      activeId
    );

    throw new ApiError(
      409,
      'active_elsewhere',
      other
        ? `Você está na mesa "${other.name}". Saia dela para entrar aqui.`
        : 'Você está em outra mesa. Saia dela para entrar aqui.',
      { activeRoom: other ? { code: other.code, name: other.name } : null }
    );
  }

  if (activeId !== room.id || now - lastSeen > ACTIVE_ROOM_WRITE_MS) {
    await exec(
      env,
      'UPDATE accounts SET active_room_id = ?, active_room_seen_at = ? WHERE id = ?',
      room.id,
      now,
      account.id
    );
    account.active_room_id = room.id;
    account.active_room_seen_at = now;
  }
}

export async function releaseActiveRoom(
  env: Env,
  accountId: string,
  roomId: string
): Promise<void> {
  await exec(
    env,
    'UPDATE accounts SET active_room_id = NULL, active_room_seen_at = NULL WHERE id = ? AND active_room_id = ?',
    accountId,
    roomId
  );
}

/**
 * Fecha salas abertas sem atividade há mais de 30 dias, guardando o snapshot.
 * Chamado oportunisticamente pela listagem de salas.
 */
export async function expireStaleRooms(env: Env): Promise<number> {
  const rows = await many<RoomRow>(
    env,
    "SELECT * FROM rooms WHERE status = 'open' AND last_active_at < ? LIMIT 10",
    Date.now() - ROOM_TTL_MS
  );

  let closed = 0;
  for (const room of rows) {
    const { state, version } = await loadState(env, room.id);
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare(
        'INSERT OR REPLACE INTO room_archive (room_id, snapshot_json, closed_at) VALUES (?, ?, ?)'
      ).bind(
        room.id,
        JSON.stringify({ state, version, closedBy: 'auto' }),
        now
      ),
      env.DB.prepare("UPDATE rooms SET status = 'closed' WHERE id = ?").bind(
        room.id
      ),
      env.DB.prepare('DELETE FROM room_presence WHERE room_id = ?').bind(room.id),
      env.DB.prepare(
        'UPDATE accounts SET active_room_id = NULL, active_room_seen_at = NULL WHERE active_room_id = ?'
      ).bind(room.id),
    ]);
    closed += 1;
  }

  return closed;
}
