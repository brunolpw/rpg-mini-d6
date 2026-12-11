import { requireAccount } from '../../../_lib/auth';
import { one } from '../../../_lib/db';
import { ApiError, handle, json } from '../../../_lib/http';
import {
  codeFromParams,
  findRoomByCode,
  listEvents,
  requireMember,
} from '../../../_lib/rooms';

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await findRoomByCode(env, code);
    if (!room) {
      throw new ApiError(404, 'room_not_found', 'Sala não encontrada.');
    }

    const role = await requireMember(env, room, account.id);

    const archive = await one<{ snapshot_json: string; closed_at: number }>(
      env,
      'SELECT snapshot_json, closed_at FROM room_archive WHERE room_id = ?',
      room.id
    );

    if (!archive) {
      throw new ApiError(
        404,
        'archive_not_found',
        'Esta mesa ainda não tem histórico.'
      );
    }

    let snapshot: unknown = null;
    try {
      snapshot = JSON.parse(archive.snapshot_json);
    } catch {
      snapshot = null;
    }

    const events = await listEvents(env, room.id, 0, 200);

    return json({
      room: {
        code: room.code,
        name: room.name,
        role,
        closedAt: archive.closed_at,
      },
      snapshot,
      events,
    });
  });
