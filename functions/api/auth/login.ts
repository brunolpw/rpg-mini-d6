import {
  createSession,
  hashPassword,
  sha256Hex,
  toPublicAccount,
  verifyPassword,
  type AccountRow,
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
import { requireEmail } from '../../_lib/validation';

export const onRequestPost: PagesFunction<Env> = ({ request, env }) =>
  handle(async () => {
    assertSameOrigin(request, env);

    const body = await readJson(request);
    const email = requireEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      throw new ApiError(400, 'invalid_password', 'Informe a senha.');
    }

    const ipKey = await sha256Hex(clientIp(request) + (env.IP_SALT ?? 'md6'));
    const allowed = await Promise.all([
      consume(env, 'login-ip', ipKey, 20, 15 * 60 * 1000),
      consume(env, 'login-account', email, 10, 15 * 60 * 1000),
    ]);
    if (allowed.includes(false)) {
      throw new ApiError(
        429,
        'rate_limited',
        'Muitas tentativas de login. Aguarde alguns minutos.'
      );
    }

    const account = await one<AccountRow>(
      env,
      'SELECT * FROM accounts WHERE email = ?',
      email
    );

    if (!account) {
      // Mantém custo parecido com o caminho de senha válida.
      await hashPassword(password);
      throw new ApiError(
        401,
        'invalid_credentials',
        'E-mail ou senha incorretos.'
      );
    }

    const valid = await verifyPassword(password, account.password_hash);
    if (!valid) {
      throw new ApiError(
        401,
        'invalid_credentials',
        'E-mail ou senha incorretos.'
      );
    }

    account.last_login_at = Date.now();
    await exec(
      env,
      'UPDATE accounts SET last_login_at = ? WHERE id = ?',
      account.last_login_at,
      account.id
    );

    const cookie = await createSession(env, account.id, request);

    return json(
      { account: toPublicAccount(account) },
      { headers: { 'Set-Cookie': cookie } }
    );
  });
