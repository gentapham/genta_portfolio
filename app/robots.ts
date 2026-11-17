import type { MetadataRoute } from 'next';
import { ADMIN_PATH } from '@/lib/auth-path';
import { getSiteContent, resolveSiteUrl } from '@/lib/content';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteContent();
  const siteUrl = resolveSiteUrl(seo);
  return {
    rules: seo.indexable ? [{ userAgent: '*', allow: '/', disallow: [`${ADMIN_PATH}/`] }] : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
