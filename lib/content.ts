// Cached read model for the public site. One tag ("content") covers everything;
// admin mutations call updateTag(CONTENT_TAG) so visitors get fresh pages.
import { cacheLife, cacheTag } from 'next/cache';
import { DEFAULT_EDUCATION, DEFAULT_LISTS, DEFAULT_PROFILE, DEFAULT_SEO, DEFAULT_UI } from './defaults';
import { readList, readSingle } from './db';
import type {
  BioCard,
  Contact,
  Education,
  Experience,
  Game,
  Hobby,
  InfoRow,
  L,
  Lang,
  ListId,
  Partner,
  Perk,
  Profile,
  Seo,
  SiteContent,
  Skill,
  UiStrings,
} from './types';

export const CONTENT_TAG = 'content';

function fallbackList<T>(collection: ListId): T[] {
  return DEFAULT_LISTS[collection].map((data, i) => ({ ...data, id: i + 1 })) as T[];
}

function fallbackContent(): SiteContent {
  return {
    profile: DEFAULT_PROFILE,
    education: DEFAULT_EDUCATION,
    seo: DEFAULT_SEO,
    ui: DEFAULT_UI,
    info: fallbackList('info'),
    bio: fallbackList('bio'),
    perks: fallbackList('perks'),
    experiences: fallbackList('experiences'),
    skills: fallbackList('skills'),
    games: fallbackList('games'),
    hobbies: fallbackList('hobbies'),
    partners: fallbackList('partners'),
    contacts: fallbackList('contacts'),
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  'use cache';
  cacheTag(CONTENT_TAG);
  cacheLife('days');

  try {
    const [profile, education, seo, ui, info, bio, perks, experiences, skills, games, hobbies, partners, contacts] =
      await Promise.all([
        readSingle<Profile>('profile'),
        readSingle<Education>('education'),
        readSingle<Seo>('seo'),
        readSingle<UiStrings>('ui'),
        readList<InfoRow>('info'),
        readList<BioCard>('bio'),
        readList<Perk>('perks'),
        readList<Experience>('experiences'),
        readList<Skill>('skills'),
        readList<Game>('games'),
        readList<Hobby>('hobbies'),
        readList<Partner>('partners'),
        readList<Contact>('contacts'),
      ]);
    return { profile, education, seo, ui, info, bio, perks, experiences, skills, games, hobbies, partners, contacts };
  } catch (error) {
    console.error('[content] database unavailable, serving built-in defaults:', (error as Error).message);
    return fallbackContent();
  }
}

/** Absolute site origin without a trailing slash. */
export function resolveSiteUrl(seo: Seo): string {
  const raw = seo.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function pick(value: L | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang] || value.vi || '';
}

export function makeT(ui: UiStrings, lang: Lang) {
  return (key: string): string => pick(ui[key] ?? DEFAULT_UI[key], lang) || key;
}
