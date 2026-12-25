// Đường dẫn file tĩnh. Khi trang chạy ở thư mục con (vd. github.io/ten-repo)
// thì NEXT_PUBLIC_BASE_PATH là "/ten-repo"; với tên miền riêng thì để trống.
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');

/** Thêm base path cho đường dẫn nội bộ bắt đầu bằng "/"; giữ nguyên URL tuyệt đối. */
export function asset(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  return `${BASE_PATH}${path}`;
}
