import { requireAccount } from '../../_lib/auth';
import { many } from '../../_lib/db';
import {
  authorSignature,
  parseKind,
  toRemoteCreation,
  type CreationRow,
} from '../../_lib/creations';
import { handle, json } from '../../_lib/http';

interface CatalogRow extends CreationRow {
  display_name: string;
  email: string;
}

export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    await requireAccount(env, request);
    const kind = parseKind(new URL(request.url).searchParams.get('kind'));

    const rows = await many<CatalogRow>(
      env,
      `SELECT c.*, a.display_name, a.email
         FROM creations c
         JOIN accounts a ON a.id = c.author_id
        WHERE c.kind = ? AND c.visibility = 'public' AND c.deleted_at IS NULL
        ORDER BY c.updated_at DESC
        LIMIT 100`,
      kind
    );

    return json({
      creations: rows.map((row) =>
        toRemoteCreation(row, {
          signature: authorSignature(row.email),
          name: row.display_name,
        })
      ),
    });
  });
