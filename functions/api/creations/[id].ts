import { requireAccount } from '../../_lib/auth';
import { exec, one } from '../../_lib/db';
import { consume } from '../../_lib/rate-limit';
import {
  authorSignature,
  parseVisibility,
  toRemoteCreation,
  validateCreation,
  type CreationRow,
} from '../../_lib/creations';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../_lib/http';

function requireId(params: Record<string, string | string[]>): string {
  const raw = params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (!id) {
    throw new ApiError(400, 'invalid_creation', 'Identificador inválido.');
  }
  return id;
}

export const onRequestPut: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const id = requireId(params);

    if (!(await consume(env, 'creation-save', account.id, 240, 60 * 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas atualizações de criação. Aguarde.');
    }

    const body = await readJson(request);
    const version = Number(body.version);

    if (!Number.isInteger(version) || version < 1) {
      throw new ApiError(400, 'invalid_version', 'Versão inválida.');
    }

    validateCreation(id, body.name, body.data);
    const visibility = parseVisibility(body.visibility);
    const now = Date.now();

    const result = await exec(
      env,
      'UPDATE creations SET name = ?, data_json = ?, visibility = ?, version = version + 1, updated_at = ? WHERE id = ? AND author_id = ? AND version = ? AND deleted_at IS NULL',
      body.name,
      JSON.stringify(body.data),
      visibility,
      now,
      id,
      account.id,
      version
    );

    if ((result.meta.changes ?? 0) === 0) {
      const current = await one<CreationRow>(
        env,
        'SELECT * FROM creations WHERE id = ? AND author_id = ?',
        id,
        account.id
      );
      if (!current) {
        throw new ApiError(404, 'creation_not_found', 'Criação não encontrada.');
      }
      return json(
        {
          error: {
            code: 'version_conflict',
            message: 'Esta criação foi alterada em outro dispositivo.',
          },
          current: toRemoteCreation(current, {
            signature: authorSignature(account.email),
            name: account.display_name,
          }),
        },
        { status: 409 }
      );
    }

    const row = await one<CreationRow>(
      env,
      'SELECT * FROM creations WHERE id = ?',
      id
    );
    if (!row) {
      throw new ApiError(404, 'creation_not_found', 'Criação não encontrada.');
    }

    return json({
      creation: toRemoteCreation(row, {
        signature: authorSignature(account.email),
        name: account.display_name,
      }),
    });
  });

export const onRequestDelete: PagesFunction<Env> = ({ request, env, params }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const id = requireId(params);

    await exec(
      env,
      'UPDATE creations SET deleted_at = ?, version = version + 1 WHERE id = ? AND author_id = ? AND deleted_at IS NULL',
      Date.now(),
      id,
      account.id
    );

    return json({ ok: true });
  });
