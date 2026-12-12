import { api } from './http';
import type { CreationKind, RemoteCreation } from './creations';

export interface ShopSettings {
  enabled: boolean;
  allowMonsters: boolean;
}

export interface ShopCreation extends RemoteCreation {
  visibility: 'private' | 'public';
  acquiredByMe: boolean;
}

export interface ShopAcquisition {
  id?: string;
  creationId: string;
  kind: CreationKind;
  name: string;
  authorSignature: string;
  acquiredByName: string;
  characterName: string | null;
  createdAt?: number;
}

export interface ShopPayload {
  settings: ShopSettings;
  role: 'gm' | 'player' | 'spectator';
  items: ShopCreation[];
  monsters: ShopCreation[];
  acquisitions: ShopAcquisition[];
}

export function getShop(code: string): Promise<ShopPayload> {
  return api(`/api/rooms/${code}/shop`);
}

export function updateShop(
  code: string,
  settings: ShopSettings
): Promise<{ settings: ShopSettings }> {
  return api(`/api/rooms/${code}/shop`, { method: 'PATCH', body: settings });
}

export function acquireCreation(
  code: string,
  creationId: string,
  characterId?: string
): Promise<{ creation: RemoteCreation; acquisition: ShopAcquisition }> {
  return api(`/api/rooms/${code}/shop/acquire`, {
    method: 'POST',
    body: { creationId, characterId },
  });
}
