import { one } from './db';
import type { RoomRow } from './rooms';

export interface ShopSettings {
  enabled: boolean;
  allowMonsters: boolean;
}

export function shopSettings(room: RoomRow): ShopSettings {
  try {
    const parsed = JSON.parse(room.settings_json) as {
      shop?: { enabled?: boolean; allowMonsters?: boolean };
    };
    return {
      enabled: parsed.shop?.enabled !== false,
      allowMonsters: parsed.shop?.allowMonsters !== false,
    };
  } catch {
    return { enabled: true, allowMonsters: true };
  }
}

export async function saveShopSettings(
  env: Env,
  room: RoomRow,
  settings: ShopSettings
): Promise<void> {
  let parsed: Record<string, unknown> = {};
  try {
    const current = JSON.parse(room.settings_json) as unknown;
    if (current && typeof current === 'object' && !Array.isArray(current)) {
      parsed = current as Record<string, unknown>;
    }
  } catch {
    parsed = {};
  }

  parsed.shop = {
    enabled: settings.enabled,
    allowMonsters: settings.allowMonsters,
  };

  await env.DB.prepare('UPDATE rooms SET settings_json = ? WHERE id = ?')
    .bind(JSON.stringify(parsed), room.id)
    .run();
}

export interface AcquisitionRow {
  id: string;
  room_id: string;
  creation_id: string;
  acquired_by: string;
  character_id: string | null;
  created_at: number;
  kind: string;
  creation_name: string;
  author_email: string;
  acquired_by_name: string;
  character_name: string | null;
}

export async function findCreation(
  env: Env,
  creationId: string
): Promise<{
  id: string;
  author_id: string;
  kind: string;
  name: string;
  data_json: string;
  visibility: string;
  version: number;
  deleted_at: number | null;
  created_at: number;
  updated_at: number;
  author_email: string;
  author_name: string;
} | null> {
  return one(
    env,
    `SELECT c.id, c.author_id, c.kind, c.name, c.data_json, c.visibility, c.version,
            c.deleted_at, c.created_at, c.updated_at,
            a.email AS author_email, a.display_name AS author_name
       FROM creations c
       JOIN accounts a ON a.id = c.author_id
      WHERE c.id = ? AND c.deleted_at IS NULL`,
    creationId
  );
}
