import { api } from './http';
import type { Account } from './types';

export function fetchMe(): Promise<{ account: Account | null }> {
  return api('/api/auth/me');
}

export function login(
  email: string,
  password: string
): Promise<{ account: Account }> {
  return api('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function register(
  email: string,
  password: string,
  displayName: string
): Promise<{ account: Account }> {
  return api('/api/auth/register', {
    method: 'POST',
    body: { email, password, displayName },
  });
}

export function logout(): Promise<{ ok: boolean }> {
  return api('/api/auth/logout', { method: 'POST' });
}

export function updateProfile(
  displayName: string
): Promise<{ account: Account }> {
  return api('/api/auth/me', { method: 'PATCH', body: { displayName } });
}
