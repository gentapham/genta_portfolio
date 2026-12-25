import type { NextConfig } from 'next';

// Bản tĩnh cho GitHub Pages: `next build` xuất toàn bộ trang ra thư mục out/.
// NEXT_PUBLIC_BASE_PATH do workflow deploy đặt (trống khi dùng tên miền riêng).
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  output: 'export',
  basePath: basePath || undefined,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
