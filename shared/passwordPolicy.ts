import { sanitizeInlineText } from './prompts';

export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_NICKNAME_LENGTH = 30;

// Small bundled deny-list of very common passwords (checked case-insensitively with trimmed edges).
export const COMMON_PASSWORD_DENYLIST = new Set([
  '1234567890',
  '12345678901',
  '123456789012',
  '0987654321',
  '9876543210',
  '0000000000',
  '1111111111',
  '1231231230',
  'password12',
  'password123',
  'password1234',
  'qwerty1234',
  'qwertyuiop',
  'abcdefghij',
  'admin12345',
  'welcome123',
  'letmein123',
  'iloveyou12',
  'changeme12',
  'student123',
  'swayam1234',
  'saarthi123',
  'india12345',
  'test123456',
  'pass@12345',
]);

export type PasswordCheckResult =
  | { ok: true }
  | { ok: false; reason: 'too_short' | 'too_long' | 'common_password' };

/**
 * Enforces >= 10 character minimum and rejects trivial/common passwords
 * without extra dependencies.
 */
export function validatePassword(password: string): PasswordCheckResult {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: 'too_short' };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, reason: 'too_long' };
  }

  const normalized = password.trim().toLowerCase();
  if (normalized.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: 'too_short' };
  }

  // Reject single repeated-character strings like "aaaaaaaaaa".
  if (/^(.)\1+$/.test(normalized)) {
    return { ok: false, reason: 'common_password' };
  }

  if (COMMON_PASSWORD_DENYLIST.has(normalized)) {
    return { ok: false, reason: 'common_password' };
  }

  return { ok: true };
}

/**
 * Sanitizes optional account nicknames as single-line plain text capped at 30 chars.
 */
export function sanitizeNickname(raw: string): string {
  return sanitizeInlineText(raw).slice(0, MAX_NICKNAME_LENGTH);
}
