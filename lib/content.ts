// Nội dung trang: đọc từ content/site.json lúc build (bản tĩnh, không có database).
// Muốn sửa nội dung: sửa file JSON đó rồi push, GitHub Actions sẽ build lại.
import siteJson from '@/content/site.json';
import { DEFAULT_UI } from './defaults';
import type { L, Lang, Seo, SiteContent, UiStrings } from './types';

const CONTENT = siteJson as unknown as SiteContent;

export async function getSiteContent(): Promise<SiteContent> {
  return CONTENT;
}

/** Absolute site origin without a trailing slash. NEXT_PUBLIC_SITE_URL (set by the deploy workflow) wins. */
export function resolveSiteUrl(seo: Seo): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || seo.siteUrl || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function pick(value: L | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang] || value.vi || '';
}

export function makeT(ui: UiStrings, lang: Lang) {
  return (key: string): string => pick(ui[key] ?? DEFAULT_UI[key], lang) || key;
}
