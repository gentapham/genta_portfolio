import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmSubmit, ContentForm, PendingButton } from '@/components/admin/client';
import { PageHeader } from '@/components/admin/Shell';
import { removeItem, reorderItem, saveSingle } from '@/lib/actions';
import { adminBase, assertAdminSegment, requireAdmin } from '@/lib/auth';
import { readList, readSingle } from '@/lib/db';
import { findSection, type ListSection } from '@/lib/model';

type Params = Promise<{ admin: string; section: string }>;
type Search = Promise<{ saved?: string; deleted?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const section = findSection((await params).section);
  return { title: section?.title ?? 'Không tìm thấy' };
}

/** Human-readable preview of any stored value for the list rows. */
function preview(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'object') {
    const v = value as { vi?: unknown };
    return typeof v.vi === 'string' ? v.vi : '';
  }
  return String(value);
}

async function ListView({ section, notice, adminPath }: { section: ListSection; notice: string | null; adminPath: string }) {
  const items = await readList<Record<string, unknown>>(section.id);
  const base = `${adminPath}/${section.id}`;

  return (
    <>
      <PageHeader kicker={section.group} title={section.title} description={section.description}>
        <Link href={`${base}/new`} className="btn-primary">
          + Thêm {section.itemName}
        </Link>
      </PageHeader>

      {notice && (
        <p role="status" className="mb-6 border-l-2 border-ok bg-ok/10 px-4 py-3 text-sm text-ok">
          {notice}
        </p>
      )}

      {items.length === 0 ? (
        <div className="hud-frame">
          <div className="hud-inner p-10 text-center">
            <p className="font-display text-lg font-semibold">Chưa có {section.itemName} nào</p>
            <p className="mt-2 text-sm text-muted">Bấm nút bên trên để thêm mục đầu tiên. Mục này sẽ không hiện trên trang chính khi còn trống.</p>
          </div>
        </div>
      ) : (
        <ol className="grid grid-cols-1 gap-3">
          {items.map((item, i) => (
            <li key={item.id} className="hud-frame">
              <div className="hud-inner flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                <span className="font-display text-2xl font-bold text-accent/40">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-semibold">{preview(item[section.titleField]) || '(chưa có tên)'}</p>
                  {section.subtitleField && <p className="truncate text-sm text-muted">{preview(item[section.subtitleField])}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <form action={reorderItem.bind(null, section.id, item.id, 'up')}>
                    <PendingButton className="btn-small w-9 px-0" label="Chuyển lên" disabled={i === 0}>
                      ▲
                    </PendingButton>
                  </form>
                  <form action={reorderItem.bind(null, section.id, item.id, 'down')}>
                    <PendingButton className="btn-small w-9 px-0" label="Chuyển xuống" disabled={i === items.length - 1}>
                      ▼
                    </PendingButton>
                  </form>
                  <Link href={`${base}/${item.id}`} className="btn-small">
                    Sửa
                  </Link>
                  <form action={removeItem.bind(null, section.id, item.id)}>
                    <ConfirmSubmit
                      className="btn-danger"
                      message={`Xoá "${preview(item[section.titleField])}"? Thao tác này không thể hoàn tác.`}
                    >
                      Xoá
                    </ConfirmSubmit>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

export default async function SectionPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const [{ admin, section: sectionId }, query] = await Promise.all([params, searchParams]);
  await assertAdminSegment(admin);
  await requireAdmin();
  const section = findSection(sectionId);
  if (!section) notFound();

  if (section.kind === 'list') {
    const notice = query.saved ? 'Đã lưu. Trang chính đã được cập nhật.' : query.deleted ? 'Đã xoá.' : null;
    return <ListView section={section} notice={notice} adminPath={await adminBase()} />;
  }

  const values = (await readSingle<Record<string, unknown>>(section.id)) as Record<string, unknown>;
  return (
    <>
      <PageHeader kicker={section.group} title={section.title} description={section.description} />
      <ContentForm fields={section.fields} values={values} action={saveSingle.bind(null, section.id)} />
    </>
  );
}
