import { requireAccount } from '../../_lib/auth';
import { exec, one } from '../../_lib/db';
import { consume } from '../../_lib/rate-limit';
import { toRemoteCharacter, type CharacterRow } from '../../_lib/characters';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../_lib/http';
import {
  isValidSheetId,
  isValidSheetName,
  isValidSheetPayload,
} from '../../../src/shared/sheet';

function requireId(params: Record<string, string | string[]>): string {
  const raw = params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (!isValidSheetId(id)) {
    throw new ApiError(400, 'invalid_sheet', 'Identificador de ficha inválido.');
  }
  return id;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const row = await one<CharacterRow>(
      env,
      'SELECT id, name, data_json, version, created_at, updated_at FROM characters WHERE id = ? AND account_id = ? AND deleted_at IS NULL',
      requireId(params),
      account.id
    );

    if (!row) throw new ApiError(404, 'sheet_not_found', 'Ficha não encontrada.');
    return json({ character: toRemoteCharacter(row) });
  });

export const onRequestPut: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const id = requireId(params);

    if (!(await consume(env, 'sheet-save', account.id, 600, 60 * 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas gravações de ficha. Aguarde um pouco.');
    }

    const body = await readJson(request);
    const version = Number(body.version);

    if (!Number.isInteger(version) || version < 1) {
      throw new ApiError(400, 'invalid_version', 'Versão da ficha inválida.');
    }
    if (!isValidSheetPayload(body.data)) {
      throw new ApiError(400, 'invalid_sheet', 'Ficha inválida ou muito grande.');
    }
    if (body.data.id !== id) {
      throw new ApiError(400, 'invalid_sheet', 'Identificador da ficha não confere.');
    }

    const name = isValidSheetName(body.data.name)
      ? body.data.name
      : `${body.data.name}`.slice(0, 120);
    const now = Date.now();

    const result = await exec(
      env,
      'UPDATE characters SET name = ?, data_json = ?, version = version + 1, updated_at = ? WHERE id = ? AND account_id = ? AND version = ? AND deleted_at IS NULL',
      name,
      JSON.stringify(body.data),
      now,
      id,
      account.id,
      version
    );

    if ((result.meta.changes ?? 0) === 0) {
      const current = await one<CharacterRow>(
        env,
        'SELECT id, name, data_json, version, created_at, updated_at FROM characters WHERE id = ? AND account_id = ?',
        id,
        account.id
      );

      if (!current) {
        throw new ApiError(404, 'sheet_not_found', 'Ficha não encontrada.');
      }

      return json(
        {
          error: {
            code: 'version_conflict',
            message: 'A ficha foi alterada em outro dispositivo.',
          },
          current: toRemoteCharacter(current),
        },
        { status: 409 }
      );
    }

    const row = await one<CharacterRow>(
      env,
      'SELECT id, name, data_json, version, created_at, updated_at FROM characters WHERE id = ?',
      id
    );

    if (!row) throw new ApiError(404, 'sheet_not_found', 'Ficha não encontrada.');
    return json({ character: toRemoteCharacter(row) });
  });

export const onRequestDelete: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const id = requireId(params);

    await exec(
      env,
      'UPDATE characters SET deleted_at = ?, version = version + 1 WHERE id = ? AND account_id = ? AND deleted_at IS NULL',
      Date.now(),
      id,
      account.id
    );

    return json({ ok: true });
  });
