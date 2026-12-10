import { one } from './db';

/**
 * Rate limit simples baseado em D1. Conta tentativas dentro da janela e
 * registra a tentativa atual. Retorna `false` quando o limite foi atingido.
 */
export async function consume(
  env: Env,
  scope: string,
  key: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const now = Date.now();
  const since = now - windowMs;

  const row = await one<{ total: number }>(
    env,
    'SELECT COUNT(*) AS total FROM auth_attempts WHERE scope = ? AND key = ? AND created_at > ?',
    scope,
    key,
    since
  );

  if ((row?.total ?? 0) >= limit) return false;

  const statements = [
    env.DB.prepare(
      'INSERT INTO auth_attempts (id, scope, key, created_at) VALUES (?, ?, ?, ?)'
    ).bind(crypto.randomUUID(), scope, key, now),
  ];

  // Limpeza oportunista para a tabela não crescer indefinidamente.
  if (Math.random() < 0.05) {
    statements.push(
      env.DB.prepare('DELETE FROM auth_attempts WHERE created_at < ?').bind(
        now - 24 * 60 * 60 * 1000
      )
    );
  }

  await env.DB.batch(statements);
  return true;
}
