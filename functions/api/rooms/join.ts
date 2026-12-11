import { requireAccount, verifyPassword } from '../../_lib/auth';
import { exec, one } from '../../_lib/db';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../_lib/http';
import { consume } from '../../_lib/rate-limit';
import {
  ONLINE_WINDOW_MS,
  claimActiveRoom,
  normalizeCode,
  roleFor,
  toRoomSummary,
  touchPresence,
  findRoomByCode,
} from '../../_lib/rooms';

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const body = await readJson(request);

    const code = normalizeCode(body.code);
    if (!code) {
      throw new ApiError(400, 'invalid_code', 'Código de sala inválido.');
    }

    const allowed = await consume(env, 'room-join', account.id, 12, 15 * 60 * 1000);
    if (!allowed) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas tentativas de entrar em salas. Aguarde.'
      );
    }

    const room = await findRoomByCode(env, code);
    if (!room) {
      throw new ApiError(404, 'room_not_found', 'Sala não encontrada.');
    }
    if (room.status !== 'open') {
      throw new ApiError(410, 'room_closed', 'Esta sala foi encerrada.');
    }

    let role = await roleFor(env, room.id, account.id);

    if (!role) {
      if (room.password_hash) {
        const password =
          typeof body.password === 'string' ? body.password : '';
        const valid = password
          ? await verifyPassword(password, room.password_hash)
          : false;
        if (!valid) {
          throw new ApiError(403, 'invalid_password', 'Senha da sala incorreta.');
        }
      }

      role = body.asSpectator ? 'spectator' : 'player';
      await exec(
        env,
        'INSERT OR IGNORE INTO room_members (room_id, account_id, role, joined_at) VALUES (?, ?, ?, ?)',
        room.id,
        account.id,
        role,
        Date.now()
      );
    }

    await claimActiveRoom(env, account, room);
    await touchPresence(env, room.id, account.id);

    const counts = await one<{ member_count: number; online_count: number }>(
      env,
      `SELECT
        (SELECT COUNT(*) FROM room_members WHERE room_id = ?) AS member_count,
        (SELECT COUNT(*) FROM room_presence WHERE room_id = ? AND last_seen > ?) AS online_count`,
      room.id,
      room.id,
      Date.now() - ONLINE_WINDOW_MS
    );

    return json({
      room: toRoomSummary(
        room,
        role,
        Number(counts?.member_count ?? 1),
        Number(counts?.online_count ?? 1)
      ),
    });
  });
