import { requireAccount } from '../../../../_lib/auth';
import { one } from '../../../../_lib/db';
import { ApiError, handle, json } from '../../../../_lib/http';
import {
  codeFromParams,
  findRoomByCode,
  loadState,
  requireMember,
} from '../../../../_lib/rooms';

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await findRoomByCode(env, code);
    if (!room) {
      throw new ApiError(404, 'room_not_found', 'Sala não encontrada.');
    }

    await requireMember(env, room, account.id);

    const rawId = params.characterId;
    const characterId = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!characterId) {
      throw new ApiError(400, 'invalid_character', 'Personagem inválido.');
    }

    const { state } = await loadState(env, room.id);
    const entry = state.roster[characterId];
    if (!entry) {
      throw new ApiError(
        404,
        'character_not_in_room',
        'Personagem não está na mesa.'
      );
    }
    if (entry.shareMode !== 'full') {
      throw new ApiError(
        403,
        'sheet_private',
        'O jogador não compartilhou a ficha completa.'
      );
    }

    const row = await one<{
      id: string;
      name: string;
      data_json: string;
      updated_at: number;
    }>(
      env,
      'SELECT id, name, data_json, updated_at FROM characters WHERE id = ? AND account_id = ? AND deleted_at IS NULL',
      characterId,
      entry.accountId
    );

    if (!row) {
      throw new ApiError(
        410,
        'sheet_unavailable',
        'A ficha não está mais disponível.'
      );
    }

    let data: unknown = null;
    try {
      data = JSON.parse(row.data_json);
    } catch {
      throw new ApiError(500, 'sheet_corrupt', 'Ficha ilegível.');
    }

    return json({
      character: {
        id: row.id,
        name: row.name,
        updatedAt: row.updated_at,
        data,
      },
    });
  });
