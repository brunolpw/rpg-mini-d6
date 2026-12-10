import { sha256Hex } from '../../../_lib/auth';
import { exec, one } from '../../../_lib/db';
import {
  assertSameOrigin,
  clientIp,
  handle,
  json,
  readJson,
} from '../../../_lib/http';
import { mailerEnabled, sendCode } from '../../../_lib/mailer';
import { consume } from '../../../_lib/rate-limit';
import { requireEmail } from '../../../_lib/validation';

const CODE_TTL_MS = 15 * 60 * 1000;

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);

    if (!mailerEnabled(env)) {
      return json({
        skipped: true,
        message: 'A recuperação por e-mail está desligada nesta versão.',
      });
    }

    const body = await readJson(request);
    const email = requireEmail(body.email);
    const ipKey = await sha256Hex(clientIp(request) + (env.IP_SALT ?? 'md6'));

    const allowed = await consume(env, 'reset-send', ipKey, 5, CODE_TTL_MS);
    if (!allowed) {
      return json({ ok: true });
    }

    const account = await one<{ id: string }>(
      env,
      'SELECT id FROM accounts WHERE email = ?',
      email
    );

    // Resposta idêntica exista ou não a conta, para não revelar cadastros.
    if (!account) return json({ ok: true });

    const code = String(
      crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000
    ).padStart(6, '0');
    const now = Date.now();

    await exec(
      env,
      'INSERT INTO email_codes (id, account_id, code_hash, purpose, attempts, expires_at, created_at) VALUES (?, ?, ?, ?, 0, ?, ?)',
      crypto.randomUUID(),
      account.id,
      await sha256Hex(`${account.id}:${code}`),
      'reset',
      now + CODE_TTL_MS,
      now
    );

    await sendCode(env, email, code, 'reset');
    return json({ ok: true });
  });
