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
  claimActiveRoom,
  codeFromParams,
  mutateState,
  requireMember,
  requireOpenRoom,
} from '../../../_lib/rooms';
import { rollDie } from '../../../../src/shared/dice';

type InitiativeAction = 'start' | 'next' | 'prev' | 'end';

export const onRequestPost: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    if (role !== 'gm') {
      throw new ApiError(
        403,
        'not_gm',
        'Só o mestre controla a iniciativa.'
      );
    }

    await claimActiveRoom(env, account, room);
    const body = await readJson(request);
    const action = body.action as InitiativeAction;
    if (!['start', 'next', 'prev', 'end'].includes(action)) {
      throw new ApiError(400, 'invalid_action', 'Ação inválida.');
    }

    let detail: unknown = null;

    const result = await mutateState(env, room.id, (state) => {
      if (action === 'start') {
        const entries = Object.entries(state.roster).map(([id, entry]) => {
          const die = rollDie(6);
          return {
            id,
            name: entry.name,
            bonus: entry.summary.initiativeBonus,
            die,
            total: entry.summary.initiativeBonus + die,
          };
        });

        if (entries.length === 0) {
          throw new ApiError(
            409,
            'empty_roster',
            'Nenhum personagem publicado na mesa.'
          );
        }

        entries.sort((a, b) => b.total - a.total);
        state.combat = {
          active: true,
          round: 1,
          turnIndex: 0,
          order: entries.map((entry) => entry.id),
        };
        detail = { type: 'initiative', action: 'start', order: entries };
        return;
      }

      if (action === 'end') {
        state.combat.active = false;
        detail = { type: 'initiative', action: 'end' };
        return;
      }

      if (!state.combat.active || state.combat.order.length === 0) {
        throw new ApiError(
          409,
          'combat_inactive',
          'Nenhum combate em andamento.'
        );
      }

      if (action === 'next') {
        state.combat.turnIndex += 1;
        if (state.combat.turnIndex >= state.combat.order.length) {
          state.combat.turnIndex = 0;
          state.combat.round += 1;
        }
      } else {
        state.combat.turnIndex -= 1;
        if (state.combat.turnIndex < 0) {
          state.combat.turnIndex = state.combat.order.length - 1;
          state.combat.round = Math.max(1, state.combat.round - 1);
        }
      }

      detail = {
        type: 'initiative',
        action,
        round: state.combat.round,
        turnIndex: state.combat.turnIndex,
        characterId: state.combat.order[state.combat.turnIndex],
      };
    });

    if (detail) {
      await appendEvent(env, room.id, 'system', account.id, detail);
    }

    return json({ ok: true, state: result.state, version: result.version });
  });
