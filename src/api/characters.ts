import { api } from './http';
import type { RemoteCharacter } from './types';

interface CharacterPayload {
  id: string;
  name: string;
  data: unknown;
}

export function listCharacters(): Promise<{ characters: RemoteCharacter[] }> {
  return api('/api/characters');
}

export function getCharacter(
  id: string
): Promise<{ character: RemoteCharacter }> {
  return api(`/api/characters/${encodeURIComponent(id)}`);
}

export function createCharacter(
  payload: CharacterPayload
): Promise<{ character: RemoteCharacter }> {
  return api('/api/characters', { method: 'POST', body: payload });
}

export function updateCharacter(
  id: string,
  payload: CharacterPayload & { version: number }
): Promise<{ character: RemoteCharacter }> {
  return api(`/api/characters/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteCharacter(id: string): Promise<{ ok: boolean }> {
  return api(`/api/characters/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function importCharacters(
  characters: CharacterPayload[]
): Promise<{ imported: number; skipped: number }> {
  return api('/api/characters/import', {
    method: 'POST',
    body: { characters },
  });
}
