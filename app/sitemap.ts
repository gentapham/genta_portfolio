import type { MetadataRoute } from 'next';
import { getSiteContent, resolveSiteUrl } from '@/lib/content';
import { getToday } from '@/lib/level';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ seo }, today] = await Promise.all([getSiteContent(), getToday()]);
  const siteUrl = resolveSiteUrl(seo);
  const languages = { vi: `${siteUrl}/`, en: `${siteUrl}/en` };
  return [
    { url: `${siteUrl}/`, lastModified: today, changeFrequency: 'monthly', priority: 1, alternates: { languages } },
    { url: `${siteUrl}/en`, lastModified: today, changeFrequency: 'monthly', priority: 0.8, alternates: { languages } },
  ];
}
