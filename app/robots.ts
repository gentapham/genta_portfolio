import type { MetadataRoute } from 'next';
import { getSiteContent, resolveSiteUrl } from '@/lib/content';

// The admin path is deliberately NOT listed here: robots.txt is public, so a
// Disallow line would advertise where the admin lives. Admin pages are kept
// out of search engines by the X-Robots-Tag header and robots meta instead.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteContent();
  const siteUrl = resolveSiteUrl(seo);
  return {
    rules: seo.indexable ? [{ userAgent: '*', allow: '/' }] : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
