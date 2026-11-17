// Admin account: login ID, password hash and the admin URL segment.
// Stored in the `settings` table (row "admin") once changed from the admin;
// until then the values from .env.local are used.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { cache } from 'react';
import { DEFAULT_ADMIN_SEGMENT } from './auth-path';
import { getPool } from './db';

export interface AuthConfig {
  username: string;
  /** scrypt hash once the password was changed in the admin; null while the .env password is in use */
  passwordHash: string | null;
  /** fallback password from .env.local, only used while passwordHash is null */
  envPassword: string;
  /** first URL segment of the admin, e.g. "vaodaylamgi" */
  segment: string;
}

interface StoredAccount {
  username?: string;
  passwordHash?: string;
  segment?: string;
}

const ROW = 'admin';

export const SEGMENT_PATTERN = /^[a-z0-9][a-z0-9-]{4,38}[a-z0-9]$/;
/** Paths that already mean something else at the site root. */
export const RESERVED_SEGMENTS = new Set(['en', 'media', 'api', 'login', 'admin', '_next', 'public', 'uploads', 'static', 'assets']);

export function isValidSegment(segment: string): boolean {
  return SEGMENT_PATTERN.test(segment) && !RESERVED_SEGMENTS.has(segment);
}

/** Cached per request, so pages, layouts and actions share one query. */
export const getAuthConfig = cache(async (): Promise<AuthConfig> => {
  const fallback: AuthConfig = {
    username: process.env.ADMIN_USERNAME ?? '',
    passwordHash: null,
    envPassword: process.env.ADMIN_PASSWORD ?? '',
    segment: DEFAULT_ADMIN_SEGMENT,
  };
  try {
    const pool = await getPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT value FROM settings WHERE name = ?', [ROW]);
    if (rows.length === 0) {
      // First run: move the bootstrap credentials from .env.local into the
      // database (hashed). After this the ADMIN_* lines can be deleted.
      if (!fallback.username || !fallback.envPassword) return fallback;
      const passwordHash = hashPassword(fallback.envPassword);
      await writeAccount({ username: fallback.username, passwordHash, segment: fallback.segment });
      return { ...fallback, passwordHash };
    }
    const stored = JSON.parse(rows[0].value as string) as StoredAccount;
    return {
      username: stored.username || fallback.username,
      passwordHash: stored.passwordHash || null,
      envPassword: fallback.envPassword,
      segment: stored.segment && isValidSegment(stored.segment) ? stored.segment : fallback.segment,
    };
  } catch (error) {
    console.error('[account] database unavailable, using .env credentials:', (error as Error).message);
    return fallback;
  }
});

export async function writeAccount(account: Required<StoredAccount>): Promise<void> {
  const pool = await getPool();
  await pool.query('INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)', [
    ROW,
    JSON.stringify(account),
  ]);
}

// ---------- password hashing (scrypt, salted) ----------
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verifyHash(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(actual, expected);
}

export function verifyPassword(config: AuthConfig, password: string): boolean {
  if (!password || password.length > 256) return false;
  if (config.passwordHash) return verifyHash(password, config.passwordHash);
  if (!config.envPassword) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(config.envPassword);
  return a.length === b.length && timingSafeEqual(a, b);
}
