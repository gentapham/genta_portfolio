// Visit statistics. Events are written by app/api/track/route.ts and read by the admin.
// No raw IP address is stored: a visitor is a hash that changes every day.
import { createHash } from 'node:crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from './db';

export type EventType = 'view' | 'click';

const TIME_ZONE = 'Asia/Ho_Chi_Minh';

/** yyyy-mm-dd in Vietnam time, optionally `offset` days ago. */
export function vnDay(offset = 0): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(Date.now() - offset * 86_400_000));
}

/** Same person on the same day -> same id; a different id tomorrow, and never reversible to an IP. */
export function visitorId(ip: string, userAgent: string, day: string): string {
  return createHash('sha256')
    .update([process.env.SESSION_SECRET ?? '', day, ip, userAgent].join('\n'))
    .digest('hex')
    .slice(0, 16);
}

export interface NewEvent {
  type: EventType;
  path: string;
  label: string;
  visitor: string;
  device: 'mobile' | 'desktop';
  referrer: string;
}

export async function recordEvent(event: NewEvent): Promise<void> {
  const pool = await getPool();
  await pool.query('INSERT INTO events (day, type, path, label, visitor, device, referrer) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    vnDay(),
    event.type,
    event.path,
    event.label,
    event.visitor,
    event.device,
    event.referrer,
  ]);
}

export interface Totals {
  views: number;
  visitors: number;
}
export interface Stats {
  today: Totals;
  week: Totals;
  month: Totals;
  all: Totals;
  /** last 30 days, oldest first, days without visits included */
  daily: { day: string; views: number; visitors: number }[];
  referrers: { name: string; count: number }[];
  devices: { name: string; count: number }[];
  pages: { name: string; count: number }[];
  clicks: { name: string; count: number }[];
}

async function totals(since: string | null): Promise<Totals> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS views, COUNT(DISTINCT day, visitor) AS visitors FROM events WHERE type = 'view'${since ? ' AND day >= ?' : ''}`,
    since ? [since] : [],
  );
  return { views: Number(rows[0].views), visitors: Number(rows[0].visitors) };
}

async function top(column: 'referrer' | 'device' | 'path' | 'label', type: EventType, since: string, limit: number) {
  const pool = await getPool();
  // `column` comes from the fixed union above, never from user input
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT ${column} AS name, COUNT(*) AS count FROM events WHERE type = ? AND day >= ? GROUP BY ${column} ORDER BY count DESC LIMIT ?`,
    [type, since, limit],
  );
  return rows.map((row) => ({ name: String(row.name ?? ''), count: Number(row.count) }));
}

export async function getStats(): Promise<Stats> {
  const monthStart = vnDay(29);
  const pool = await getPool();

  const [today, week, month, all, dailyRows, referrers, devices, pages, clicks] = await Promise.all([
    totals(vnDay()),
    totals(vnDay(6)),
    totals(monthStart),
    totals(null),
    pool.query<RowDataPacket[]>(
      "SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM events WHERE type = 'view' AND day >= ? GROUP BY day",
      [monthStart],
    ),
    top('referrer', 'view', monthStart, 8),
    top('device', 'view', monthStart, 4),
    top('path', 'view', monthStart, 4),
    top('label', 'click', monthStart, 12),
  ]);

  const byDay = new Map(dailyRows[0].map((row) => [String(row.day), { views: Number(row.views), visitors: Number(row.visitors) }]));
  const daily = Array.from({ length: 30 }, (_, i) => {
    const day = vnDay(29 - i);
    return { day, ...(byDay.get(day) ?? { views: 0, visitors: 0 }) };
  });

  return { today, week, month, all, daily, referrers, devices, pages, clicks };
}

export async function clearStats(): Promise<void> {
  const pool = await getPool();
  await pool.query('TRUNCATE TABLE events');
}
