import { requireAccount } from '../../../_lib/auth';
import { handle } from '../../../_lib/http';
import {
  claimActiveRoom,
  codeFromParams,
  requireMember,
  requireOpenRoom,
  touchPresence,
} from '../../../_lib/rooms';

/**
 * Handshake do WebSocket da sala.
 *
 * A autenticação e a autorização acontecem aqui, no Pages Function. O pedido
 * de upgrade é encaminhado ao Durable Object com a identidade já resolvida.
 */
export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }

    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    await claimActiveRoom(env, account, room);
    await touchPresence(env, room.id, account.id);

    if (!env.ROOM_CHANNEL) {
      return new Response('Realtime unavailable', { status: 503 });
    }

    const id = env.ROOM_CHANNEL.idFromName(room.id);
    const stub = env.ROOM_CHANNEL.get(id);

    const headers = new Headers();
    headers.set('Upgrade', 'websocket');
    headers.set('Connection', 'Upgrade');
    headers.set('X-Room-Id', room.id);
    headers.set('X-Account-Id', account.id);
    headers.set('X-Role', role);
    headers.set('X-Name', encodeURIComponent(account.display_name));

    return stub.fetch(
      new Request('https://room-channel/connect', {
        method: 'GET',
        headers,
      })
    );
  });
