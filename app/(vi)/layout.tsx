import type { ReactNode } from 'react';
import { RootShell } from '@/components/RootShell';
import { siteViewport } from '@/lib/seo';

export const viewport = siteViewport;

export default function ViLayout({ children }: { children: ReactNode }) {
  return <RootShell lang="vi">{children}</RootShell>;
}
