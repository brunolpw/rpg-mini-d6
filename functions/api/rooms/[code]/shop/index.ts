import { requireAccount } from '../../../../_lib/auth';
import { many } from '../../../../_lib/db';
import {
  authorSignature,
  parseVisibility,
  toRemoteCreation,
  type CreationRow,
} from '../../../../_lib/creations';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../../_lib/http';
import {
  claimActiveRoom,
  codeFromParams,
  requireMember,
  requireOpenRoom,
  type RoomRole,
} from '../../../../_lib/rooms';
import {
  saveShopSettings,
  shopSettings,
  type AcquisitionRow,
} from '../../../../_lib/shop';

interface CatalogRow extends CreationRow {
  email: string;
  display_name: string;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    await claimActiveRoom(env, account, room);

    const settings = shopSettings(room);
    if (!settings.enabled) {
      return json({
        settings,
        role,
        items: [],
        monsters: [],
        acquisitions: [],
      });
    }

    const [publicRows, ownRows, acquisitions, mine] = await Promise.all([
      many<CatalogRow>(
        env,
        `SELECT c.*, a.email, a.display_name
           FROM creations c
           JOIN accounts a ON a.id = c.author_id
          WHERE c.visibility = 'public' AND c.deleted_at IS NULL
          ORDER BY c.updated_at DESC
          LIMIT 100`
      ),
      many<CatalogRow>(
        env,
        `SELECT c.*, a.email, a.display_name
           FROM creations c
           JOIN accounts a ON a.id = c.author_id
          WHERE c.author_id = ? AND c.deleted_at IS NULL
          ORDER BY c.updated_at DESC
          LIMIT 100`,
        account.id
      ),
      many<AcquisitionRow>(
        env,
        `SELECT ra.id, ra.room_id, ra.creation_id, ra.acquired_by, ra.character_id, ra.created_at,
                c.kind, c.name AS creation_name, a.email AS author_email,
                a2.display_name AS acquired_by_name, ch.name AS character_name
           FROM room_acquisitions ra
           JOIN creations c ON c.id = ra.creation_id
           JOIN accounts a ON a.id = c.author_id
           JOIN accounts a2 ON a2.id = ra.acquired_by
           LEFT JOIN characters ch ON ch.id = ra.character_id
          WHERE ra.room_id = ?
          ORDER BY ra.created_at DESC
          LIMIT 100`,
        room.id
      ),
      many<{ creation_id: string }>(
        env,
        'SELECT creation_id FROM room_acquisitions WHERE room_id = ? AND acquired_by = ?',
        room.id,
        account.id
      ),
    ]);

    const mineSet = new Set(mine.map((row) => row.creation_id));
    const byId = new Map<string, CatalogRow>();
    for (const row of [...publicRows, ...ownRows]) byId.set(row.id, row);

    const items: unknown[] = [];
    const monsters: unknown[] = [];

    for (const row of byId.values()) {
      const remote = toRemoteCreation(row, {
        signature: authorSignature(row.email),
        name: row.display_name,
      });
      const enriched = {
        ...remote,
        visibility: parseVisibility(row.visibility),
        acquiredByMe: mineSet.has(row.id),
      };
      if (row.kind === 'monster') monsters.push(enriched);
      else items.push(enriched);
    }

    return json({
      settings,
      role,
      items,
      monsters: settings.allowMonsters ? monsters : [],
      acquisitions: acquisitions.map((row) => ({
        id: row.id,
        creationId: row.creation_id,
        kind: row.kind,
        name: row.creation_name,
        authorSignature: authorSignature(row.author_email),
        acquiredByName: row.acquired_by_name,
        characterName: row.character_name,
        createdAt: row.created_at,
      })),
    });
  });

export const onRequestPatch: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role: RoomRole = await requireMember(env, room, account.id);

    if (role !== 'gm') {
      throw new ApiError(403, 'not_gm', 'Só o mestre ajusta a loja.');
    }

    await claimActiveRoom(env, account, room);

    const body = await readJson(request);
    const settings = {
      enabled: body.enabled !== false,
      allowMonsters: body.allowMonsters !== false,
    };

    await saveShopSettings(env, room, settings);
    return json({ settings });
  });
