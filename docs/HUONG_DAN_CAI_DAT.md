# Hướng dẫn cài đặt cho người mới

Bạn có hai cách: **dùng bản đã triển khai** (không phải cài gì) hoặc **tự chạy trên máy tính**.

## Cách 1 – Dùng bản đã triển khai (khuyến nghị)

1. Mở địa chỉ website đã được triển khai (xem [TRIEN_KHAI_MIEN_PHI.md](TRIEN_KHAI_MIEN_PHI.md)).
2. Cài thành ứng dụng (nếu muốn):
   - **Chrome / Edge trên máy tính**: bấm biểu tượng "Cài đặt ứng dụng" ở thanh địa chỉ.
   - **Android (Chrome)**: menu ⋮ → "Thêm vào màn hình chính".
   - **iPhone/iPad (Safari)**: nút Chia sẻ → "Thêm vào MH chính".
3. Sau lần mở đầu tiên, ứng dụng vẫn dùng được khi mất mạng. Chỉ việc mở nền tảng AI bên ngoài mới cần Internet.

## Cách 2 – Tự chạy trên máy tính

### Bước 1. Cài Node.js

1. Vào https://nodejs.org và tải bản **LTS** (20 trở lên).
2. Cài đặt với các tùy chọn mặc định.
3. Mở **Terminal** (macOS/Linux) hoặc **PowerShell** (Windows) và kiểm tra:

```bash
node -v
```

Kết quả dạng `v22.x.x` là đã cài thành công.

### Bước 2. Lấy mã nguồn

Tải mã nguồn (tệp ZIP hoặc `git clone`), giải nén, rồi mở cửa sổ lệnh **trong thư mục `prompt-master-ai`**.

### Bước 3. Cài thư viện (chỉ làm một lần)

```bash
npm install
```

### Bước 4. Chạy thử

```bash
npm run dev
```

Mở trình duyệt tại địa chỉ hiển thị (thường là `http://localhost:5173`). Nhấn `Ctrl + C` trong cửa sổ lệnh để dừng.

### Bước 5. Tạo bản chính thức (để đưa lên mạng)

```bash
npm run build
```

Kết quả nằm trong thư mục `dist/`. Xem thử bản này:

```bash
npm run preview
```

Lưu ý: không mở trực tiếp tệp `dist/index.html` bằng cách nhấp đúp. Trình duyệt chặn service worker và một số tính năng với địa chỉ `file://`. Hãy dùng `npm run preview` hoặc đưa lên hosting.

## Sự cố thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `npm: command not found` | Node.js chưa được cài, hoặc cần mở lại cửa sổ lệnh sau khi cài. |
| Báo cổng 5173 đang bận | Chạy `npm run dev -- --port 5180`. |
| Trang trắng sau khi cập nhật phiên bản | Tải lại trang bằng `Ctrl + Shift + R` để service worker nhận bản mới. |
| Mất dữ liệu sau khi xóa lịch sử trình duyệt | Dữ liệu chỉ nằm trên trình duyệt. Hãy khôi phục từ tệp sao lưu JSON đã xuất. |
