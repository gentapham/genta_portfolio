// Admin session: a signed, expiring token in an httpOnly cookie.
// The account (ID, password, admin URL) comes from lib/account.ts.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { getAuthConfig, verifyPassword, type AuthConfig } from './account';

const COOKIE = 'genta_admin';
const MAX_AGE = 60 * 60 * 24; // 1 day
const IS_PROD = process.env.NODE_ENV === 'production';

/**
 * Returns a human-readable problem if the credentials are missing or too weak
 * to be safe, otherwise null. Login is refused while a problem exists.
 */
export function configProblem(config: AuthConfig): string | null {
  const secret = process.env.SESSION_SECRET ?? '';
  if (secret.length < 32) return 'SESSION_SECRET phải dài ít nhất 32 ký tự (xem .env.example).';
  if (!config.username) return 'Chưa có tài khoản admin trong database. Nhập file SQL, hoặc khai báo ADMIN_USERNAME và ADMIN_PASSWORD trong .env.local rồi khởi động lại.';
  if (config.passwordHash) return null;
  const password = config.envPassword;
  if (!password) return 'Chưa có mật khẩu admin. Khai báo ADMIN_PASSWORD trong .env.local rồi khởi động lại.';
  if (IS_PROD && password.length < 10) return 'ADMIN_PASSWORD phải dài ít nhất 10 ký tự.';
  if (IS_PROD && /^(change-me|admin|password|123456)/i.test(password)) return 'ADMIN_PASSWORD đang là giá trị mặc định, hãy đổi mật khẩu khác.';
  return null;
}

/**
 * Signing key = secret + current ID + current password, so changing any of
 * them immediately invalidates every session issued before.
 */
function sign(config: AuthConfig, payload: string): string {
  const key = createHash('sha256')
    .update([process.env.SESSION_SECRET ?? '', config.username, config.passwordHash ?? config.envPassword].join('\n'))
    .digest();
  return createHmac('sha256', key).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  // hash first so both buffers always have the same length
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(config: AuthConfig, username: string, password: string): boolean {
  if (!config.username || username.length > 128) return false;
  // evaluate both so the response time does not reveal which one was wrong
  const userOk = safeEqual(username.trim().toLowerCase(), config.username.trim().toLowerCase());
  const passwordOk = verifyPassword(config, password);
  return userOk && passwordOk;
}

/** Pass `config` explicitly right after changing the account, so the cookie is signed with the new values. */
export async function createSession(config?: AuthConfig): Promise<void> {
  const cfg = config ?? (await getAuthConfig());
  const payload = String(Date.now() + MAX_AGE * 1000);
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(cfg, payload)}`, {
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
  const config = await getAuthConfig();
  if (configProblem(config)) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 200) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return false;
  if (!/^\d{13,14}$/.test(payload)) return false;
  if (!safeEqual(signature, sign(config, payload))) return false;
  return Number(payload) > Date.now();
}

/** Current admin base path, e.g. "/vaodaylamgi". */
export async function adminBase(): Promise<string> {
  return `/${(await getAuthConfig()).segment}`;
}

/**
 * The admin lives under a dynamic first segment. Anything that is not the
 * configured segment must look like an ordinary missing page, and this has to
 * run BEFORE any auth redirect so unknown URLs never reveal the login page.
 */
export async function assertAdminSegment(segment: string): Promise<void> {
  if (segment !== (await getAuthConfig()).segment) notFound();
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect(`${await adminBase()}/login`);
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
