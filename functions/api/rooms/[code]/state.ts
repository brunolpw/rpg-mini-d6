import { requireAccount } from '../../../_lib/auth';
import { handle, json } from '../../../_lib/http';
import {
  claimActiveRoom,
  codeFromParams,
  listEvents,
  loadState,
  onlineAccounts,
  requireMember,
  requireOpenRoom,
  touchPresence,
} from '../../../_lib/rooms';

function toInt(value: string | null, fallback: number): number {
  if (value === null || value === '') return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    await requireMember(env, room, account.id);
    await claimActiveRoom(env, account, room);

    await touchPresence(env, room.id, account.id);

    const url = new URL(request.url);
    const knownVersion = toInt(url.searchParams.get('version'), -1);
    const after = toInt(url.searchParams.get('after'), 0);

    const { state, version } = await loadState(env, room.id);
    const events = await listEvents(env, room.id, after);
    const online = await onlineAccounts(env, room.id);

    if (version === knownVersion && events.length === 0) {
      return new Response(null, { status: 204 });
    }

    return json({ version, state, events, online });
  });
