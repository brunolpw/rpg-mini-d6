/**
 * Contrato mínimo de uma ficha vinda do cliente.
 * O servidor não tenta reconstruir a ficha: valida identidade e tamanho
 * e guarda o JSON como o cliente enviou.
 */

export const MAX_SHEET_ID_LENGTH = 64;
export const MAX_SHEET_NAME_LENGTH = 120;
export const MAX_SHEET_BYTES = 64 * 1024;

export interface SheetPayload {
  id: string;
  name: string;
  [key: string]: unknown;
}

export function isValidSheetId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length >= 8 &&
    value.length <= MAX_SHEET_ID_LENGTH &&
    /^[A-Za-z0-9_-]+$/.test(value)
  );
}

export function isValidSheetName(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= MAX_SHEET_NAME_LENGTH
  );
}

export function sheetByteSize(value: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(value)).length;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

export function isValidSheetPayload(value: unknown): value is SheetPayload {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const sheet = value as Record<string, unknown>;
  return (
    isValidSheetId(sheet.id) &&
    isValidSheetName(sheet.name) &&
    sheetByteSize(sheet) <= MAX_SHEET_BYTES
  );
}
