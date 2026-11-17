import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/admin/Shell';
import { adminBase, assertAdminSegment, requireAdmin } from '@/lib/auth';
import { resolveSiteUrl } from '@/lib/content';
import { readList, readSingle } from '@/lib/db';
import { SECTIONS, SECTION_GROUPS } from '@/lib/model';
import type { Seo } from '@/lib/types';

export const metadata: Metadata = { title: 'Tổng quan' };

export default async function DashboardPage({ params }: { params: Promise<{ admin: string }> }) {
  await assertAdminSegment((await params).admin);
  await requireAdmin();
  const base = await adminBase();

  const [seo, counts] = await Promise.all([
    readSingle<Seo>('seo'),
    Promise.all(
      SECTIONS.map(async (section) => [section.id, section.kind === 'list' ? (await readList(section.id)).length : null] as const),
    ),
  ]);
  const countOf = new Map(counts);
  const siteUrl = resolveSiteUrl(seo);
  const needsUrl = !seo.siteUrl;

  return (
    <>
      <PageHeader kicker="Bảng điều khiển" title="Tổng quan" description="Chọn một mục để thêm, sửa hoặc xoá nội dung. Mọi thay đổi hiện trên trang chính ngay sau khi lưu." />

      {needsUrl && (
        <p className="mb-8 border-l-2 border-warn bg-warn/10 px-4 py-3 text-sm">
          <strong className="text-warn">Chưa khai báo địa chỉ website.</strong> Ảnh chia sẻ trên Facebook / Zalo cần địa chỉ đầy đủ mới hiển thị. Hiện đang dùng{' '}
          <code className="font-mono">{siteUrl}</code>.{' '}
          <Link href={`${base}/seo`} className="font-semibold text-accent underline">
            Điền trong mục SEO & Chia sẻ
          </Link>
          .
        </p>
      )}

      <div className="grid gap-10">
        {SECTION_GROUPS.map((group) => (
          <section key={group}>
            <h2 className="sub-title">{group}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {SECTIONS.filter((section) => section.group === group).map((section) => {
                const count = countOf.get(section.id);
                return (
                  <Link key={section.id} href={`${base}/${section.id}`} className="hud-frame hud-lift group block">
                    <div className="hud-inner flex flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold transition group-hover:text-accent">{section.title}</h3>
                        {typeof count === 'number' && (
                          <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 font-display text-sm font-bold text-accent">{count}</span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-muted">{section.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
