import type { ReactNode } from 'react';
import Link from 'next/link';
import { logout } from '@/lib/actions';
import { SECTIONS, SECTION_GROUPS } from '@/lib/model';
import { NavLink } from './client';

function Brand({ base }: { base: string }) {
  return (
    <Link href={base} className="flex items-center gap-3 font-display text-base font-bold tracking-[0.2em] uppercase">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static logo */}
      <img src="/logo.png" alt="" width={32} height={32} className="size-8" />
      <span>
        Control <span className="text-accent">Panel</span>
      </span>
    </Link>
  );
}

function Nav({ base }: { base: string }) {
  return (
    <nav className="grid gap-6">
      <div>
        <NavLink href={base} exact>
          Tổng quan
        </NavLink>
        <NavLink href={`${base}/stats`}>Thống kê truy cập</NavLink>
      </div>
      {SECTION_GROUPS.map((group) => (
        <div key={group}>
          <p className="mb-1 px-3 font-display text-[11px] font-semibold tracking-[0.25em] text-muted/70 uppercase">{group}</p>
          {SECTIONS.filter((section) => section.group === group).map((section) => (
            <NavLink key={section.id} href={`${base}/${section.id}`}>
              {section.title}
            </NavLink>
          ))}
        </div>
      ))}
      <div>
        <p className="mb-1 px-3 font-display text-[11px] font-semibold tracking-[0.25em] text-muted/70 uppercase">Bảo mật</p>
        <NavLink href={`${base}/account`}>Tài khoản & Đường dẫn</NavLink>
      </div>
    </nav>
  );
}

export function AdminShell({ base, children }: { base: string; children: ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      {/* sidebar (desktop) */}
      <aside className="hidden border-r border-line bg-surface/60 lg:block">
        <div className="sticky top-0 flex h-screen flex-col gap-8 overflow-y-auto p-6">
          <Brand base={base} />
          <div className="flex-1">
            <Nav base={base} />
          </div>
          <div className="grid gap-2">
            <a href="/" target="_blank" rel="noopener" className="btn-small">
              Xem trang chính ↗
            </a>
            <form action={logout}>
              <button type="submit" className="btn-small w-full">
                Đăng xuất
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* top bar (mobile) */}
        <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Brand base={base} />
            <form action={logout}>
              <button type="submit" className="btn-small">
                Thoát
              </button>
            </form>
          </div>
          <details className="border-t border-line">
            <summary className="cursor-pointer px-4 py-2.5 font-display text-xs font-semibold tracking-widest text-muted uppercase">Danh mục</summary>
            <div className="max-h-[60vh] overflow-y-auto px-2 pb-4">
              <Nav base={base} />
            </div>
          </details>
        </header>

        <main className="mx-auto w-full max-w-5xl min-w-0 px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ kicker, title, description, children }: { kicker: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="kicker">{kicker}</p>
        <h1 className="mt-2 font-display text-3xl font-bold">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      </div>
      {children}
    </div>
  );
}

// ---------- skeletons ----------
export function ContentSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải">
      <div className="skeleton h-4 w-32" />
      <div className="skeleton mt-3 h-9 w-72 max-w-full" />
      <div className="skeleton mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8 grid gap-4">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="skeleton h-20" />
        ))}
      </div>
    </div>
  );
}

export function ShellSkeleton() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]" aria-busy="true" aria-label="Đang tải">
      <aside className="hidden border-r border-line bg-surface/60 p-6 lg:block">
        <div className="skeleton h-8 w-40" />
        <div className="mt-10 grid gap-3">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="skeleton h-7" style={{ width: `${60 + ((i * 17) % 35)}%` }} />
          ))}
        </div>
      </aside>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
        <ContentSkeleton />
      </div>
    </div>
  );
}
