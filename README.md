# Genta Portfolio

Trang portfolio cá nhân của Genta (Phạm Huỳnh Ngọc Hiếu), phong cách game thủ, có trang quản trị để chỉnh sửa toàn bộ nội dung.

- **Next.js 16** (App Router, Cache Components) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **MySQL** (mysql2)
- Song ngữ Việt / Anh (`/` và `/en`), chế độ Tối / Sáng (mặc định Tối)

## Chạy trên máy

Yêu cầu: Node.js 20 trở lên và MySQL (ví dụ Laragon).

```bash
npm install
cp .env.example .env.local   # rồi điền ADMIN_PASSWORD và SESSION_SECRET
npm run dev                  # http://localhost:3000
```

Lần chạy đầu tiên, ứng dụng tự tạo database `genta_portfolio`, hai bảng `settings`, `items` và nạp nội dung mặc định. Không cần chạy lệnh migrate.

Chạy bản production:

```bash
npm run build
npm start
```

## Trang quản trị

- Địa chỉ: `/vaodaylamgi`
- Mật khẩu: giá trị `ADMIN_PASSWORD` trong `.env.local`
- Sai mật khẩu 5 lần sẽ bị khoá 10 phút.

Trong trang quản trị có thể thêm, sửa, xoá và sắp xếp: thông tin chính, bảng thông tin, giới thiệu, đặc điểm, kinh nghiệm, kỹ năng, học vấn, game, sở thích, dịch vụ đề xuất, liên hệ, SEO và toàn bộ chữ trên giao diện. Mỗi nội dung đều có hai phiên bản Việt / Anh.

Sau khi lưu, trang chính được cập nhật ngay (cache được làm mới theo yêu cầu).

## SEO và chia sẻ Facebook / Zalo

Vào **Cài đặt → SEO & Chia sẻ** và điền **Địa chỉ website** (ví dụ `https://genta.vn`). Facebook và Zalo chỉ nhận ảnh chia sẻ có địa chỉ đầy đủ, nên bước này là bắt buộc sau khi đưa trang lên mạng.

Trang đã có sẵn:

- thẻ Open Graph và Twitter Card đầy đủ cho từng ngôn ngữ
- ảnh chia sẻ 1200×630 (tự cắt và nén khi tải lên)
- `canonical`, `hreflang`, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`
- dữ liệu có cấu trúc JSON-LD (Person, ProfilePage, WebSite)

Kiểm tra sau khi triển khai:

- Facebook: <https://developers.facebook.com/tools/debug/>
- Zalo: <https://developers.zalo.me/tools/debug-sharing>

## Cấu trúc thư mục

```
app/
  (vi)/            trang tiếng Việt  (/)
  (en)/en/         trang tiếng Anh   (/en)
  (admin)/vaodaylamgi/   trang quản trị
  media/[name]/    phục vụ ảnh đã tải lên
  sitemap.ts, robots.ts, manifest.ts
components/
  site/            giao diện trang chính
  admin/           giao diện trang quản trị
lib/
  defaults.ts      nội dung mặc định (dùng để nạp lần đầu)
  model.ts         mô tả các mục và trường dữ liệu của trang quản trị
  db.ts            truy vấn MySQL
  content.ts       đọc nội dung có cache cho trang chính
  actions.ts       xử lý lưu / xoá / sắp xếp / đăng nhập
  auth.ts          phiên đăng nhập
  media.ts         xử lý ảnh tải lên
  seo.ts           thẻ meta
uploads/           ảnh tải lên từ trang quản trị (không đưa lên git, trừ ảnh seed-*)
```

Muốn thêm một trường mới cho một mục: khai báo trong `lib/model.ts`, thêm giá trị mặc định trong `lib/defaults.ts`, rồi hiển thị trong `components/site/HomePage.tsx`.

## Triển khai lên VPS

1. Tạo database và người dùng MySQL, điền vào `.env.local` trên máy chủ.
2. Đặt `ADMIN_PASSWORD` và `SESSION_SECRET` mới (không dùng lại giá trị trên máy cá nhân).
3. `npm ci && npm run build && npm start` (nên chạy bằng PM2 và đặt sau Nginx có HTTPS).
4. Giữ thư mục `uploads/` khi cập nhật mã nguồn, vì ảnh đã tải lên nằm ở đó.
5. Sao lưu định kỳ database và thư mục `uploads/`.
