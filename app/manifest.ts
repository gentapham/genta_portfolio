import type { MetadataRoute } from 'next';
import { getSiteContent, pick } from '@/lib/content';
import { asset } from '@/lib/paths';

export const dynamic = 'force-static';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { seo } = await getSiteContent();
  return {
    name: seo.siteName,
    short_name: seo.siteName,
    description: pick(seo.description, 'vi'),
    start_url: asset('/'),
    display: 'standalone',
    background_color: '#0b0705',
    theme_color: '#0b0705',
    icons: [{ src: asset('/logo.png'), sizes: '192x192', type: 'image/png' }],
  };
}
