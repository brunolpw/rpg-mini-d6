import { requireAccount } from '../../../../_lib/auth';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../../_lib/http';
import { consume } from '../../../../_lib/rate-limit';
import {
  appendEvent,
  claimActiveRoom,
  codeFromParams,
  requireMember,
  requireOpenRoom,
  touchPresence,
} from '../../../../_lib/rooms';
import {
  createShop,
  listShops,
  normalizeShopInput,
} from '../../../../_lib/shops';

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    await claimActiveRoom(env, account, room);
    await touchPresence(env, room.id, account.id);

    const shops = await listShops(env, room.id, role === 'gm');
    return json({ role, shops });
  });

export const onRequestPost: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    if (role !== 'gm') {
      throw new ApiError(403, 'not_gm', 'Só o mestre pode criar lojas.');
    }

    await claimActiveRoom(env, account, room);

    if (!(await consume(env, 'npc-shop-write', account.id, 120, 60 * 1000))) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas alterações nas lojas em pouco tempo. Aguarde.'
      );
    }

    const input = normalizeShopInput(await readJson(request));
    const shop = await createShop(env, room.id, input);

    await appendEvent(env, room.id, 'npc-shop', account.id, {
      type: 'shops',
      action: 'changed',
    });

    return json({ shop }, { status: 201 });
  });
