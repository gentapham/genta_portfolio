import type { Metadata } from 'next';
import { AccountForm } from '@/components/admin/client';
import { PageHeader } from '@/components/admin/Shell';
import { getAuthConfig } from '@/lib/account';
import { saveAccount } from '@/lib/actions';
import { assertAdminSegment, requireAdmin } from '@/lib/auth';
import { resolveSiteUrl } from '@/lib/content';
import { readSingle } from '@/lib/db';
import type { Seo } from '@/lib/types';

export const metadata: Metadata = { title: 'Tài khoản & Đường dẫn' };

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ admin: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ admin }, query] = await Promise.all([params, searchParams]);
  await assertAdminSegment(admin);
  await requireAdmin();

  const [config, seo] = await Promise.all([getAuthConfig(), readSingle<Seo>('seo')]);

  return (
    <>
      <PageHeader
        kicker="Bảo mật"
        title="Tài khoản & Đường dẫn"
        description="Đổi ID đăng nhập, mật khẩu và địa chỉ của trang admin. Mật khẩu được lưu dưới dạng mã băm, không ai đọc lại được."
      />
      {query.saved && (
        <p role="status" className="mb-6 border-l-2 border-ok bg-ok/10 px-4 py-3 text-sm text-ok">
          Đã lưu. Địa chỉ trang admin hiện tại là <strong className="font-mono">/{config.segment}</strong>. Các thiết bị khác đã bị đăng xuất.
        </p>
      )}
      <AccountForm action={saveAccount} username={config.username} segment={config.segment} siteUrl={resolveSiteUrl(seo).replace(/^https?:\/\//, '')} />
    </>
  );
}
