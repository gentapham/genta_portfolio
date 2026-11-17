import type { ReactNode } from 'react';
import { RootShell } from '@/components/RootShell';
import { siteViewport } from '@/lib/seo';

export const viewport = siteViewport;

export default function EnLayout({ children }: { children: ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
