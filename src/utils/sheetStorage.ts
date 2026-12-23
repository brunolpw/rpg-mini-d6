import {
  normalizeCharacter,
  type Character,
} from '../components/sheet/model';

export const SHEETS_KEY = 'mini-d6-sheets-v1';
export const SHEETS_CHANGED_EVENT = 'mini-d6:sheets-changed';

export function readSheets(): Character[] {
  try {
    const raw = localStorage.getItem(SHEETS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((sheet) => normalizeCharacter(sheet))
      : [];
  } catch {
    return [];
  }
}

function writeSheets(sheets: Character[]): void {
  try {
    localStorage.setItem(SHEETS_KEY, JSON.stringify(sheets));
  } catch {
    // quota indisponível: a sincronização continua a partir da memória
  }
}

/** Persistência local feita pela própria ficha (dispara sincronização). */
export function persistSheets(sheets: Character[]): void {
  writeSheets(sheets);
  window.dispatchEvent(
    new CustomEvent(SHEETS_CHANGED_EVENT, { detail: { sheets } })
  );
}

/** Aplica fichas vindas do servidor sem marcar alteração local. */
export function applyRemoteSheets(sheets: Character[]): void {
  const normalized = sheets.map((sheet) => normalizeCharacter(sheet));
  writeSheets(normalized);
  window.dispatchEvent(
    new CustomEvent('mini-d6:data-imported', { detail: { kind: 'sheet' } })
  );
}
