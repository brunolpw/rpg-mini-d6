import { requireAccount } from '../../../_lib/auth';
import { exec } from '../../../_lib/db';
import { assertSameOrigin, handle, json } from '../../../_lib/http';
import {
  codeFromParams,
  findRoomByCode,
  releaseActiveRoom,
} from '../../../_lib/rooms';

export const onRequestPost: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await findRoomByCode(env, code);

    if (!room) return json({ ok: true });

    await releaseActiveRoom(env, account.id, room.id);
    await exec(
      env,
      'DELETE FROM room_presence WHERE room_id = ? AND account_id = ?',
      room.id,
      account.id
    );

    return json({ ok: true });
  });
