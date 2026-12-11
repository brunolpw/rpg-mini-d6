import * as creationsApi from '../api/creations';
import type {
  CreationKind,
  CreationVisibility,
  RemoteCreation,
} from '../api/creations';
import { ApiError } from '../api/http';

interface LocalCreation {
  id: string;
  name: string;
  visibility?: CreationVisibility;
  authorSignature?: string;
  [key: string]: unknown;
}

interface MetaEntry {
  version: number;
  hash: number;
  dirty: boolean;
  deleted?: boolean;
}

type MetaMap = Record<string, MetaEntry>;

const KIND_CONFIG = {
  item: { key: 'mini-d6-custom-items-v1', event: 'custom-items-updated' },
  monster: { key: 'mini-d6-monsters-v1', event: 'mini-d6:monsters-updated' },
} as const;

const KINDS: CreationKind[] = ['item', 'monster'];
const META_PREFIX = 'mini-d6-creations-meta-v1';
const DEBOUNCE_MS = 2000;

let accountId: string | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let running = false;
let suppressDeletionUntil = 0;
let listening = false;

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
    // sem espaço: tenta de novo depois
  }
}

function readKind(kind: CreationKind): LocalCreation[] {
  try {
    const raw = localStorage.getItem(KIND_CONFIG[kind].key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalCreation[]) : [];
  } catch {
    return [];
  }
}

function writeKind(kind: CreationKind, list: LocalCreation[]): void {
  try {
    localStorage.setItem(KIND_CONFIG[kind].key, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function notifyKind(kind: CreationKind): void {
  window.dispatchEvent(new Event(KIND_CONFIG[kind].event));
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(',')}}`;
}

function djb2(text: string): number {
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) + hash) ^ text.charCodeAt(index);
  }
  return hash >>> 0;
}

function payloadOf(item: LocalCreation) {
  const { authorSignature: _signature, ...data } = item;
  return {
    id: item.id,
    name: item.name,
    visibility: (item.visibility === 'public' ? 'public' : 'private') as CreationVisibility,
    data,
  };
}

function hashOf(item: LocalCreation): number {
  const payload = payloadOf(item);
  return djb2(stableStringify({ name: payload.name, visibility: payload.visibility, data: payload.data }));
}

function mergeRemote(remote: RemoteCreation): LocalCreation {
  const data = (remote.data ?? {}) as Record<string, unknown>;
  return {
    ...data,
    id: remote.id,
    name: remote.name,
    visibility: remote.visibility,
    authorSignature: remote.authorSignature,
  };
}

function schedule(): void {
  if (timer !== null) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void flush();
  }, DEBOUNCE_MS);
}

export function noteCreationChange(kind: CreationKind): void {
  if (!accountId) return;

  const meta = loadMeta();
  const list = readKind(kind);
  const now = Date.now();
  const ids = new Set<string>();

  for (const item of list) {
    if (!item?.id) continue;
    ids.add(item.id);
    const key = `${kind}:${item.id}`;
    const hash = hashOf(item);
    const previous = meta[key];
    if (previous && previous.hash === hash && !previous.dirty) continue;
    meta[key] = {
      version: previous?.version ?? 0,
      hash,
      dirty: true,
    };
  }

  if (now > suppressDeletionUntil) {
    for (const [key, entry] of Object.entries(meta)) {
      if (!key.startsWith(`${kind}:`)) continue;
      const id = key.slice(kind.length + 1);
      if (ids.has(id) || entry.deleted) continue;
      if (entry.version > 0) {
        meta[key] = { ...entry, dirty: true, deleted: true };
      } else {
        delete meta[key];
      }
    }
  }

  saveMeta(meta);
  schedule();
}

async function flush(): Promise<void> {
  if (!accountId || running) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  running = true;
  try {
    for (const kind of KINDS) {
      const meta = loadMeta();
      let list = readKind(kind);
      let changed = false;

      for (const item of [...list]) {
        const key = `${kind}:${item.id}`;
        const entry = meta[key];
        if (!entry?.dirty || entry.deleted) continue;

        const payload = payloadOf(item);
        try {
          if (entry.version === 0) {
            const result = await creationsApi.createCreation(kind, payload);
            meta[key] = {
              version: result.creation.version,
              hash: hashOf(item),
              dirty: false,
            };
            const signed: LocalCreation = {
              ...item,
              visibility: result.creation.visibility,
              authorSignature: result.creation.authorSignature,
            };
            list = list.map((existing) =>
              existing.id === item.id ? signed : existing
            );
            changed = true;
          } else {
            const result = await creationsApi.updateCreation(item.id, {
              ...payload,
              version: entry.version,
            });
            meta[key] = {
              version: result.creation.version,
              hash: hashOf(item),
              dirty: false,
            };
            const signed: LocalCreation = {
              ...item,
              visibility: result.creation.visibility,
              authorSignature: result.creation.authorSignature,
            };
            list = list.map((existing) =>
              existing.id === item.id ? signed : existing
            );
            changed = true;
          }
        } catch (error) {
          if (error instanceof ApiError && error.status === 409) {
            const current = (
              error.details as { current?: RemoteCreation } | null
            )?.current;

            if (current) {
              const merged = mergeRemote(current);
              const duplicate: LocalCreation = {
                ...item,
                id: crypto.randomUUID(),
                name: `${item.name} (conflito)`.slice(0, 120),
              };
              meta[`${kind}:${current.id}`] = {
                version: current.version,
                hash: hashOf(merged),
                dirty: false,
              };
              meta[`${kind}:${duplicate.id}`] = {
                version: 0,
                hash: hashOf(duplicate),
                dirty: true,
              };
              list = list.map((existing) =>
                existing.id === item.id ? merged : existing
              );
              list.push(duplicate);
              changed = true;
            } else {
              meta[key] = { ...entry, dirty: false };
            }
          } else {
            throw error;
          }
        }
      }

      for (const [key, entry] of Object.entries(meta)) {
        if (!key.startsWith(`${kind}:`) || !entry.dirty || !entry.deleted) {
          continue;
        }
        const id = key.slice(kind.length + 1);
        try {
          await creationsApi.deleteCreation(id);
        } catch {
          // já removida
        }
        delete meta[key];
        changed = true;
      }

      saveMeta(meta);
      if (changed) {
        suppressDeletionUntil = Date.now() + 1500;
        writeKind(kind, list);
        notifyKind(kind);
      }
    }
  } catch (error) {
    console.error('[creations] sync failed', error);
    schedule();
  } finally {
    running = false;
  }
}

async function pull(kind: CreationKind): Promise<void> {
  let remote: RemoteCreation[] = [];
  try {
    remote = (await creationsApi.listCreations(kind)).creations;
  } catch {
    return;
  }

  const meta = loadMeta();
  const byId = new Map<string, LocalCreation>(
    readKind(kind).map((item) => [item.id, item] as const)
  );
  let changed = false;

  for (const item of remote) {
    const merged = mergeRemote(item);
    const key = `${kind}:${item.id}`;
    const entry = meta[key];
    const existing = byId.get(item.id);

    if (!existing) {
      byId.set(item.id, merged);
      meta[key] = {
        version: item.version,
        hash: hashOf(merged),
        dirty: false,
      };
      changed = true;
    } else if (
      !entry?.dirty &&
      (item.version > (entry?.version ?? 0) ||
        entry.hash !== hashOf(merged) ||
        (!existing.authorSignature && Boolean(merged.authorSignature)))
    ) {
      byId.set(item.id, merged);
      meta[key] = {
        version: item.version,
        hash: hashOf(merged),
        dirty: false,
      };
      changed = true;
    }
  }

  for (const item of byId.values()) {
    const key = `${kind}:${item.id}`;
    if (!meta[key]) {
      meta[key] = { version: 0, hash: hashOf(item), dirty: true };
    }
  }

  saveMeta(meta);
  if (changed) {
    suppressDeletionUntil = Date.now() + 1500;
    writeKind(kind, [...byId.values()]);
    notifyKind(kind);
  }
}

async function bootstrap(kind: CreationKind): Promise<void> {
  await pull(kind);
  await flush();
}

export function startCreationSync(nextAccountId: string | null): void {
  accountId = nextAccountId;
  if (!nextAccountId) return;

  if (!listening) {
    for (const kind of KINDS) {
      window.addEventListener(KIND_CONFIG[kind].event, () =>
        noteCreationChange(kind)
      );
    }
    window.addEventListener('mini-d6:sync-now', () => {
      void bootstrap('item');
      void bootstrap('monster');
    });
    window.addEventListener('online', () => {
      void flush();
    });
    listening = true;
  }

  void bootstrap('item');
  void bootstrap('monster');
}
