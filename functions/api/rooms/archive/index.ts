import { requireAccount } from '../../../_lib/auth';
import { many } from '../../../_lib/db';
import { handle, json } from '../../../_lib/http';
import type { RoomRole } from '../../../_lib/rooms';

interface ArchiveRow {
  code: string;
  name: string;
  role: RoomRole;
  closed_at: number;
  snapshot_json: string;
  event_count: number;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    const account = await requireAccount(env, request);

    const rows = await many<ArchiveRow>(
      env,
      `SELECT r.code, r.name, m.role, a.closed_at, a.snapshot_json,
        (SELECT COUNT(*) FROM room_events e WHERE e.room_id = r.id) AS event_count
       FROM room_archive a
       JOIN rooms r ON r.id = a.room_id
       JOIN room_members m ON m.room_id = r.id
      WHERE m.account_id = ?
      ORDER BY a.closed_at DESC
      LIMIT 30`,
      account.id
    );

    return json({
      rooms: rows.map((row) => {
        let roster: string[] = [];
        let rounds = 1;
        try {
          const snapshot = JSON.parse(row.snapshot_json) as {
            state?: {
              roster?: Record<string, { name?: string }>;
              combat?: { round?: number };
            };
          };
          roster = Object.values(snapshot.state?.roster ?? {})
            .map((entry) => entry?.name ?? '')
            .filter(Boolean)
            .slice(0, 12);
          rounds = Number(snapshot.state?.combat?.round) || 1;
        } catch {
          roster = [];
        }

        return {
          code: row.code,
          name: row.name,
          role: row.role,
          closedAt: row.closed_at,
          eventCount: Number(row.event_count) || 0,
          roster,
          rounds,
        };
      }),
    });
  });
