import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { RootShell } from '@/components/RootShell';

export const metadata: Metadata = {
  title: { default: 'Control Panel', template: '%s · Control Panel' },
  robots: { index: false, follow: false },
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0705',
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <RootShell lang="vi">{children}</RootShell>;
}
