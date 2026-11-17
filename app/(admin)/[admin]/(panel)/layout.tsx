import { Suspense, type ReactNode } from 'react';
import { AdminShell, ShellSkeleton } from '@/components/admin/Shell';
import { adminBase, assertAdminSegment, requireAdmin } from '@/lib/auth';

/** Nothing inside the panel renders until the session cookie has been verified. */
async function Gate({ params, children }: { params: Promise<{ admin: string }>; children: ReactNode }) {
  // segment check first: an unknown URL must 404, never redirect to the login page
  await assertAdminSegment((await params).admin);
  await requireAdmin();
  return <AdminShell base={await adminBase()}>{children}</AdminShell>;
}

export default function PanelLayout({ params, children }: { params: Promise<{ admin: string }>; children: ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Gate params={params}>{children}</Gate>
    </Suspense>
  );
}
