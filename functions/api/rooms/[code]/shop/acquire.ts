import { requireAccount } from '../../../../_lib/auth';
import { exec, one } from '../../../../_lib/db';
import {
  authorSignature,
  toRemoteCreation,
} from '../../../../_lib/creations';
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
  canPlay,
  claimActiveRoom,
  codeFromParams,
  loadState,
  requireMember,
  requireOpenRoom,
} from '../../../../_lib/rooms';
import { findCreation, shopSettings } from '../../../../_lib/shop';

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

    if (!(await consume(env, 'shop-acquire', account.id, 30, 60 * 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas importações. Aguarde um pouco.');
    }

    const body = await readJson(request);
    const creationId =
      typeof body.creationId === 'string' ? body.creationId : '';
    if (!creationId) {
      throw new ApiError(400, 'invalid_creation', 'Escolha uma criação.');
    }

    const settings = shopSettings(room);
    if (!settings.enabled) {
      throw new ApiError(403, 'shop_disabled', 'A loja desta mesa está desligada.');
    }

    const creation = await findCreation(env, creationId);
    if (!creation) {
      throw new ApiError(404, 'creation_not_found', 'Criação não encontrada.');
    }
    if (creation.author_id !== account.id && creation.visibility !== 'public') {
      throw new ApiError(
        403,
        'creation_private',
        'Esta criação não está disponível publicamente.'
      );
    }

    const kind = creation.kind === 'monster' ? 'monster' : 'item';
    if (kind === 'monster' && !settings.allowMonsters) {
      throw new ApiError(
        403,
        'monsters_disabled',
        'O mestre não liberou monstros nesta mesa.'
      );
    }

    let characterId: string | null = null;
    let characterName: string | null = null;

    if (kind === 'item') {
      characterId =
        typeof body.characterId === 'string' ? body.characterId : '';
      if (!characterId) {
        throw new ApiError(
          400,
          'character_required',
          'Publique um personagem para receber o item.'
        );
      }

      const { state } = await loadState(env, room.id);
      const entry = state.roster[characterId];
      if (!entry || entry.accountId !== account.id) {
        throw new ApiError(
          403,
          'not_your_character',
          'Você só pode dar o item ao seu personagem.'
        );
      }
      characterName = entry.name;
    }

    const author = {
      signature: authorSignature(creation.author_email),
      name: creation.author_name,
    };
    const remote = toRemoteCreation(creation, author);

    const existing = await one<{ id: string }>(
      env,
      'SELECT id FROM room_acquisitions WHERE room_id = ? AND creation_id = ? AND acquired_by = ?',
      room.id,
      creationId,
      account.id
    );

    if (!existing) {
      const now = Date.now();
      await exec(
        env,
        'INSERT INTO room_acquisitions (id, room_id, creation_id, acquired_by, character_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        crypto.randomUUID(),
        room.id,
        creationId,
        account.id,
        characterId,
        now
      );

      await appendEvent(env, room.id, 'shop', account.id, {
        action: 'acquire',
        creationId,
        kind,
        name: creation.name,
        authorSignature: author.signature,
        characterName,
      });
    }

    return json({
      creation: remote,
      acquisition: {
        creationId,
        kind,
        name: creation.name,
        authorSignature: author.signature,
        acquiredByName: account.display_name,
        characterName,
      },
    });
  });
