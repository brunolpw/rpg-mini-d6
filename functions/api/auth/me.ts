import {
  currentAccount,
  requireAccount,
  toPublicAccount,
} from '../../_lib/auth';
import { exec } from '../../_lib/db';
import { assertSameOrigin, handle, json, readJson } from '../../_lib/http';
import { requireDisplayName } from '../../_lib/validation';

export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    const account = await currentAccount(env, request);
    return json({ account: account ? toPublicAccount(account) : null });
  });

export const onRequestPatch: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);
    const account = await requireAccount(env, request);
    const body = await readJson(request);
    const displayName = requireDisplayName(body.displayName);

    await exec(
      env,
      'UPDATE accounts SET display_name = ? WHERE id = ?',
      displayName,
      account.id
    );

    return json({
      account: toPublicAccount({ ...account, display_name: displayName }),
    });
  });
