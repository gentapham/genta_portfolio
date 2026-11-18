import type { Metadata } from 'next';
import { ConfirmSubmit } from '@/components/admin/client';
import { PageHeader } from '@/components/admin/Shell';
import { resetStats } from '@/lib/actions';
import { assertAdminSegment, requireAdmin } from '@/lib/auth';
import { getStats, type Totals } from '@/lib/stats';

export const metadata: Metadata = { title: 'Thống kê' };

const number = (value: number) => value.toLocaleString('vi-VN');
/** yyyy-mm-dd -> dd/mm */
const shortDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const PAGE_NAMES: Record<string, string> = { '/': 'Tiếng Việt ( / )', '/en': 'English ( /en )' };
const DEVICE_NAMES: Record<string, string> = { desktop: 'Máy tính', mobile: 'Điện thoại / máy tính bảng' };

const CONTACT_NAMES: Record<string, string> = { phone: 'Điện thoại', email: 'Email', facebook: 'Facebook', steam: 'Steam', link: 'Link khác' };

/** "partner:BNIX" -> "Dịch vụ · BNIX" */
function clickName(label: string): string {
  const [kind, ...rest] = label.split(':');
  const name = rest.join(':');
  if (kind === 'partner') return `Dịch vụ · ${name}`;
  if (kind === 'contact') return `Liên hệ · ${CONTACT_NAMES[name] ?? name}`;
  if (kind === 'copy') return `Sao chép · ${CONTACT_NAMES[name] ?? name}`;
  return label;
}

function Tile({ label, totals }: { label: string; totals: Totals }) {
  return (
    <div className="hud-frame">
      <div className="hud-inner p-5">
        <p className="font-display text-[11px] font-semibold tracking-[0.25em] text-muted uppercase">{label}</p>
        <p className="mt-3 font-display text-4xl font-bold text-accent">{number(totals.views)}</p>
        <p className="mt-1 text-sm text-muted">
          lượt xem · <span className="font-semibold text-fg">{number(totals.visitors)}</span> khách
        </p>
      </div>
    </div>
  );
}

function Ranking({ title, rows, empty, rename }: { title: string; rows: { name: string; count: number }[]; empty: string; rename?: (name: string) => string }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <div className="hud-frame">
      <div className="hud-inner p-5 sm:p-6">
        <h2 className="sub-title">{title}</h2>
        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{empty}</p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3">
            {rows.map((row) => (
              <li key={row.name}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="min-w-0 truncate">{rename ? rename(row.name) : row.name}</span>
                  <span className="shrink-0 font-display font-semibold text-accent">{number(row.count)}</span>
                </div>
                <div className="mt-1.5 h-1 bg-surface-2">
                  <div className="h-full bg-linear-to-r from-accent to-accent-2" style={{ width: `${(row.count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default async function StatsPage({ params, searchParams }: { params: Promise<{ admin: string }>; searchParams: Promise<{ cleared?: string }> }) {
  const [{ admin }, query] = await Promise.all([params, searchParams]);
  await assertAdminSegment(admin);
  await requireAdmin();

  const stats = await getStats();
  const peak = Math.max(1, ...stats.daily.map((day) => day.views));

  return (
    <>
      <PageHeader
        kicker="Tổng quan"
        title="Thống kê truy cập"
        description="Lượt xem trang chính và lượt bấm vào các link. Không tính lượt truy cập của bạn khi đang đăng nhập admin, và không tính bot."
      />

      {query.cleared && (
        <p role="status" className="mb-6 border-l-2 border-ok bg-ok/10 px-4 py-3 text-sm text-ok">
          Đã xoá toàn bộ số liệu thống kê.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Hôm nay" totals={stats.today} />
        <Tile label="7 ngày qua" totals={stats.week} />
        <Tile label="30 ngày qua" totals={stats.month} />
        <Tile label="Từ trước đến nay" totals={stats.all} />
      </div>

      <div className="hud-frame mt-6">
        <div className="hud-inner p-5 sm:p-6">
          <h2 className="sub-title">Lượt xem 30 ngày qua</h2>
          {/* one column per day; height is relative to the busiest day */}
          <div className="mt-6 flex h-44 items-end gap-[3px]" role="img" aria-label={`Biểu đồ lượt xem 30 ngày, cao nhất ${peak} lượt trong một ngày`}>
            {stats.daily.map((day) => (
              <div key={day.day} className="group relative flex h-full min-w-0 flex-1 items-end" title={`${shortDay(day.day)}: ${day.views} lượt xem, ${day.visitors} khách`}>
                <div
                  className={`w-full transition-colors group-hover:bg-accent-2 ${day.views ? 'bg-accent' : 'bg-surface-2'}`}
                  style={{ height: day.views ? `${Math.max(4, (day.views / peak) * 100)}%` : '2px' }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between font-display text-[11px] tracking-wider text-muted">
            <span>{shortDay(stats.daily[0].day)}</span>
            <span>{shortDay(stats.daily[14].day)}</span>
            <span>{shortDay(stats.daily[29].day)}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Ranking title="Lượt bấm link (30 ngày)" rows={stats.clicks} empty="Chưa có lượt bấm nào." rename={clickName} />
        <Ranking
          title="Nguồn truy cập (30 ngày)"
          rows={stats.referrers}
          empty="Chưa có dữ liệu."
          rename={(name) => name || 'Trực tiếp / không rõ nguồn'}
        />
        <Ranking title="Ngôn ngữ (30 ngày)" rows={stats.pages} empty="Chưa có dữ liệu." rename={(name) => PAGE_NAMES[name] ?? name} />
        <Ranking title="Thiết bị (30 ngày)" rows={stats.devices} empty="Chưa có dữ liệu." rename={(name) => DEVICE_NAMES[name] ?? name} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p className="max-w-xl text-xs text-muted">
          “Khách” là số người khác nhau trong từng ngày; một người quay lại vào ngày khác được tính là khách mới. Trang không lưu địa chỉ IP, chỉ lưu một mã băm đổi mỗi ngày.
        </p>
        <form action={resetStats}>
          <ConfirmSubmit className="btn-danger" message="Xoá toàn bộ số liệu thống kê? Thao tác này không thể hoàn tác.">
            Xoá số liệu
          </ConfirmSubmit>
        </form>
      </div>
    </>
  );
}
