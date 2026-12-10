import { requireAccount, sha256Hex } from '../../../_lib/auth';
import { exec, one } from '../../../_lib/db';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import { mailerEnabled } from '../../../_lib/mailer';

interface CodeRow {
  id: string;
  code_hash: string;
  attempts: number;
  expires_at: number;
}

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);

    if (!mailerEnabled(env)) {
      throw new ApiError(
        400,
        'verification_disabled',
        'A verificação por e-mail está desligada nesta versão.'
      );
    }

    const account = await requireAccount(env, request);
    const body = await readJson(request);
    const code =
      typeof body.code === 'string' ? body.code.replace(/\D/g, '') : '';

    if (code.length !== 6) {
      throw new ApiError(400, 'invalid_code', 'Informe o código de 6 dígitos.');
    }

    const row = await one<CodeRow>(
      env,
      'SELECT id, code_hash, attempts, expires_at FROM email_codes WHERE account_id = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1',
      account.id,
      'verify'
    );

    if (!row || row.expires_at < Date.now()) {
      throw new ApiError(400, 'code_expired', 'Código expirado. Peça outro.');
    }

    if (row.attempts >= 5) {
      throw new ApiError(
        429,
        'too_many_attempts',
        'Muitas tentativas. Peça um novo código.'
      );
    }

    const expected = await sha256Hex(`${account.id}:${code}`);
    if (expected !== row.code_hash) {
      await exec(
        env,
        'UPDATE email_codes SET attempts = attempts + 1 WHERE id = ?',
        row.id
      );
      throw new ApiError(400, 'invalid_code', 'Código incorreto.');
    }

    await env.DB.batch([
      env.DB.prepare('UPDATE accounts SET email_verified = 1 WHERE id = ?').bind(
        account.id
      ),
      env.DB.prepare('DELETE FROM email_codes WHERE account_id = ?').bind(
        account.id
      ),
    ]);

    return json({ ok: true, emailVerified: true });
  });
