// Admin session: a signed, expiring token in an httpOnly cookie.
// Credentials come from the environment (ADMIN_PASSWORD, SESSION_SECRET).
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_PATH } from './auth-path';

export { ADMIN_PATH };
const COOKIE = 'genta_admin';
const MAX_AGE = 60 * 60 * 24; // 1 day
const IS_PROD = process.env.NODE_ENV === 'production';

/**
 * Returns a human-readable problem if the credentials are missing or too weak
 * to be safe, otherwise null. Login is refused while a problem exists.
 */
export function configProblem(): string | null {
  const secret = process.env.SESSION_SECRET ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!password) return 'Chưa cấu hình ADMIN_PASSWORD trong file .env.local.';
  if (secret.length < 32) return 'SESSION_SECRET phải dài ít nhất 32 ký tự (xem .env.example).';
  if (IS_PROD && password.length < 10) return 'ADMIN_PASSWORD phải dài ít nhất 10 ký tự.';
  if (IS_PROD && /^(change-me|admin|password|123456)/i.test(password)) return 'ADMIN_PASSWORD đang là giá trị mặc định, hãy đổi mật khẩu khác.';
  return null;
}

/**
 * Signing key = secret + current password, so changing the password (or the
 * secret) immediately invalidates every session issued before.
 */
function signingKey(): Buffer {
  return createHash('sha256')
    .update(`${process.env.SESSION_SECRET ?? ''}\n${process.env.ADMIN_PASSWORD ?? ''}`)
    .digest();
}

function sign(payload: string): string {
  return createHmac('sha256', signingKey()).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  // hash first so both buffers always have the same length
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || input.length > 256) return false;
  return safeEqual(input, expected);
}

export async function createSession(): Promise<void> {
  const payload = String(Date.now() + MAX_AGE * 1000);
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, // not readable from JavaScript
    sameSite: 'strict', // never sent on requests coming from other sites
    secure: IS_PROD && process.env.COOKIE_INSECURE !== '1',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (configProblem()) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 200) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return false;
  if (!/^\d{13,14}$/.test(payload)) return false;
  if (!safeEqual(signature, sign(payload))) return false;
  return Number(payload) > Date.now();
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect(`${ADMIN_PATH}/login`);
}

// ---------- login throttling (per process) ----------
// Two layers: per client IP, plus a global counter. The IP comes from a header
// that an attacker can forge, so the global limit is what actually caps a
// distributed or header-rotating brute-force attempt.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_GLOBAL = 30;
const MAX_TRACKED_IPS = 5000;

interface Counter {
  count: number;
  resetAt: number;
}
const perIp = new Map<string, Counter>();
let globalCounter: Counter = { count: 0, resetAt: 0 };

function live(counter: Counter | undefined): Counter | undefined {
  return counter && counter.resetAt > Date.now() ? counter : undefined;
}

export function isThrottled(ip: string): boolean {
  if ((live(globalCounter)?.count ?? 0) >= MAX_GLOBAL) return true;
  return (live(perIp.get(ip))?.count ?? 0) >= MAX_PER_IP;
}

export function recordFailure(ip: string): void {
  const now = Date.now();

  const global = live(globalCounter);
  globalCounter = global ? { ...global, count: global.count + 1 } : { count: 1, resetAt: now + WINDOW_MS };

  // bound memory: forged IPs must not be able to grow this map without limit
  if (perIp.size >= MAX_TRACKED_IPS) {
    for (const [key, counter] of perIp) if (counter.resetAt <= now) perIp.delete(key);
    if (perIp.size >= MAX_TRACKED_IPS) perIp.clear();
  }
  const entry = live(perIp.get(ip));
  perIp.set(ip, entry ? { ...entry, count: entry.count + 1 } : { count: 1, resetAt: now + WINDOW_MS });
}

export function clearFailures(ip: string): void {
  perIp.delete(ip);
}
