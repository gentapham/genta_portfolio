import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/client';
import { login } from '@/lib/actions';
import { assertAdminSegment } from '@/lib/auth';

export const metadata: Metadata = { title: 'Đăng nhập' };

type Params = Promise<{ admin: string }>;

async function LoginCard({ params }: { params: Params }) {
  // only the configured admin URL shows the form; anything else is a 404
  await assertAdminSegment((await params).admin);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_70%)]" />
        <div className="absolute top-1/2 left-1/2 h-[28rem] w-[28rem] -translate-1/2 rounded-full bg-accent/12 blur-3xl" />
      </div>

      <div className="rise w-full max-w-md">
        <div className="hud-frame [--cut:22px]">
          <div className="hud-inner">
            {/* accent strip */}
            <div className="h-1 bg-linear-to-r from-accent-2 via-accent to-transparent" />

            <div className="px-7 pt-9 pb-8 sm:px-10">
              <div className="flex flex-col items-center text-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny static logo */}
                <img src="/logo.png" alt="" width={64} height={64} className="size-16" />
                <h1 className="mt-5 font-display text-2xl font-bold tracking-wide">Đăng nhập quản trị</h1>
                <p className="mt-2 text-sm text-muted">Vui lòng nhập ID và mật khẩu để tiếp tục.</p>
              </div>

              <div className="mt-8">
                <LoginForm action={login} />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 border-t border-line px-7 py-4 text-xs text-muted">
              <svg className="size-4 text-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4" y="11" width="16" height="10" rx="1" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <span>Khu vực giới hạn. Đăng nhập sai nhiều lần sẽ bị tạm khoá.</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function LoginSkeleton() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4" aria-busy="true" aria-label="Đang tải">
      <div className="skeleton h-[30rem] w-full max-w-md" />
    </main>
  );
}

export default function LoginPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginCard params={params} />
    </Suspense>
  );
}
