import {
  clearSessionCookie,
  hashPassword,
  sha256Hex,
} from '../../../_lib/auth';
import { exec, one } from '../../../_lib/db';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import { mailerEnabled } from '../../../_lib/mailer';
import { requireEmail, requirePassword } from '../../../_lib/validation';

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
        'reset_disabled',
        'A recuperação por e-mail está desligada nesta versão.'
      );
    }

    const body = await readJson(request);
    const email = requireEmail(body.email);
    const newPassword = requirePassword(body.newPassword);
    const code =
      typeof body.code === 'string' ? body.code.replace(/\D/g, '') : '';

    if (code.length !== 6) {
      throw new ApiError(400, 'invalid_code', 'Informe o código de 6 dígitos.');
    }

    const account = await one<{ id: string }>(
      env,
      'SELECT id FROM accounts WHERE email = ?',
      email
    );
    if (!account) {
      throw new ApiError(400, 'invalid_code', 'Código inválido ou expirado.');
    }

    const row = await one<CodeRow>(
      env,
      'SELECT id, code_hash, attempts, expires_at FROM email_codes WHERE account_id = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1',
      account.id,
      'reset'
    );

    if (!row || row.expires_at < Date.now() || row.attempts >= 5) {
      throw new ApiError(400, 'invalid_code', 'Código inválido ou expirado.');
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
      env.DB.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').bind(
        await hashPassword(newPassword),
        account.id
      ),
      env.DB.prepare('DELETE FROM sessions WHERE account_id = ?').bind(
        account.id
      ),
      env.DB.prepare('DELETE FROM email_codes WHERE account_id = ?').bind(
        account.id
      ),
    ]);

    return json(
      { ok: true },
      { headers: { 'Set-Cookie': clearSessionCookie(request) } }
    );
  });
