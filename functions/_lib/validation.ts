import { ApiError } from './http';
import { normalizeEmail } from './auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function requireEmail(value: unknown): string {
  const email = normalizeEmail(value);
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    throw new ApiError(400, 'invalid_email', 'Informe um e-mail válido.');
  }
  return email;
}

export function requirePassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 8 || value.length > 200) {
    throw new ApiError(
      400,
      'invalid_password',
      'A senha deve ter entre 8 e 200 caracteres.'
    );
  }
  return value;
}

export function requireDisplayName(value: unknown, fallback = ''): string {
  const name =
    typeof value === 'string' ? value.trim().slice(0, 40) : fallback.slice(0, 40);
  if (name.length < 2) {
    throw new ApiError(
      400,
      'invalid_name',
      'Informe um nome com pelo menos 2 caracteres.'
    );
  }
  return name;
}
