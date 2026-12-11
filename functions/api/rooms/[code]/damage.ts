import { requireAccount } from '../../../_lib/auth';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import {
  appendEvent,
  canPlay,
  claimActiveRoom,
  codeFromParams,
  mutateState,
  requireMember,
  requireOpenRoom,
} from '../../../_lib/rooms';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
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
    const body = await readJson(request);
    const characterId =
      typeof body.characterId === 'string' ? body.characterId : '';
    if (!characterId) {
      throw new ApiError(400, 'invalid_character', 'Escolha um personagem.');
    }

    const pvDelta = Number(body.pvDelta) || 0;
    const ppDelta = Number(body.ppDelta) || 0;
    const addCondition =
      typeof body.addCondition === 'string'
        ? body.addCondition.trim().slice(0, 60)
        : '';
    const removeCondition =
      typeof body.removeCondition === 'string'
        ? body.removeCondition.trim().slice(0, 60)
        : '';

    let detail: Record<string, unknown> | null = null;

    const result = await mutateState(env, room.id, (state) => {
      const entry = state.roster[characterId];
      if (!entry) {
        throw new ApiError(404, 'character_not_in_room', 'Personagem não está na mesa.');
      }

      if (role !== 'gm' && entry.accountId !== account.id) {
        throw new ApiError(
          403,
          'not_owner',
          'Você só pode alterar o seu personagem.'
        );
      }

      entry.summary.pv = clamp(
        entry.summary.pv + pvDelta,
        0,
        Math.max(1, entry.summary.pvMax)
      );
      entry.summary.pp = clamp(
        entry.summary.pp + ppDelta,
        0,
        Math.max(1, entry.summary.ppMax)
      );

      if (addCondition && !entry.conditions.includes(addCondition)) {
        entry.conditions = [...entry.conditions, addCondition].slice(0, 12);
      }
      if (removeCondition) {
        entry.conditions = entry.conditions.filter(
          (condition) => condition !== removeCondition
        );
      }

      entry.updatedAt = Date.now();
      detail = {
        type: 'damage',
        characterId,
        name: entry.name,
        pvDelta,
        ppDelta,
        addCondition: addCondition || null,
        removeCondition: removeCondition || null,
        pv: entry.summary.pv,
        pp: entry.summary.pp,
      };
    });

    if (detail) {
      await appendEvent(env, room.id, 'system', account.id, detail);
    }

    return json({ ok: true, state: result.state, version: result.version });
  });
