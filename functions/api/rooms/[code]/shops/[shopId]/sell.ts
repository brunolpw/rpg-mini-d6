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
  canPlay,
  claimActiveRoom,
  codeFromParams,
  loadState,
  requireMember,
  requireOpenRoom,
} from '../../../../../_lib/rooms';
import {
  recordShopTrade,
  shopIdFromParams,
  transactShop,
} from '../../../../../_lib/shops';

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

    if (!(await consume(env, 'npc-shop-trade', account.id, 120, 60 * 1000))) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas compras e vendas em pouco tempo. Aguarde.'
      );
    }

    const shopId = shopIdFromParams(params);
    const body = await readJson(request);
    const itemId = typeof body.itemId === 'string' ? body.itemId : '';
    if (!itemId) {
      throw new ApiError(400, 'invalid_item', 'Escolha um item.');
    }

    const characterId =
      typeof body.characterId === 'string' ? body.characterId : '';
    if (!characterId) {
      throw new ApiError(
        400,
        'character_required',
        'Publique um personagem na mesa para vender.'
      );
    }

    const { state } = await loadState(env, room.id);
    const entry = state.roster[characterId];
    if (!entry || entry.accountId !== account.id) {
      throw new ApiError(
        403,
        'not_your_character',
        'Você só pode vender para o seu personagem.'
      );
    }

    const result = await transactShop(
      env,
      room.id,
      shopId,
      'sell',
      itemId,
      body.qty
    );

    await recordShopTrade(env, {
      roomId: room.id,
      shopId,
      shopName: result.shop.name,
      kind: 'sell',
      item: result.item,
      qty: result.qty,
      unitPrice: result.unitPrice,
      total: result.total,
      accountId: account.id,
      characterId,
      characterName: entry.name,
    });

    await appendEvent(env, room.id, 'npc-shop', account.id, {
      type: 'trade',
      action: 'sell',
      shopId,
      shopName: result.shop.name,
      itemId: result.item.id,
      itemName: result.item.name,
      qty: result.qty,
      total: result.total,
      characterName: entry.name,
    });

    return json({
      item: result.item,
      qty: result.qty,
      unitPrice: result.unitPrice,
      total: result.total,
    });
  });
