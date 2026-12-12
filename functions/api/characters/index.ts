import { requireAccount } from '../../_lib/auth';
import { exec, many, one } from '../../_lib/db';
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

export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const rows = await many<CharacterRow>(
      env,
      'SELECT id, name, data_json, version, created_at, updated_at FROM characters WHERE account_id = ? AND deleted_at IS NULL ORDER BY updated_at DESC',
      account.id
    );

    return json({ characters: rows.map(toRemoteCharacter) });
  });

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);

    if (!(await consume(env, 'sheet-create', account.id, 120, 60 * 60 * 1000))) {
      throw new ApiError(429, 'rate_limited', 'Muitas fichas criadas. Aguarde um pouco.');
    }

    const body = await readJson(request);

    const id = body.id;
    if (!isValidSheetId(id)) {
      throw new ApiError(400, 'invalid_sheet', 'Identificador de ficha inválido.');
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

    const existing = await one<{ account_id: string }>(
      env,
      'SELECT account_id FROM characters WHERE id = ?',
      id
    );
    if (existing) {
      if (existing.account_id === account.id) {
        throw new ApiError(
          409,
          'sheet_exists',
          'Esta ficha já existe na sua conta.'
        );
      }
      throw new ApiError(409, 'sheet_exists', 'Identificador de ficha em uso.');
    }

    const now = Date.now();
    await exec(
      env,
      'INSERT INTO characters (id, account_id, name, data_json, version, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)',
      id,
      account.id,
      name,
      JSON.stringify(body.data),
      now,
      now
    );

    return json(
      {
        character: {
          id,
          name,
          version: 1,
          createdAt: now,
          updatedAt: now,
          data: body.data,
        },
      },
      { status: 201 }
    );
  });
