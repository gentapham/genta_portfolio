import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/client';
import { PageHeader } from '@/components/admin/Shell';
import { saveItem } from '@/lib/actions';
import { adminBase, assertAdminSegment, requireAdmin } from '@/lib/auth';
import { readItem } from '@/lib/db';
import { findSection } from '@/lib/model';

type Params = Promise<{ admin: string; section: string; item: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { section: sectionId, item } = await params;
  const section = findSection(sectionId);
  if (!section || section.kind !== 'list') return { title: 'Không tìm thấy' };
  return { title: `${item === 'new' ? 'Thêm' : 'Sửa'} ${section.itemName}` };
}

export default async function ItemPage({ params }: { params: Params }) {
  const { admin, section: sectionId, item } = await params;
  await assertAdminSegment(admin);
  await requireAdmin();
  const section = findSection(sectionId);
  if (!section || section.kind !== 'list') notFound();

  const isNew = item === 'new';
  const id = isNew ? null : Number(item);
  if (!isNew && !Number.isInteger(id)) notFound();

  const values = id ? await readItem<Record<string, unknown>>(section.id, id) : {};
  if (!values) notFound();

  const listHref = `${await adminBase()}/${section.id}`;
  return (
    <>
      <PageHeader kicker={section.title} title={`${isNew ? 'Thêm' : 'Sửa'} ${section.itemName}`}>
        <Link href={listHref} className="btn-small">
          ← Quay lại danh sách
        </Link>
      </PageHeader>
      <ContentForm
        fields={section.fields}
        values={values}
        action={saveItem.bind(null, section.id, id)}
        submitLabel={isNew ? 'Thêm mới' : 'Lưu thay đổi'}
        cancelHref={listHref}
      />
    </>
  );
}
