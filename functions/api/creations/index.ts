import { requireAccount } from '../../_lib/auth';
import { exec, many, one } from '../../_lib/db';
import {
  authorSignature,
  parseKind,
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
import { consume } from '../../_lib/rate-limit';

export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    const account = await requireAccount(env, request);
    const kind = parseKind(new URL(request.url).searchParams.get('kind'));

    const rows = await many<CreationRow>(
      env,
      'SELECT * FROM creations WHERE author_id = ? AND kind = ? AND deleted_at IS NULL ORDER BY updated_at DESC',
      account.id,
      kind
    );

    const author = {
      signature: authorSignature(account.email),
      name: account.display_name,
    };

    return json({
      creations: rows.map((row) => toRemoteCreation(row, author)),
    });
  });

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);

    const allowed = await consume(env, 'creation-create', account.id, 60, 60 * 60 * 1000);
    if (!allowed) {
      throw new ApiError(429, 'rate_limited', 'Muitas criações. Aguarde um pouco.');
    }

    const body = await readJson(request);
    const kind = parseKind(body.kind);
    const visibility = parseVisibility(body.visibility);
    const { id, name } = validateCreation(body.id, body.name, body.data);

    const existing = await one<{ id: string }>(
      env,
      'SELECT id FROM creations WHERE id = ?',
      id
    );
    if (existing) {
      throw new ApiError(409, 'creation_exists', 'Esta criação já existe.');
    }

    const now = Date.now();
    await exec(
      env,
      'INSERT INTO creations (id, author_id, kind, name, data_json, visibility, version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)',
      id,
      account.id,
      kind,
      name,
      JSON.stringify(body.data),
      visibility,
      now,
      now
    );

    return json(
      {
        creation: {
          id,
          kind,
          name,
          version: 1,
          visibility,
          authorSignature: authorSignature(account.email),
          authorName: account.display_name,
          createdAt: now,
          updatedAt: now,
          data: body.data,
        },
      },
      { status: 201 }
    );
  });
