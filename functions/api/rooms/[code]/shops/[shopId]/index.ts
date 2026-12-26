import { requireAccount } from '../../../../../_lib/auth';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../../../_lib/http';
import { consume } from '../../../../../_lib/rate-limit';
import {
  appendEvent,
  claimActiveRoom,
  codeFromParams,
  requireMember,
  requireOpenRoom,
} from '../../../../../_lib/rooms';
import {
  deleteShop,
  normalizeShopInput,
  setShopVisibility,
  shopIdFromParams,
  updateShop,
} from '../../../../../_lib/shops';

async function requireGmContext(
  request: Request,
  env: Env,
  params: Record<string, string | string[]>,
  rateScope: string
) {
  assertSameOrigin(request, env);
  const account = await requireAccount(env, request);
  const code = codeFromParams(params);
  const room = await requireOpenRoom(env, code);
  const role = await requireMember(env, room, account.id);

  if (role !== 'gm') {
    throw new ApiError(
      403,
      'not_gm',
      'Só o mestre pode ajustar as lojas dos NPCs.'
    );
  }

  await claimActiveRoom(env, account, room);

  if (!(await consume(env, rateScope, account.id, 120, 60 * 1000))) {
    throw new ApiError(
      429,
      'rate_limited',
      'Muitas alterações nas lojas em pouco tempo. Aguarde.'
    );
  }

  return { account, room, shopId: shopIdFromParams(params) };
}

export const onRequestPut: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const { account, room, shopId } = await requireGmContext(
      request,
      env,
      params,
      'npc-shop-write'
    );
    const body = await readJson(request);
    const input = normalizeShopInput(body);
    const expectedVersion = Number(body.version);
    const shop = await updateShop(
      env,
      room.id,
      shopId,
      expectedVersion,
      input
    );

    await appendEvent(env, room.id, 'npc-shop', account.id, {
      type: 'shops',
      action: 'changed',
    });

    return json({ shop });
  });

export const onRequestPatch: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const { account, room, shopId } = await requireGmContext(
      request,
      env,
      params,
      'npc-shop-write'
    );
    const body = await readJson(request);
    if (typeof body.visible !== 'boolean') {
      throw new ApiError(400, 'invalid_visibility', 'Visibilidade inválida.');
    }
    const shop = await setShopVisibility(env, room.id, shopId, body.visible);

    await appendEvent(env, room.id, 'npc-shop', account.id, {
      type: 'shops',
      action: 'changed',
    });

    return json({ shop });
  });

export const onRequestDelete: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const { account, room, shopId } = await requireGmContext(
      request,
      env,
      params,
      'npc-shop-write'
    );
    const removed = await deleteShop(env, room.id, shopId);
    if (!removed) {
      throw new ApiError(404, 'shop_not_found', 'Loja não encontrada.');
    }

    await appendEvent(env, room.id, 'npc-shop', account.id, {
      type: 'shops',
      action: 'changed',
    });

    return json({ ok: true });
  });
