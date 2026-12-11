import { one } from './db';
import { ApiError, clientIp } from './http';

export interface AccountRow {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  email_verified: number;
  created_at: number;
  last_login_at: number | null;
  active_room_id?: string | null;
  active_room_seen_at?: number | null;
}

export interface PublicAccount {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

const SESSION_COOKIE = 'md6_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;
const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(value: string): Uint8Array {
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function randomToken(bytes = 32): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

export function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return toHex(new Uint8Array(digest));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256
  );

  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;

  const iterations = Number.parseInt(parts[1], 10);
  if (!Number.isFinite(iterations) || iterations <= 0) return false;

  const salt = fromHex(parts[2]);
  const expected = parts[3];

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256
  );

  return constantTimeEqual(toHex(new Uint8Array(bits)), expected);
}

function isSecureUrl(request: Request): boolean {
  return new URL(request.url).protocol === 'https:';
}

function serializeCookie(
  value: string,
  request: Request,
  maxAgeSeconds: number
): string {
  const parts = [
    `${SESSION_COOKIE}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecureUrl(request)) parts.push('Secure');
  return parts.join('; ');
}

export async function createSession(
  env: Env,
  accountId: string,
  request: Request
): Promise<string> {
  const token = randomToken();
  const tokenHash = await sha256Hex(token);
  const now = Date.now();

  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE account_id = ? AND expires_at < ?').bind(
      accountId,
      now
    ),
    env.DB.prepare(
      'INSERT INTO sessions (id, account_id, token_hash, created_at, expires_at, user_agent, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(
      crypto.randomUUID(),
      accountId,
      tokenHash,
      now,
      now + SESSION_TTL_MS,
      (request.headers.get('User-Agent') ?? '').slice(0, 200),
      await sha256Hex(clientIp(request) + (env.IP_SALT ?? 'md6'))
    ),
  ]);

  return serializeCookie(token, request, Math.floor(SESSION_TTL_MS / 1000));
}

export function clearSessionCookie(request: Request): string {
  return serializeCookie('', request, 0);
}

export function readSessionToken(request: Request): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;

  for (const chunk of header.split(';')) {
    const [name, ...rest] = chunk.trim().split('=');
    if (name === SESSION_COOKIE) {
      const value = rest.join('=');
      return value || null;
    }
  }

  return null;
}

export async function currentAccount(
  env: Env,
  request: Request
): Promise<AccountRow | null> {
  const token = readSessionToken(request);
  if (!token) return null;

  const tokenHash = await sha256Hex(token);
  const row = await one<AccountRow & { expires_at: number }>(
    env,
    `SELECT a.*, s.expires_at
       FROM sessions s
       JOIN accounts a ON a.id = s.account_id
      WHERE s.token_hash = ?`,
    tokenHash
  );

  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .run();
    return null;
  }

  return row;
}

export async function requireAccount(
  env: Env,
  request: Request
): Promise<AccountRow> {
  const account = await currentAccount(env, request);
  if (!account) {
    throw new ApiError(401, 'unauthenticated', 'Faça login para continuar.');
  }
  return account;
}

export async function destroySession(
  env: Env,
  request: Request
): Promise<void> {
  const token = readSessionToken(request);
  if (!token) return;
  await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
    .bind(await sha256Hex(token))
    .run();
}

export function toPublicAccount(account: AccountRow): PublicAccount {
  return {
    id: account.id,
    email: account.email,
    displayName: account.display_name,
    emailVerified: Boolean(account.email_verified),
  };
}
