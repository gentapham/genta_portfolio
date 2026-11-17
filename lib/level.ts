import { cacheLife } from 'next/cache';

/** Today's date in Vietnam (yyyy-mm-dd). Cached so the page stays static and refreshes hourly. */
export async function getToday(): Promise<string> {
  'use cache';
  cacheLife('hours');
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
}

export interface LevelInfo {
  level: number;
  /** 0..1 progress from the last birthday to the next one */
  progress: number;
  daysLeft: number;
}

function utc(y: number, m: number, d: number): number {
  return Date.UTC(y, m - 1, d);
}

/** Age-based "level": level = age, XP = progress towards the next birthday. */
export function getLevelInfo(birthIso: string, todayIso: string): LevelInfo | null {
  const [by, bm, bd] = birthIso.split('-').map(Number);
  const [ty, tm, td] = todayIso.split('-').map(Number);
  if (![by, bm, bd, ty, tm, td].every(Number.isFinite)) return null;

  const today = utc(ty, tm, td);
  let lastYear = ty;
  if (utc(ty, bm, bd) > today) lastYear -= 1;
  const last = utc(lastYear, bm, bd);
  const next = utc(lastYear + 1, bm, bd);
  return {
    level: lastYear - by,
    progress: (today - last) / (next - last),
    daysLeft: Math.round((next - today) / 86_400_000),
  };
}
