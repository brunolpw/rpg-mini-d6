import { requireAccount } from '../../../_lib/auth';
import { one } from '../../../_lib/db';
import { consume } from '../../../_lib/rate-limit';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import {
  MAX_ROSTER,
  appendEvent,
  canPlay,
  claimActiveRoom,
  codeFromParams,
  conditionsFromSheet,
  mutateState,
  requireMember,
  requireOpenRoom,
  summaryFromSheet,
} from '../../../_lib/rooms';

interface CharacterRow {
  id: string;
  name: string;
  data_json: string;
}

function parseSheet(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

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

    if (!(await consume(env, 'room-character', account.id, 40, 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas atualizações seguidas. Aguarde.');
    }

    const body = await readJson(request);
    const characterId =
      typeof body.characterId === 'string' ? body.characterId : '';
    if (!characterId) {
      throw new ApiError(400, 'invalid_character', 'Escolha uma ficha.');
    }

    const row = await one<CharacterRow>(
      env,
      'SELECT id, name, data_json FROM characters WHERE id = ? AND account_id = ? AND deleted_at IS NULL',
      characterId,
      account.id
    );
    if (!row) {
      throw new ApiError(404, 'sheet_not_found', 'Ficha não encontrada.');
    }

    const sheet = parseSheet(row.data_json);
    let wasPresent = false;

    const result = await mutateState(env, room.id, (state) => {
      wasPresent = Boolean(state.roster[row.id]);
      for (const [id, entry] of Object.entries(state.roster)) {
        if (entry.accountId === account.id) delete state.roster[id];
      }

      if (Object.keys(state.roster).length >= MAX_ROSTER) {
        throw new ApiError(409, 'room_full', 'A mesa já está cheia.');
      }

      state.roster[row.id] = {
        accountId: account.id,
        name: row.name,
        summary: summaryFromSheet(sheet),
        conditions: conditionsFromSheet(sheet),
        shareMode: body.shareFull === true ? 'full' : 'summary',
        updatedAt: Date.now(),
      };

      if (
        state.combat.active &&
        !state.combat.order.includes(row.id)
      ) {
        state.combat.order.push(row.id);
      }
    });

    if (!wasPresent) {
      await appendEvent(env, room.id, 'system', account.id, {
        type: 'character',
        action: 'join',
        characterId: row.id,
        name: row.name,
      });
    }

    return json({ ok: true, version: result.version });
  });

export const onRequestDelete: PagesFunction<Env> = ({
  request,
  env,
  params,
}) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    if (!canPlay(role)) {
      throw new ApiError(403, 'spectator_read_only', 'Convidados só assistem.');
    }
    await claimActiveRoom(env, account, room);

    const removed = await mutateState(env, room.id, (state) => {
      for (const [id, entry] of Object.entries(state.roster)) {
        if (entry.accountId === account.id) delete state.roster[id];
      }
      state.combat.order = state.combat.order.filter(
        (id) => state.roster[id] !== undefined
      );
      if (state.combat.order.length === 0) {
        state.combat.active = false;
        state.combat.turnIndex = 0;
      }
    });

    return json({ ok: true, version: removed.version });
  });
