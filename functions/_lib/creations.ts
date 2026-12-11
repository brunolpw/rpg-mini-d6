import { ApiError } from './http';
import {
  isValidSheetId,
  isValidSheetName,
  sheetByteSize,
} from '../../src/shared/sheet';

export type CreationKind = 'item' | 'monster';
export type CreationVisibility = 'private' | 'public';

const MAX_CREATION_BYTES = 32 * 1024;

export interface CreationRow {
  id: string;
  author_id: string;
  kind: string;
  name: string;
  data_json: string;
  visibility: string;
  version: number;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

/** `bruno@email.com` → `@bruno` */
export function authorSignature(email: string): string {
  const local = (email.split('@')[0] ?? '').trim().toLowerCase();
  return `@${local.slice(0, 32) || 'aventureiro'}`;
}

export function parseKind(value: unknown): CreationKind {
  if (value === 'item' || value === 'monster') return value;
  throw new ApiError(400, 'invalid_kind', 'Tipo de criação inválido.');
}

export function parseVisibility(value: unknown): CreationVisibility {
  return value === 'public' ? 'public' : 'private';
}

export function validateCreation(
  id: unknown,
  name: unknown,
  data: unknown
): { id: string; name: string } {
  if (!isValidSheetId(id)) {
    throw new ApiError(400, 'invalid_creation', 'Identificador inválido.');
  }
  if (!isValidSheetName(name)) {
    throw new ApiError(400, 'invalid_creation', 'Nome inválido.');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new ApiError(400, 'invalid_creation', 'Conteúdo inválido.');
  }
  if (sheetByteSize(data) > MAX_CREATION_BYTES) {
    throw new ApiError(
      400,
      'invalid_creation',
      'Criação maior que o limite de 32 KB.'
    );
  }
  return { id, name };
}

export function parseData(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function toRemoteCreation(
  row: CreationRow,
  author: { signature: string; name: string }
) {
  return {
    id: row.id,
    kind: row.kind as CreationKind,
    name: row.name,
    version: row.version,
    visibility: parseVisibility(row.visibility),
    authorSignature: author.signature,
    authorName: author.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    data: parseData(row.data_json),
  };
}
