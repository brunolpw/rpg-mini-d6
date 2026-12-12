import { requireAccount } from '../../../_lib/auth';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import { consume } from '../../../_lib/rate-limit';
import {
  appendEvent,
  canPlay,
  claimActiveRoom,
  codeFromParams,
  requireMember,
  requireOpenRoom,
} from '../../../_lib/rooms';

export const onRequestPost: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    if (!canPlay(role)) {
      throw new ApiError(
        403,
        'spectator_read_only',
        'Convidados só podem assistir à mesa.'
      );
    }

    await claimActiveRoom(env, account, room);

    if (!(await consume(env, 'room-chat', account.id, 20, 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas mensagens em pouco tempo. Aguarde.');
    }

    const body = await readJson(request);
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (!text) {
      throw new ApiError(400, 'empty_message', 'Escreva uma mensagem.');
    }

    const event = await appendEvent(env, room.id, 'chat', account.id, {
      name: account.display_name,
      text: text.slice(0, 500),
    });

    return json({ event });
  });
