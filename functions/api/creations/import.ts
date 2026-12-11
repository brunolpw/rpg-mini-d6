import { requireAccount } from '../../_lib/auth';
import { parseKind } from '../../_lib/creations';
import { isValidSheetId, isValidSheetName } from '../../../src/shared/sheet';
import { assertSameOrigin, handle, json, readJson } from '../../_lib/http';

const MAX_IMPORT = 100;

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const body = await readJson(request);
    const kind = parseKind(body.kind);

    const list = Array.isArray(body.creations) ? body.creations : [];
    const valid = list.slice(0, MAX_IMPORT).filter((creation) => {
      if (!creation || typeof creation !== 'object') return false;
      const item = creation as Record<string, unknown>;
      return (
        isValidSheetId(item.id) &&
        isValidSheetName(item.name) &&
        typeof item.data === 'object' &&
        item.data !== null
      );
    });

    const now = Date.now();
    let imported = 0;

    for (let index = 0; index < valid.length; index += 20) {
      const chunk = valid.slice(index, index + 20);
      const results = await env.DB.batch(
        chunk.map((creation) =>
          env.DB.prepare(
            'INSERT OR IGNORE INTO creations (id, author_id, kind, name, data_json, visibility, version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)'
          ).bind(
            String((creation as Record<string, unknown>).id),
            account.id,
            kind,
            String((creation as Record<string, unknown>).name),
            JSON.stringify((creation as Record<string, unknown>).data),
            (creation as Record<string, unknown>).visibility === 'public'
              ? 'public'
              : 'private',
            now,
            now
          )
        )
      );
      imported += results.reduce(
        (total, result) => total + (result.meta.changes ?? 0),
        0
      );
    }

    return json({ imported, skipped: list.length - imported });
  });
