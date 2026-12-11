import { hashPassword, requireAccount } from '../../_lib/auth';
import { exec, many, one } from '../../_lib/db';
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
  emptyState,
  expireStaleRooms,
  generateCode,
  toRoomSummary,
  type RoomRole,
  type RoomRow,
} from '../../_lib/rooms';

interface RoomListRow extends RoomRow {
  my_role: RoomRole;
  member_count: number;
  online_count: number;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    await expireStaleRooms(env);
    const rows = await many<RoomListRow>(
      env,
      `SELECT r.*, m.role AS my_role,
        (SELECT COUNT(*) FROM room_members x WHERE x.room_id = r.id) AS member_count,
        (SELECT COUNT(*) FROM room_presence p WHERE p.room_id = r.id AND p.last_seen > ?) AS online_count
       FROM rooms r
       JOIN room_members m ON m.room_id = r.id
      WHERE m.account_id = ? AND r.status = 'open'
      ORDER BY r.last_active_at DESC
      LIMIT 50`,
      Date.now() - ONLINE_WINDOW_MS,
      account.id
    );

    return json({
      rooms: rows.map((row) => ({
        ...toRoomSummary(
          row,
          row.my_role,
          Number(row.member_count),
          Number(row.online_count)
        ),
        isActive: row.id === account.active_room_id,
      })),
    });
  });

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const allowed = await consume(env, 'room-create', account.id, 5, 60 * 60 * 1000);
    if (!allowed) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas salas criadas. Aguarde um pouco.'
      );
    }

    const body = await readJson(request);
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    if (name.length < 2) {
      throw new ApiError(400, 'invalid_room_name', 'Dê um nome à sala.');
    }

    const password =
      typeof body.password === 'string' && body.password ? body.password : '';
    if (password && (password.length < 4 || password.length > 64)) {
      throw new ApiError(
        400,
        'invalid_password',
        'A senha da sala deve ter entre 4 e 64 caracteres.'
      );
    }

    const passwordHash = password ? await hashPassword(password) : null;
    const now = Date.now();
    const roomId = crypto.randomUUID();

    let code = '';
    let inserted = false;
    for (let attempt = 0; attempt < 5 && !inserted; attempt += 1) {
      code = generateCode();
      const existing = await one<{ id: string }>(
        env,
        'SELECT id FROM rooms WHERE code = ?',
        code
      );
      if (existing) continue;

      try {
        await exec(
          env,
          'INSERT INTO rooms (id, code, name, password_hash, gm_account_id, status, settings_json, created_at, last_active_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          roomId,
          code,
          name,
          passwordHash,
          account.id,
          'open',
          '{}',
          now,
          now
        );
        inserted = true;
      } catch {
        inserted = false;
      }
    }

    if (!inserted) {
      throw new ApiError(
        500,
        'code_generation_failed',
        'Não foi possível gerar um código. Tente novamente.'
      );
    }

    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO room_members (room_id, account_id, role, joined_at) VALUES (?, ?, ?, ?)'
      ).bind(roomId, account.id, 'gm', now),
      env.DB.prepare(
        'INSERT INTO room_state (room_id, version, state_json, updated_at) VALUES (?, 0, ?, ?)'
      ).bind(roomId, JSON.stringify(emptyState()), now),
      env.DB.prepare(
        'INSERT INTO room_presence (room_id, account_id, last_seen) VALUES (?, ?, ?)'
      ).bind(roomId, account.id, now),
    ]);

    return json(
      {
        room: toRoomSummary(
          {
            id: roomId,
            code,
            name,
            password_hash: passwordHash,
            gm_account_id: account.id,
            status: 'open',
            settings_json: '{}',
            created_at: now,
            last_active_at: now,
          },
          'gm',
          1,
          1
        ),
      },
      { status: 201 }
    );
  });
