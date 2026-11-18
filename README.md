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
cp .env.example .env.local   # rồi điền ADMIN_USERNAME, ADMIN_PASSWORD và SESSION_SECRET
npm run dev                  # http://localhost:3000
```

Lần chạy đầu tiên, ứng dụng tự tạo database `genta_portfolio`, hai bảng `settings`, `items` và nạp nội dung mặc định. Không cần chạy lệnh migrate.

Chạy bản production:

```bash
npm run build
npm start
```

## Trang quản trị

- Địa chỉ ban đầu: `/vaodaylamgi`
- ID và mật khẩu ban đầu: `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong `.env.local`. Lần đầu mở trang admin, tài khoản này được chép vào database (mật khẩu ở dạng mã băm scrypt); sau đó nên xoá hai dòng này khỏi `.env.local`.
- Nhập sai 5 lần sẽ bị khoá 10 phút.
- Trong mục **Tài khoản & Đường dẫn** có thể đổi ID, mật khẩu và địa chỉ trang admin. Tất cả được lưu trong database.
- Quên mật khẩu hoặc địa chỉ admin: khai báo lại `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong `.env.local`, xoá dòng `admin` trong bảng `settings` (`DELETE FROM settings WHERE name = 'admin';`) rồi khởi động lại. Trang sẽ tạo lại tài khoản từ `.env.local` ở địa chỉ `/vaodaylamgi`.

Trong trang quản trị có thể thêm, sửa, xoá và sắp xếp: thông tin chính, bảng thông tin, giới thiệu, đặc điểm, kinh nghiệm, kỹ năng, học vấn, game, sở thích, dịch vụ đề xuất, liên hệ, SEO và toàn bộ chữ trên giao diện. Mỗi nội dung đều có hai phiên bản Việt / Anh.

Sau khi lưu, trang chính được cập nhật ngay (cache được làm mới theo yêu cầu).

Mục **Thống kê truy cập** hiển thị lượt xem, số khách theo ngày, nguồn truy cập, thiết bị, ngôn ngữ và lượt bấm vào link dịch vụ / liên hệ trong 30 ngày. Số liệu nằm trong bảng `events`. Không tính bot và không tính lượt truy cập của người đang đăng nhập admin. Trang không lưu địa chỉ IP, chỉ lưu một mã băm đổi mỗi ngày.

## SEO và chia sẻ Facebook / Zalo

Địa chỉ website mặc định là `https://genta.click`. Nếu đổi tên miền, vào **Cài đặt → SEO & Chia sẻ** và sửa ô **Địa chỉ website**. Facebook và Zalo chỉ nhận ảnh chia sẻ có địa chỉ đầy đủ, nên ô này phải khớp với tên miền thật.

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
  (admin)/[admin]/ trang quản trị (đường dẫn cấu hình được)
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
  account.ts       ID, mật khẩu và đường dẫn trang quản trị
  media.ts         xử lý ảnh tải lên
  seo.ts           thẻ meta
uploads/           ảnh tải lên từ trang quản trị (không đưa lên git, trừ ảnh seed-*)
```

Muốn thêm một trường mới cho một mục: khai báo trong `lib/model.ts`, thêm giá trị mặc định trong `lib/defaults.ts`, rồi hiển thị trong `components/site/HomePage.tsx`.

## Triển khai lên VPS (genta.click)

1. Tạo một database và một người dùng MySQL riêng cho trang (không dùng `root`), điền vào `.env.local` trên máy chủ.
2. Đặt `ADMIN_USERNAME`, `ADMIN_PASSWORD` (ít nhất 10 ký tự) và `SESSION_SECRET` (ít nhất 32 ký tự) mới. Không dùng lại giá trị trên máy cá nhân.
3. Build và chạy bằng PM2:

   ```bash
   npm ci
   npm run build
   pm2 start npm --name genta -- start
   ```

4. Đặt Nginx phía trước, bật HTTPS (Let's Encrypt) và chuyển tiếp về cổng 3000:

   ```nginx
   server {
     server_name genta.click www.genta.click;
     client_max_body_size 12m;            # ảnh tải lên từ trang quản trị

     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $remote_addr;   # ghi đè, không nối thêm: chống giả mạo IP
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```

5. Chỉ mở cổng 80 và 443 ra ngoài. Cổng 3000 và 3306 (MySQL) chỉ cho truy cập nội bộ.
6. Giữ thư mục `uploads/` khi cập nhật mã nguồn, vì ảnh đã tải lên nằm ở đó.
7. Sao lưu định kỳ database và thư mục `uploads/`.

## Bảo mật

- Trang quản trị: mật khẩu so sánh an toàn theo thời gian, khoá 10 phút sau 5 lần sai theo IP và sau 30 lần sai trên toàn hệ thống, mỗi lần sai bị làm chậm.
- Phiên đăng nhập: cookie `HttpOnly`, `SameSite=Strict`, `Secure` (trên production), hết hạn sau 1 ngày. Đổi ID, mật khẩu hoặc `SESSION_SECRET` sẽ đăng xuất mọi phiên cũ.
- Mọi thao tác ghi dữ liệu đều kiểm tra phiên ở phía máy chủ. Truy vấn SQL dùng tham số.
- Ảnh tải lên được giải mã và mã hoá lại bằng sharp (loại bỏ mã ẩn và dữ liệu EXIF), giới hạn 10MB và 50 megapixel.
- Header: Content-Security-Policy, HSTS, chống nhúng trang (frame-ancestors), `nosniff`, Permissions-Policy.
- Đường dẫn trang quản trị không xuất hiện trong `robots.txt` hay `sitemap.xml`, đổi được trong trang quản trị; mọi địa chỉ khác chỉ hiện trang không tìm thấy.
- Không đưa `.env.local` lên git. Nếu lộ mật khẩu, đổi cả `ADMIN_PASSWORD` lẫn `SESSION_SECRET`.
