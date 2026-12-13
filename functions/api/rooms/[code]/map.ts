import { requireAccount } from '../../../_lib/auth';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import { loadMap, saveMap } from '../../../_lib/map';
import { consume } from '../../../_lib/rate-limit';
import { notifyRoom } from '../../../_lib/realtime';
import {
  claimActiveRoom,
  codeFromParams,
  requireMember,
  requireOpenRoom,
  touchPresence,
} from '../../../_lib/rooms';

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    await requireMember(env, room, account.id);
    await claimActiveRoom(env, account, room);
    await touchPresence(env, room.id, account.id);

    const url = new URL(request.url);
    const knownVersion = Number.parseInt(
      url.searchParams.get('version') ?? '-1',
      10
    );
    const { map, version } = await loadMap(env, room.id);

    if (Number.isFinite(knownVersion) && version === knownVersion) {
      return new Response(null, { status: 204 });
    }

    return json({ version, map });
  });

export const onRequestPut: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const code = codeFromParams(params);
    const room = await requireOpenRoom(env, code);
    const role = await requireMember(env, room, account.id);

    if (role !== 'gm') {
      throw new ApiError(403, 'not_gm', 'Só o mestre pode editar o mapa.');
    }

    await claimActiveRoom(env, account, room);

    if (!(await consume(env, 'room-map', account.id, 120, 60 * 1000))) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas alterações no mapa em pouco tempo. Aguarde.'
      );
    }

    const body = await readJson(request);
    const mapJson = JSON.stringify(body.map ?? null);
    if (mapJson.length > 128 * 1024) {
      throw new ApiError(413, 'map_too_large', 'O mapa passou do tamanho máximo.');
    }

    const expectedVersion = Number(body.version);
    const result = await saveMap(
      env,
      room.id,
      Number.isFinite(expectedVersion) ? expectedVersion : 0,
      body.map
    );

    await notifyRoom(env, room.id, {
      type: 'map',
      version: result.version,
      map: result.map,
    });

    return json(result);
  });
