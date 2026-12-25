import type { Metadata, Viewport } from 'next';
import { getSiteContent, pick, resolveSiteUrl } from './content';
import { asset } from './paths';
import type { Lang } from './types';

const OG_LOCALE: Record<Lang, string> = { vi: 'vi_VN', en: 'en_US' };

export const siteViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0705',
  colorScheme: 'dark light',
};

/** Full metadata for the home page in one language: Google, Facebook, Zalo, X. */
export async function buildMetadata(lang: Lang): Promise<Metadata> {
  const { seo, profile } = await getSiteContent();
  const siteUrl = resolveSiteUrl(seo);
  const page = (l: Lang) => (l === 'vi' ? `${siteUrl}/` : `${siteUrl}/en`);
  const path = page(lang);
  const title = pick(seo.title, lang);
  const description = pick(seo.description, lang);
  // Facebook and Zalo only accept absolute image URLs
  const image = seo.ogImage.startsWith('http') ? seo.ogImage : `${siteUrl}${seo.ogImage}`;
  const other: Lang = lang === 'vi' ? 'en' : 'vi';

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: pick(seo.keywords, lang)
      .split(',')
      .map((keyword) => keyword.trim())
      .filter(Boolean),
    applicationName: seo.siteName,
    authors: [{ name: pick(profile.fullName, lang), url: siteUrl }],
    creator: pick(profile.fullName, lang),
    publisher: seo.siteName,
    alternates: {
      canonical: path,
      languages: { vi: page('vi'), en: page('en'), 'x-default': page('vi') },
    },
    openGraph: {
      type: 'profile',
      url: path,
      siteName: seo.siteName,
      title,
      description,
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[other]],
      images: [
        {
          url: image,
          secureUrl: image.startsWith('https') ? image : undefined,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: pick(seo.ogImageAlt, lang) || title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    robots: seo.indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } }
      : { index: false, follow: false },
    icons: {
      icon: [
        { url: asset('/favicon-32.png'), sizes: '32x32', type: 'image/png' },
      ],
      apple: [{ url: asset('/logo.png'), sizes: '192x192' }],
    },
    manifest: asset('/manifest.webmanifest'),
    ...(seo.facebookAppId ? { facebook: { appId: seo.facebookAppId } } : {}),
    ...(seo.googleVerification ? { verification: { google: seo.googleVerification } } : {}),
    formatDetection: { telephone: false },
  };
}
