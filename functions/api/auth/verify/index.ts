import { requireAccount, sha256Hex } from '../../../_lib/auth';
import { exec } from '../../../_lib/db';
import {
  ApiError,
  assertSameOrigin,
  handle,
  json,
} from '../../../_lib/http';
import { mailerEnabled, sendCode } from '../../../_lib/mailer';
import { consume } from '../../../_lib/rate-limit';

const CODE_TTL_MS = 10 * 60 * 1000;

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);

    if (!mailerEnabled(env)) {
      return json({
        skipped: true,
        message:
          'A verificação por e-mail está desligada nesta versão. Sua conta funciona normalmente.',
      });
    }

    const account = await requireAccount(env, request);
    const allowed = await consume(env, 'verify-send', account.id, 3, CODE_TTL_MS);
    if (!allowed) {
      throw new ApiError(
        429,
        'rate_limited',
        'Aguarde alguns minutos para pedir outro código.'
      );
    }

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
      'verify',
      now + CODE_TTL_MS,
      now
    );

    await sendCode(env, account.email, code, 'verify');
    return json({ ok: true });
  });
