import { requireAccount } from '../../../_lib/auth';
import { exec, many } from '../../../_lib/db';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
} from '../../../_lib/http';
import {
  ONLINE_WINDOW_MS,
  claimActiveRoom,
  codeFromParams,
  loadState,
  onlineAccounts,
  requireMember,
  requireOpenRoom,
  toRoomSummary,
  touchPresence,
  type RoomRole,
} from '../../../_lib/rooms';

interface MemberRow {
  account_id: string;
  display_name: string;
  role: RoomRole;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    await claimActiveRoom(env, account, room);
    await touchPresence(env, room.id, account.id);

    const members = await many<MemberRow>(
      env,
      `SELECT m.account_id, a.display_name, m.role
         FROM room_members m
         JOIN accounts a ON a.id = m.account_id
        WHERE m.room_id = ?
        ORDER BY m.joined_at ASC`,
      room.id
    );
    const online = new Set(await onlineAccounts(env, room.id));

    return json({
      room: toRoomSummary(
        room,
        role,
        members.length,
        members.filter((member) => online.has(member.account_id)).length
      ),
      members: members.map((member) => ({
        accountId: member.account_id,
        displayName: member.display_name,
        role: member.role,
        online: online.has(member.account_id),
      })),
      online: [...online],
    });
  });

export const onRequestDelete: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    if (role !== 'gm') {
      throw new ApiError(403, 'not_gm', 'Só o mestre pode encerrar a sala.');
    }

    const { state, version } = await loadState(env, room.id);
    const now = Date.now();

    await env.DB.batch([
      env.DB.prepare(
        'INSERT OR REPLACE INTO room_archive (room_id, snapshot_json, closed_at) VALUES (?, ?, ?)'
      ).bind(
        room.id,
        JSON.stringify({ state, version, closedBy: account.id }),
        now
      ),
      env.DB.prepare(
        "UPDATE rooms SET status = 'closed', last_active_at = ? WHERE id = ?"
      ).bind(now, room.id),
      env.DB.prepare('DELETE FROM room_presence WHERE room_id = ?').bind(room.id),
      env.DB.prepare(
        'UPDATE accounts SET active_room_id = NULL, active_room_seen_at = NULL WHERE active_room_id = ?'
      ).bind(room.id),
    ]);

    return json({ ok: true });
  });
