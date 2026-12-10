import { requireAccount } from '../../_lib/auth';
import { assertSameOrigin, handle, json, readJson } from '../../_lib/http';
import { isValidSheetPayload } from '../../../src/shared/sheet';

const MAX_IMPORT = 50;

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const body = await readJson(request);

    const list = Array.isArray(body.characters) ? body.characters : [];
    const sheets = list.slice(0, MAX_IMPORT).filter(isValidSheetPayload);
    const now = Date.now();
    let imported = 0;

    for (let index = 0; index < sheets.length; index += 20) {
      const chunk = sheets.slice(index, index + 20);
      const results = await env.DB.batch(
        chunk.map((sheet) =>
          env.DB.prepare(
            'INSERT OR IGNORE INTO characters (id, account_id, name, data_json, version, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)'
          ).bind(
            sheet.id,
            account.id,
            `${sheet.name}`.slice(0, 120),
            JSON.stringify(sheet),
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
