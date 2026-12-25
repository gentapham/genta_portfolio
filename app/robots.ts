import type { MetadataRoute } from 'next';
import { getSiteContent, resolveSiteUrl } from '@/lib/content';

export const dynamic = 'force-static';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteContent();
  const siteUrl = resolveSiteUrl(seo);
  return {
    rules: seo.indexable ? [{ userAgent: '*', allow: '/' }] : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
