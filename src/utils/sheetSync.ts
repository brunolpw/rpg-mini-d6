import * as charactersApi from '../api/characters';
import { ApiError } from '../api/http';
import type { RemoteCharacter, SyncStatusPayload } from '../api/types';
import {
  normalizeCharacter,
  SHEET_VERSION,
  type Character,
} from '../components/sheet/model';
import {
  applyRemoteSheets,
  readSheets,
  SHEETS_CHANGED_EVENT,
} from './sheetStorage';

const META_PREFIX = 'mini-d6-sync-meta-v1';
const DEBOUNCE_MS = 2500;

interface SheetMeta {
  version: number;
  hash: number;
  updatedAt: number;
  dirty: boolean;
  deleted?: boolean;
}

type MetaMap = Record<string, SheetMeta>;

let accountId: string | null = null;
let status: SyncStatusPayload = {
  accountId: null,
  phase: 'off',
  pending: 0,
  lastSyncAt: null,
  conflicts: 0,
  message: null,
};
const listeners = new Set<(status: SyncStatusPayload) => void>();

let timer: ReturnType<typeof setTimeout> | null = null;
let running = false;
let suppressDeletionUntil = 0;
let listening = false;
let bootstrappedFor: string | null = null;

function notify(patch: Partial<SyncStatusPayload>): void {
  status = { ...status, ...patch };
  listeners.forEach((listener) => listener(status));
}

export function subscribeSync(
  listener: (status: SyncStatusPayload) => void
): () => void {
  listeners.add(listener);
  listener(status);
  return () => {
    listeners.delete(listener);
  };
}

export function getSyncStatus(): SyncStatusPayload {
  return status;
}

function metaKey(): string | null {
  return accountId ? `${META_PREFIX}:${accountId}` : null;
}

function loadMeta(): MetaMap {
  const key = metaKey();
  if (!key) return {};
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as MetaMap) : {};
  } catch {
    return {};
  }
}

function saveMeta(meta: MetaMap): void {
  const key = metaKey();
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(meta));
  } catch {
    // sem espaço: a próxima rodada tenta de novo
  }
}

function pendingCount(meta: MetaMap): number {
  return Object.values(meta).filter((entry) => entry.dirty).length;
}

function hashSheet(value: unknown): number {
  const text = JSON.stringify(value);
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) + hash) ^ text.charCodeAt(index);
  }
  return hash >>> 0;
}

function isPristine(sheet: Character): boolean {
  return (
    sheet.name === 'Novo Aventureiro' &&
    sheet.level === 1 &&
    sheet.xp === 0 &&
    !sheet.weaponMain &&
    !sheet.weaponSec &&
    !sheet.notes &&
    !sheet.backpack &&
    sheet.powers.every((power) => !power.name)
  );
}

export function noteLocalChange(sheets: Character[]): void {
  if (!accountId) return;

  const meta = loadMeta();
  const now = Date.now();
  const ids = new Set<string>();

  for (const sheet of sheets) {
    if (!sheet?.id) continue;
    ids.add(sheet.id);
    const hash = hashSheet(sheet);
    const previous = meta[sheet.id];

    if (previous && previous.hash === hash && !previous.dirty) continue;

    meta[sheet.id] = {
      version: previous?.version ?? 0,
      hash,
      updatedAt: now,
      dirty: true,
    };
  }

  if (now > suppressDeletionUntil) {
    for (const [id, entry] of Object.entries(meta)) {
      if (ids.has(id) || entry.deleted) continue;
      if (entry.version > 0) {
        meta[id] = { ...entry, dirty: true, deleted: true, updatedAt: now };
      } else {
        delete meta[id];
      }
    }
  }

  saveMeta(meta);
  notify({ pending: pendingCount(meta) });
  schedule();
}

function schedule(): void {
  if (timer !== null) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void flush();
  }, DEBOUNCE_MS);
}

async function resolveConflict(
  current: RemoteCharacter,
  meta: MetaMap,
  sheets: Character[],
  localSheet: Character
): Promise<Character[]> {
  const rawData = current.data;
  const data =
    rawData && typeof rawData === 'object'
      ? normalizeCharacter(rawData)
      : null;
  if (!data || data.id !== localSheet.id) {
    meta[localSheet.id] = { ...meta[localSheet.id], dirty: false };
    return sheets;
  }

  const duplicate: Character = {
    ...localSheet,
    id: crypto.randomUUID(),
    name: `${localSheet.name} (conflito)`.slice(0, 120),
  };

  meta[duplicate.id] = {
    version: 0,
    hash: hashSheet(duplicate),
    updatedAt: Date.now(),
    dirty: true,
  };
  meta[localSheet.id] = {
    version: current.version,
    hash: hashSheet(data),
    updatedAt: current.updatedAt,
    dirty: false,
  };

  return [...sheets.map((sheet) => (sheet.id === localSheet.id ? data : sheet)), duplicate];
}

async function flush(): Promise<void> {
  if (!accountId || running) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    notify({ phase: 'offline', message: 'Sem conexão. As alterações ficam salvas.' });
    return;
  }

  running = true;
  notify({ phase: 'syncing', message: null });

  try {
    const meta = loadMeta();
    let sheets = readSheets();
    let modified = false;
    let conflicts = 0;

    for (const sheet of [...sheets]) {
      const entry = meta[sheet.id];
      if (!entry?.dirty || entry.deleted) continue;

      try {
        if (entry.version === 0) {
          const result = await charactersApi.createCharacter({
            id: sheet.id,
            name: sheet.name,
            data: sheet,
          });
          meta[sheet.id] = {
            version: result.character.version,
            hash: hashSheet(sheet),
            updatedAt: Date.now(),
            dirty: false,
          };
        } else {
          const result = await charactersApi.updateCharacter(sheet.id, {
            id: sheet.id,
            name: sheet.name,
            data: sheet,
            version: entry.version,
          });
          meta[sheet.id] = {
            version: result.character.version,
            hash: hashSheet(sheet),
            updatedAt: Date.now(),
            dirty: false,
          };
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          let current = (error.details as { current?: RemoteCharacter } | null)
            ?.current;

          if (!current) {
            try {
              current = (await charactersApi.getCharacter(sheet.id)).character;
            } catch {
              current = undefined;
            }
          }

          if (current) {
            sheets = await resolveConflict(current, meta, sheets, sheet);
            modified = true;
            conflicts += 1;
          } else {
            meta[sheet.id] = { ...meta[sheet.id], dirty: false };
          }
        } else {
          throw error;
        }
      }
    }

    for (const [id, entry] of Object.entries(meta)) {
      if (!entry.dirty || !entry.deleted) continue;
      try {
        await charactersApi.deleteCharacter(id);
        delete meta[id];
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          delete meta[id];
        } else {
          throw error;
        }
      }
    }

    saveMeta(meta);
    if (modified) applyRemoteSheets(sheets);

    notify({
      phase: 'idle',
      pending: pendingCount(meta),
      lastSyncAt: Date.now(),
      conflicts,
      message:
        conflicts > 0
          ? `${conflicts} ficha(s) com conflito foram preservadas como cópia local.`
          : null,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      notify({
        phase: error.status === 0 ? 'offline' : 'error',
        message: error.message,
      });
    } else {
      notify({ phase: 'error', message: 'Falha ao sincronizar as fichas.' });
    }
  } finally {
    running = false;
    if (pendingCount(loadMeta()) > 0) schedule();
  }
}

async function bootstrap(): Promise<void> {
  if (!accountId) return;

  let remote: RemoteCharacter[] = [];
  try {
    const response = await charactersApi.listCharacters();
    remote = response.characters;
  } catch (error) {
    notify({
      phase: 'error',
      message:
        error instanceof ApiError
          ? error.message
          : 'Não foi possível carregar suas fichas.',
    });
    return;
  }

  const meta = loadMeta();
  const byId = new Map(readSheets().map((sheet) => [sheet.id, sheet] as const));
  let changed = false;

  for (const item of remote) {
    const rawData = item.data;
    if (!rawData || typeof rawData !== 'object' || !(rawData as any).id) continue;
    const rawVersion = Number((rawData as any).sheetVersion);
    const legacy =
      !Number.isFinite(rawVersion) || rawVersion < SHEET_VERSION;
    const data = normalizeCharacter(rawData);

    const localSheet = byId.get(item.id);
    const entry = meta[item.id];

    if (!localSheet) {
      byId.set(item.id, data);
      meta[item.id] = {
        version: item.version,
        hash: hashSheet(data),
        updatedAt: item.updatedAt,
        dirty: legacy,
      };
      changed = true;
      continue;
    }

    if (entry?.dirty) continue;

    if (item.version > (entry?.version ?? 0)) {
      byId.set(item.id, data);
      meta[item.id] = {
        version: item.version,
        hash: hashSheet(data),
        updatedAt: item.updatedAt,
        dirty: legacy,
      };
      changed = true;
    }
  }

  // Navegador novo: só existe a ficha padrão (intocada). Adota as do servidor.
  const localSheets = readSheets();
  const remoteIds = new Set(remote.map((item) => item.id));
  const onlyPristine =
    remote.length > 0 &&
    localSheets.length > 0 &&
    localSheets.every(
      (sheet) => isPristine(sheet) && !meta[sheet.id]?.version && !remoteIds.has(sheet.id)
    );

  if (onlyPristine) {
    byId.clear();
    for (const item of remote) {
      const rawData = item.data;
      if (!rawData || typeof rawData !== 'object' || !(rawData as any).id) continue;
      byId.set(item.id, normalizeCharacter(rawData));
    }
    changed = true;
  }

  if (changed) {
    saveMeta(meta);
    suppressDeletionUntil = Date.now() + 1500;
    applyRemoteSheets([...byId.values()]);
  }
  const now = Date.now();
  for (const sheet of readSheets()) {
    const entry = meta[sheet.id];
    if (!entry) {
      if (isPristine(sheet)) continue;
      meta[sheet.id] = {
        version: 0,
        hash: hashSheet(sheet),
        updatedAt: now,
        dirty: true,
      };
    } else if (!entry.dirty && entry.hash !== hashSheet(sheet)) {
      meta[sheet.id] = {
        ...entry,
        hash: hashSheet(sheet),
        updatedAt: now,
        dirty: true,
      };
    }
  }

  saveMeta(meta);
  notify({ pending: pendingCount(meta) });

  if (pendingCount(meta) > 0) await flush();
}

function handleSheetsChanged(event: Event): void {
  const detail = (event as CustomEvent<{ sheets?: Character[] }>).detail;
  if (Array.isArray(detail?.sheets)) noteLocalChange(detail.sheets);
}

function handleOnline(): void {
  if (!accountId) return;
  notify({ phase: 'idle', message: null });
  void bootstrap();
}

export function startSync(nextAccountId: string | null): void {
  const changed = accountId !== nextAccountId;
  accountId = nextAccountId;

  if (!nextAccountId) {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    bootstrappedFor = null;
    notify({
      accountId: null,
      phase: 'off',
      pending: 0,
      conflicts: 0,
      message: null,
    });
    return;
  }

  if (!listening) {
    window.addEventListener(SHEETS_CHANGED_EVENT, handleSheetsChanged);
    window.addEventListener('online', handleOnline);
    listening = true;
  }

  notify({ accountId: nextAccountId, phase: 'idle' });

  if (changed || bootstrappedFor !== nextAccountId) {
    bootstrappedFor = nextAccountId;
    void bootstrap();
  }
}

export function syncNow(): Promise<void> {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('mini-d6:sync-now'));
  }
  return bootstrap();
}
