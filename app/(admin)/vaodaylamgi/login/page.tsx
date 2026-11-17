import type { Metadata } from 'next';
import { LoginForm } from '@/components/admin/client';
import { login } from '@/lib/actions';

export const metadata: Metadata = { title: 'Đăng nhập' };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="absolute top-1/2 left-1/2 h-96 w-96 -translate-1/2 rounded-full bg-accent/15 blur-3xl" />
      </div>

      <div className="rise hud-frame w-full max-w-sm [--cut:22px]">
        <div className="hud-inner p-7 sm:p-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static logo */}
          <img src="/logo.png" alt="" width={56} height={56} className="size-14" />
          <p className="kicker mt-6">Restricted area</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Genta Admin</h1>
          <p className="mt-2 mb-7 text-sm text-muted">Đăng nhập để chỉnh sửa nội dung trang portfolio.</p>
          <LoginForm action={login} />
        </div>
      </div>
    </main>
  );
}
