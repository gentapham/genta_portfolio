import { Suspense, type ReactNode } from 'react';
import { AdminShell, ShellSkeleton } from '@/components/admin/Shell';
import { requireAdmin } from '@/lib/auth';

/** Nothing inside the panel renders until the session cookie has been verified. */
async function Gate({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <AdminShell>{children}</AdminShell>;
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
