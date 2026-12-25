# Genta Portfolio

Trang portfolio cá nhân của Genta, phong cách game thủ, song ngữ Việt/Anh.
Bản tĩnh (Next.js 16 `output: 'export'`), chạy trên GitHub Pages tại https://genta.click.

## Chạy trên máy

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # xuất trang tĩnh ra thư mục out/
```

## Sửa nội dung

Toàn bộ nội dung (hồ sơ, kinh nghiệm, kỹ năng, game, đối tác, liên hệ, SEO, chữ trên giao diện)
nằm trong `content/site.json`. Sửa file này rồi push lên `main`; GitHub Actions tự build và đưa lên trang.

- Ảnh đại diện và ảnh chia sẻ: đặt file vào `public/media/`, rồi sửa `profile.avatar` / `seo.ogImage` trong `content/site.json`.
- Nhạc nền: `public/audio/background.mp3`.

## Triển khai

`.github/workflows/deploy.yml` build và deploy mỗi lần push vào `main`, và tự build lại mỗi tuần
để "level" (tuổi) trên thẻ người chơi luôn đúng. Tên miền riêng khai báo trong Settings → Pages.

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `app/(vi)`, `app/(en)` | Trang chủ tiếng Việt (`/`) và tiếng Anh (`/en`) |
| `components/site` | Giao diện trang và các hiệu ứng phía trình duyệt |
| `content/site.json` | Nội dung trang |
| `lib/` | Đọc nội dung, SEO, tính level, đường dẫn file tĩnh |
| `public/` | Ảnh, nhạc, favicon |

## Bản cũ có trang quản trị

Bản trước (Next.js + MySQL, có trang quản trị và thống kê lượt xem) được giữ ở tag `v1-dynamic`.
