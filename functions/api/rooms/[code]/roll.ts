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
  loadState,
  requireMember,
  requireOpenRoom,
} from '../../../_lib/rooms';
import { performRoll, type RollMode } from '../../../../src/shared/dice';

const MODES: RollMode[] = ['3d6', 'adv', 'dis', '1d6', '1d3'];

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

    const body = await readJson(request);
    const mode = MODES.includes(body.mode as RollMode)
      ? (body.mode as RollMode)
      : '3d6';
    const rawModifier = Number(body.modifier);
    const modifier = Number.isFinite(rawModifier)
      ? Math.max(-50, Math.min(50, Math.round(rawModifier)))
      : 0;

    await claimActiveRoom(env, account, room);

    if (!(await consume(env, 'room-roll', account.id, 40, 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas rolagens em pouco tempo. Aguarde.');
    }

    const { state } = await loadState(env, room.id);
    const characterId =
      typeof body.characterId === 'string' ? body.characterId : '';
    const entry = characterId ? state.roster[characterId] : undefined;
    const actor = entry?.name ?? account.display_name;

    const outcome = performRoll(mode, modifier);

    const event = await appendEvent(env, room.id, 'roll', account.id, {
      ...outcome,
      actor,
      characterId: entry ? characterId : null,
    });

    return json({ event });
  });
