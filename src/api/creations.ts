import { api } from './http';

export type CreationKind = 'item' | 'monster';
export type CreationVisibility = 'private' | 'public';

export interface RemoteCreation {
  id: string;
  kind: CreationKind;
  name: string;
  version: number;
  visibility: CreationVisibility;
  authorSignature: string;
  authorName: string;
  createdAt: number;
  updatedAt: number;
  data: Record<string, unknown> | null;
}

interface CreationPayload {
  id: string;
  name: string;
  visibility: CreationVisibility;
  data: Record<string, unknown>;
}

export function listCreations(
  kind: CreationKind
): Promise<{ creations: RemoteCreation[] }> {
  return api(`/api/creations?kind=${kind}`);
}

export function createCreation(
  kind: CreationKind,
  payload: CreationPayload
): Promise<{ creation: RemoteCreation }> {
  return api('/api/creations', {
    method: 'POST',
    body: { ...payload, kind },
  });
}

export function updateCreation(
  id: string,
  payload: CreationPayload & { version: number }
): Promise<{ creation: RemoteCreation }> {
  return api(`/api/creations/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteCreation(id: string): Promise<{ ok: boolean }> {
  return api(`/api/creations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function importCreations(
  kind: CreationKind,
  creations: CreationPayload[]
): Promise<{ imported: number; skipped: number }> {
  return api('/api/creations/import', {
    method: 'POST',
    body: { kind, creations },
  });
}

export function listCatalog(
  kind: CreationKind
): Promise<{ creations: RemoteCreation[] }> {
  return api(`/api/creations/catalog?kind=${kind}`);
}
