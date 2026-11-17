import type { Metadata } from 'next';
import { HomePage } from '@/components/site/HomePage';
import { buildMetadata } from '@/lib/seo';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata('vi');
}

export default function Page() {
  return <HomePage lang="vi" />;
}
