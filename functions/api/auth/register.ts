import {
  createSession,
  hashPassword,
  sha256Hex,
  toPublicAccount,
} from '../../_lib/auth';
import { exec, one } from '../../_lib/db';
import {
  ApiError,
  assertSameOrigin,
  clientIp,
  handle,
  json,
  readJson,
} from '../../_lib/http';
import { consume } from '../../_lib/rate-limit';
import {
  requireDisplayName,
  requireEmail,
  requirePassword,
} from '../../_lib/validation';

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);

    const ipKey = await sha256Hex(clientIp(request) + (env.IP_SALT ?? 'md6'));
    const allowed = await consume(env, 'register', ipKey, 5, 60 * 60 * 1000);
    if (!allowed) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas contas criadas deste endereço. Tente novamente mais tarde.'
      );
    }

    const body = await readJson(request);
    const email = requireEmail(body.email);
    const password = requirePassword(body.password);
    const displayName = requireDisplayName(
      body.displayName,
      email.split('@')[0] ?? 'Aventureiro'
    );

    const existing = await one<{ id: string }>(
      env,
      'SELECT id FROM accounts WHERE email = ?',
      email
    );
    if (existing) {
      throw new ApiError(
        409,
        'email_taken',
        'Este e-mail já está cadastrado. Tente entrar.'
      );
    }

    const id = crypto.randomUUID();
    const now = Date.now();

    try {
      await exec(
        env,
        'INSERT INTO accounts (id, email, password_hash, display_name, email_verified, created_at) VALUES (?, ?, ?, ?, 0, ?)',
        id,
        email,
        await hashPassword(password),
        displayName,
        now
      );
    } catch {
      throw new ApiError(
        409,
        'email_taken',
        'Este e-mail já está cadastrado. Tente entrar.'
      );
    }

    const cookie = await createSession(env, id, request);

    return json(
      {
        account: toPublicAccount({
          id,
          email,
          password_hash: '',
          display_name: displayName,
          email_verified: 0,
          created_at: now,
          last_login_at: null,
        }),
      },
      { status: 201, headers: { 'Set-Cookie': cookie } }
    );
  });
