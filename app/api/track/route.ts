// Receives page-view and click beacons from the public site.
// Public endpoint, so everything is validated, bounded and rate limited.
import { isAdmin } from '@/lib/auth';
import { recordEvent, visitorId, vnDay } from '@/lib/stats';

const PATHS = new Set(['/', '/en']);
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|zalo|monitor|curl|wget|python|scrapy|httpclient/i;
const MAX_BODY = 600;

// per-visitor limit, in memory: plenty for a real visit, useless for flooding
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 40;
const MAX_TRACKED = 5000;
const hits = new Map<string, { count: number; resetAt: number }>();

function allowed(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_TRACKED) hits.clear();
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_PER_WINDOW;
}

function clean(value: unknown, max: number): string {
  // keep letters (incl. Vietnamese), digits and a few separators; drop everything else
  return typeof value === 'string' ? value.replace(/[^\p{L}\p{N} .:_\-/&]/gu, '').trim().slice(0, max) : '';
}

function hostOf(value: unknown, ownHost: string): string {
  if (typeof value !== 'string' || !value) return '';
  try {
    const host = new URL(value).hostname.replace(/^www\./, '').slice(0, 100);
    return host === ownHost.replace(/^www\./, '') ? '' : host;
  } catch {
    return '';
  }
}

const NO_CONTENT = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  const userAgent = request.headers.get('user-agent') ?? '';
  if (!userAgent || BOT.test(userAgent)) return NO_CONTENT();

  // browsers send Origin on POST; reject anything posted from another site
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  if (origin && new URL(origin).host !== host) return NO_CONTENT();

  const raw = await request.text();
  if (raw.length > MAX_BODY) return NO_CONTENT();
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NO_CONTENT();
  }

  const type = body.type === 'click' ? 'click' : body.type === 'view' ? 'view' : null;
  const path = typeof body.path === 'string' && PATHS.has(body.path) ? body.path : null;
  if (!type || !path) return NO_CONTENT();
  const label = clean(body.label, 60);
  if (type === 'click' && !label) return NO_CONTENT();

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local';
  const visitor = visitorId(ip, userAgent, vnDay());
  if (!allowed(visitor)) return NO_CONTENT();

  // the owner's own visits would only distort the numbers
  if (await isAdmin()) return NO_CONTENT();

  try {
    await recordEvent({
      type,
      path,
      label,
      visitor,
      device: /mobi|android|iphone|ipad/i.test(userAgent) ? 'mobile' : 'desktop',
      referrer: type === 'view' ? hostOf(body.ref, host.split(':')[0]) : '',
    });
  } catch (error) {
    console.error('[track] could not record event:', (error as Error).message);
  }
  return NO_CONTENT();
}
