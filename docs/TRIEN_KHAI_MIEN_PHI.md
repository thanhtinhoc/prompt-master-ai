# Triển khai miễn phí

Ứng dụng là website tĩnh: không có máy chủ, không có cơ sở dữ liệu, không có biến môi trường bí mật. Cấu hình dùng đường dẫn tương đối (`base: './'`) và định tuyến bằng dấu `#`, nên chạy được ở thư mục gốc hay thư mục con mà không cần cấu hình chuyển hướng.

## 1. GitHub Pages (tự động)

Kho mã đã có sẵn tệp `.github/workflows/deploy.yml`.

1. Tạo kho (repository) trên GitHub và đẩy toàn bộ mã nguồn lên nhánh `main`.
2. Vào **Settings → Pages**, mục **Build and deployment → Source**, chọn **Deploy from a branch**, nhánh `gh-pages`, thư mục `/ (root)` (thường GitHub tự chọn sẵn).
3. Mỗi lần đẩy mã lên `main`, GitHub sẽ tự chạy `npm ci`, `npm test`, `npm run build` và đăng thư mục `dist/`.
4. Địa chỉ website hiện trong tab **Actions** (bước deploy) hoặc trong **Settings → Pages**, dạng `https://<tên-tài-khoản>.github.io/<tên-kho>/`.

## 2. Cloudflare Pages

1. Đăng nhập Cloudflare → **Workers & Pages → Create → Pages → Connect to Git**, rồi chọn kho mã.
2. Cấu hình:
   - Framework preset: `None` (hoặc `Vite`)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Biến môi trường `NODE_VERSION` = `22` (nếu cần)
3. Bấm **Save and Deploy**.

Cách khác, không cần Git: chạy `npm run build` trên máy, rồi chọn **Upload assets** và kéo thả thư mục `dist/`.

## 3. Netlify

1. Đăng nhập Netlify → **Add new site → Import an existing project**, rồi chọn kho mã.
2. Build command `npm run build`, Publish directory `dist`.

Cách khác: kéo thả thư mục `dist/` vào https://app.netlify.com/drop.

## 4. Hosting tĩnh bất kỳ

Sao chép **toàn bộ nội dung** thư mục `dist/` lên máy chủ web (Apache, Nginx, hosting cPanel…). Bắt buộc dùng **HTTPS** để service worker (chế độ offline) và tính năng sao chép vào bộ nhớ tạm hoạt động đầy đủ.

## Kiểm tra sau khi triển khai

- Mở website, rồi mở **Công cụ nhà phát triển → Network**. Khi tạo câu lệnh, không được có yêu cầu nào tới máy chủ ngoài website của bạn.
- Tắt mạng rồi tải lại trang: ứng dụng vẫn hiển thị và tạo câu lệnh bình thường.
