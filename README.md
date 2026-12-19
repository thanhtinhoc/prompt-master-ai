# PROMPT MASTER AI – Trợ lý kiến tạo câu lệnh AI chuyên nghiệp

**Phiên bản 1.0 • Ngôn ngữ mặc định: Tiếng Việt**

PROMPT MASTER AI là ứng dụng web chạy hoàn toàn trên trình duyệt. Ứng dụng giúp bạn biến một ý tưởng thành câu lệnh (prompt) có cấu trúc chuyên gia cho các nền tảng AI như ChatGPT, Claude, Gemini, Midjourney, Veo, Kling…

- **Không cần API Key**, không cần mua dịch vụ AI, không cần đăng nhập.
- **Không có máy chủ.** Mọi dữ liệu nằm trong IndexedDB/LocalStorage trên thiết bị của bạn.
- **Hoạt động offline** sau lần mở đầu tiên (PWA), và cài được như một ứng dụng.
- **Không gửi nội dung tự động.** Ứng dụng chỉ sao chép câu lệnh và mở trang chính thức của nền tảng; bạn tự dán (Ctrl + V) và tự gửi.
- **Không có chức năng AI giả lập.** Mọi kết quả trong ứng dụng đều do quy tắc và mẫu chạy cục bộ tạo ra, và được ghi rõ như vậy.

## Hai loại kết quả

| | A. PROMPT DÙNG NGAY | B. PROMPT NHỜ AI TỐI ƯU |
|---|---|---|
| Tạo bởi | Quy tắc và mẫu **cục bộ**, không dùng AI | Quy tắc cục bộ, tạo ra một **meta-prompt** |
| Cách dùng | Dán thẳng vào nền tảng AI | Gửi sang AI bên ngoài để AI viết lại câu lệnh tốt hơn |
| Nhãn trên giao diện | "Tạo cục bộ theo quy tắc — không dùng AI" | "Bạn tự gửi sang nền tảng AI bên ngoài" |

## Chức năng

**Bắt đầu và trợ lý chuyên sâu**
- Trang chủ.
- Tạo Prompt thông minh: phân loại ý tưởng cục bộ, chuẩn hóa, kiểm tra thông tin thiếu và mâu thuẫn.
- **SKKN PRO**: trợ lý sáng kiến kinh nghiệm theo quy trình 9 bước.
- **Tích hợp NLS – AI – ATM**: tích hợp năng lực số, giáo dục AI và an toàn mạng vào hồ sơ dạy học.

**Tạo Prompt theo lĩnh vực**
- Văn bản, lập trình, giáo dục, hành chính, nghiên cứu khoa học.
- Word / Excel / PowerPoint, poster / infographic, âm thanh và giọng đọc.

**Hình ảnh và video**
- Tạo ảnh (≈32 trường, hơn 30 phong cách, tham số riêng cho từng nền tảng), chỉnh sửa ảnh.
- Tạo video, ảnh thành video.
- Quản lý nhân vật (mã NV01…, khóa từng thuộc tính) và quản lý phân cảnh (kéo thả, kiểm tra liên tục, nhập/xuất JSON).

**Công cụ và dữ liệu**
- Nâng cấp Prompt; Phân tích & đánh giá (thang 100 điểm).
- Thư viện 113 mẫu, tìm kiếm không cần dấu.
- Dự án của tôi (phiên bản, sao lưu); Lịch sử; Yêu thích; Cài đặt; Hướng dẫn.

## Bắt đầu nhanh

Cần [Node.js](https://nodejs.org) 20 trở lên.

```bash
npm install
```

```bash
npm run dev
```

Mở địa chỉ hiện trong cửa sổ lệnh (mặc định `http://localhost:5173`).

Tạo bản production:

```bash
npm run build
```

Thư mục `dist/` là website tĩnh hoàn chỉnh, đưa lên hosting tĩnh nào cũng chạy.

## Tải về và dùng ngay

- **Dùng trên web (cả điện thoại):** https://thanhtinhoc.github.io/prompt-master-ai/
- **Tải bản cài Windows:** https://github.com/thanhtinhoc/prompt-master-ai/releases/latest

## Bản cài đặt cho Windows

| Tệp | Cách dùng |
|---|---|
| `release/PromptMasterAI-CaiDat-1.0.0.exe` | Trình cài đặt. Cài cho người dùng hiện tại, không cần quyền quản trị. Tạo biểu tượng trên màn hình và trong menu Start; gỡ được trong "Apps & features". |
| `release/PromptMasterAI-KhongCanCai-1.0.0.exe` | Bản chạy ngay, không cần cài (dùng được từ USB). |

Bản máy tính dùng cùng giao diện với bản web (Electron), chạy hoàn toàn offline, không kết nối Internet. Liên kết ChatGPT/Claude/Gemini được mở bằng trình duyệt mặc định. Dữ liệu lưu tại `%APPDATA%\prompt-master-ai`; gỡ cài đặt không xóa dữ liệu này.

Tạo lại bản cài đặt (trên Linux hoặc macOS):

```bash
npm run desktop:win
```

## Tài liệu

- [Hướng dẫn cài đặt cho người mới](docs/HUONG_DAN_CAI_DAT.md)
- [Hướng dẫn sử dụng](docs/HUONG_DAN_SU_DUNG.md)
- [Triển khai miễn phí (GitHub Pages, Cloudflare Pages, Netlify)](docs/TRIEN_KHAI_MIEN_PHI.md)
- [Báo cáo kiểm thử](docs/BAO_CAO_KIEM_THU.md)
- [Giới hạn đã biết](docs/GIOI_HAN.md)

## Kiểm thử

```bash
npm test
```

```bash
npm run build && npm run e2e
```

`npm test` chạy 141 bài kiểm thử đơn vị (Vitest). `npm run e2e` chạy 17 kịch bản đầu-cuối trên bản build bằng Chromium (Playwright). Kịch bản E2E cần Playwright và Chromium đã được cài trên máy.

## Công nghệ

- React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons.
- Lưu trữ: IndexedDB (thư viện `idb`) và LocalStorage; PWA qua `vite-plugin-pwa`.
- Tài liệu, đọc và xuất trong trình duyệt:
  - Word: `docx`, `@xmldom/xmldom`, `jszip`.
  - PDF: `pdfjs-dist` (đọc), `jspdf` với font Be Vietnam Pro nhúng sẵn (xuất có dấu tiếng Việt).
  - Excel: `read-excel-file`, `write-excel-file`.
- Font Be Vietnam Pro được đóng gói kèm (giấy phép OFL), không tải từ CDN.

## Cấu trúc mã nguồn

```
src/
  engine/       Phân loại, dựng prompt, meta-prompt, chấm điểm, nền tảng ảnh/video
  consistency/  Hồ sơ nhân vật, khóa thuộc tính, prompt cảnh, kiểm tra liên tục
  docs/         Đọc DOCX/PDF/XLSX, nhận diện cấu trúc biểu mẫu, chèn vào mẫu Word gốc
  analysis/     So sánh tương đồng (n-gram, TF-IDF), tính toán số liệu, biểu đồ SVG
  skkn/         Mô hình, kiểm tra, câu lệnh, xuất hồ sơ của SKKN PRO
  nls/          Kho tri thức, trích xuất mã, bộ lọc 10 bước, rà soát NLS – AI – ATM
  store/        IndexedDB, sao lưu/khôi phục, cài đặt
  data/         113 mẫu prompt, dự án mẫu nhiều cảnh
  pages/, ui/   Giao diện
tests/          Kiểm thử đơn vị
scripts/e2e.mjs Kiểm thử đầu-cuối
```

## Quyền riêng tư

- Ứng dụng không thu thập mật khẩu, cookie hay token, và không lưu thông tin đăng nhập nền tảng AI.
- Ứng dụng không đưa nội dung câu lệnh vào URL.
- Dữ liệu chỉ rời thiết bị khi bạn tự sao chép, tự xuất tệp hoặc tự sao lưu.
- Xóa dữ liệu trình duyệt sẽ xóa dữ liệu ứng dụng. Hãy **xuất sao lưu định kỳ** (Cài đặt → Sao lưu và khôi phục).
