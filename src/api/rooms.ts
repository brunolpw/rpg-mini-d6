import { api } from './http';

export type RoomRole = 'gm' | 'player' | 'spectator';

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
  isActive?: boolean;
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

export interface RoomEvent {
  seq: number;
  kind: 'roll' | 'chat' | 'system' | string;
  accountId: string | null;
  payload: Record<string, unknown>;
  createdAt: number;
}

export interface RoomMember {
  accountId: string;
  displayName: string;
  role: RoomRole;
  online: boolean;
}

export interface RoomDetail {
  room: RoomSummary;
  members: RoomMember[];
  online: string[];
}


export type MapElementType = 'wall' | 'floor' | 'door' | 'object' | 'label';

export interface RoomMapElement {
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

export interface RoomMapToken {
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
  elements: RoomMapElement[];
  tokens: RoomMapToken[];
}

export interface RoomMapSnapshot {
  version: number;
  map: RoomMap;
}

export interface RoomSnapshot {
  version: number;
  state: RoomState;
  events: RoomEvent[];
  online: string[];
}

export function listRooms(): Promise<{ rooms: RoomSummary[] }> {
  return api('/api/rooms');
}

export function createRoom(
  name: string,
  password?: string
): Promise<{ room: RoomSummary }> {
  return api('/api/rooms', {
    method: 'POST',
    body: { name, password: password || undefined },
  });
}

export function joinRoom(
  code: string,
  password?: string,
  asSpectator = false
): Promise<{ room: RoomSummary }> {
  return api('/api/rooms/join', {
    method: 'POST',
    body: { code, password: password || undefined, asSpectator },
  });
}

export function getRoom(code: string): Promise<RoomDetail> {
  return api(`/api/rooms/${code}`);
}

export function closeRoom(code: string): Promise<{ ok: boolean }> {
  return api(`/api/rooms/${code}`, { method: 'DELETE' });
}

export function leaveRoom(code: string): Promise<{ ok: boolean }> {
  return api(`/api/rooms/${code}/leave`, { method: 'POST' });
}

export function getRoomState(
  code: string,
  version: number,
  after: number
): Promise<RoomSnapshot | null> {
  return api(
    `/api/rooms/${code}/state?version=${version}&after=${after}`
  );
}

export function publishCharacter(
  code: string,
  characterId: string,
  shareFull = false
): Promise<{ ok: boolean; version: number }> {
  return api(`/api/rooms/${code}/character`, {
    method: 'POST',
    body: { characterId, shareFull },
  });
}

export function unpublishCharacter(
  code: string
): Promise<{ ok: boolean; version: number }> {
  return api(`/api/rooms/${code}/character`, { method: 'DELETE' });
}

export function rollInRoom(
  code: string,
  mode: string,
  modifier: number,
  characterId?: string
): Promise<{ event: RoomEvent }> {
  return api(`/api/rooms/${code}/roll`, {
    method: 'POST',
    body: { mode, modifier, characterId },
  });
}

export function sendChat(code: string, text: string): Promise<{ event: RoomEvent }> {
  return api(`/api/rooms/${code}/chat`, { method: 'POST', body: { text } });
}

export function controlInitiative(
  code: string,
  action: 'start' | 'next' | 'prev' | 'end'
): Promise<{ ok: boolean; state: RoomState; version: number }> {
  return api(`/api/rooms/${code}/initiative`, {
    method: 'POST',
    body: { action },
  });
}

export function applyDamage(
  code: string,
  payload: {
    characterId: string;
    pvDelta?: number;
    ppDelta?: number;
    addCondition?: string;
    removeCondition?: string;
  }
): Promise<{ ok: boolean; state: RoomState; version: number }> {
  return api(`/api/rooms/${code}/damage`, {
    method: 'POST',
    body: payload,
  });
}

export interface SheetSnapshot {
  sheetVersion?: number;
  raceId?: string;
  classId?: string;
  level?: number;
  corpo?: number;
  mente?: number;
  espirito?: number;
  pvCurrent?: number;
  pvMax?: number;
  ppCurrent?: number;
  ppMax?: number;
  shieldBonus?: number;
  shieldResBonus?: number;
  armorRes?: number;
  magicRes?: number;
  armorDefBonus?: number;
  armorMagicDefBonus?: number;
  armorMagicResBonus?: number;
  shieldMagicDefBonus?: number;
  shieldMagicResBonus?: number;
  defenseBonus?: number;
  magicDefenseBonus?: number;
  backpackItems?: Array<{
    catalogId?: string;
    name?: string;
    category?: string;
    attribute?: string;
    res?: number;
    defBonus?: number;
    magicDefBonus?: number;
    magicResBonus?: number;
    twoHanded?: boolean;
  }>;
  weaponMain?: string;
  weaponSec?: string;
  armorDesc?: string;
  shieldDesc?: string;
  backpack?: string;
  notes?: string;
  powers?: Array<{
    name?: string;
    level?: number;
    pp?: string;
    notes?: string;
  }>;
}

export function getSharedSheet(
  code: string,
  characterId: string
): Promise<{
  character: {
    id: string;
    name: string;
    updatedAt: number;
    data: SheetSnapshot;
  };
}> {
  return api(
    `/api/rooms/${code}/sheets/${encodeURIComponent(characterId)}`
  );
}

export interface ArchivedRoom {
  code: string;
  name: string;
  role: RoomRole;
  closedAt: number;
  eventCount: number;
  roster: string[];
  rounds: number;
}

export interface RoomArchive {
  room: {
    code: string;
    name: string;
    role: RoomRole;
    closedAt: number;
  };
  snapshot: {
    state?: RoomState;
    version?: number;
  } | null;
  events: RoomEvent[];
}

export function listArchivedRooms(): Promise<{ rooms: ArchivedRoom[] }> {
  return api('/api/rooms/archive');
}

export function getRoomArchive(code: string): Promise<RoomArchive> {
  return api(`/api/rooms/${code}/archive`);
}

export function getRoomMap(
  code: string,
  version: number
): Promise<RoomMapSnapshot | null> {
  return api(`/api/rooms/${code}/map?version=${version}`);
}

export function saveRoomMap(
  code: string,
  version: number,
  map: RoomMap
): Promise<RoomMapSnapshot> {
  return api(`/api/rooms/${code}/map`, {
    method: 'PUT',
    body: { version, map },
  });
}
