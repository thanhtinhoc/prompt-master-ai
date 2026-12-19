# Báo cáo kiểm thử – PROMPT MASTER AI 1.0

Ngày chạy: 18/12/2026. Môi trường: Linux, Node.js 22, Chromium (Playwright). Mọi số liệu dưới đây là kết quả **thực tế** của các lệnh đã chạy, không ước lượng.

## 1. Kiểm tra kiểu và build production

| Lệnh | Kết quả |
|---|---|
| `tsc -b` (TypeScript strict) | Không lỗi |
| `npm run build` | Thành công. PWA precache 109 tệp (≈4,4 MB), gồm font Be Vietnam Pro và pdf.js worker để chạy offline |

## 2. Kiểm thử đơn vị – `npm test` (Vitest)

**Kết quả: 164/164 đạt** (8 tệp kiểm thử).

| Tệp | Số bài | Nội dung chính |
|---|---|---|
| `engine.test.ts` | 42 | Tiếng Việt không dấu; phân loại lĩnh vực; dựng Prompt dùng ngay; phát hiện mâu thuẫn; meta-prompt (5 tùy chọn); chấm điểm 100 (không cộng điểm theo độ dài); nâng cấp; prompt ảnh theo nền tảng (tham số Midjourney, Negative dạng câu/ô riêng); prompt video; cấu hình nền tảng JSON |
| `consistency.test.ts` | 29 | Mã NV01…; dự án mẫu 3 nhân vật / 10 cảnh; mỗi câu lệnh cảnh chứa đầy đủ mô tả cố định, không có "giống cảnh trước"; khóa thuộc tính; cảnh báo không liên tục và xác nhận thay đổi có chủ ý; nhập storyboard JSON có báo lỗi cụ thể |
| `data.test.ts` | 14 | IndexedDB (dự án, phiên bản, lịch sử, tệp); sao lưu/khôi phục toàn bộ; thư viện ≥100 mẫu, không trùng mã, tìm kiếm không dấu |
| `docs.test.ts` | 17 | Đọc DOCX; nhận diện cấu trúc (mục, hướng dẫn, giới hạn, bảng, chữ ký); chèn vào mẫu Word gốc (các phần khác của tệp giữ nguyên từng byte, giữ lề và màu, báo đề mục không khớp); kiểm tra tuân thủ cấu trúc; so sánh tương đồng (sao chép, diễn đạt lại, loại trừ đề mục biểu mẫu, lặp ý nội bộ); số liệu (không chia cho 0, %, mâu thuẫn, nhận xét sai số liệu, biểu đồ SVG) |
| `skkn.test.ts` | 20 | Mặc định bật 8 khóa tên và 20 yêu cầu văn phong; **không bao giờ tự đổi tên**; câu lệnh chứa biểu mẫu đã khóa; không bịa số liệu / minh chứng / kết quả kiểm tra đạo văn; phát hiện "Turnitin", "100% nguyên bản", minh chứng không có, giải pháp dự kiến mô tả như đã làm; quản lý minh chứng MC; phiếu chấm không mặc định điểm tối đa; ẩn thông tin cá nhân trong câu lệnh rà soát web; chia giai đoạn khi quá dài |
| `suggest.test.ts` | 15 | Gợi ý tốt nhất: nhận diện lớp/cấp học/môn (có dấu và không dấu); so khớp nguyên từ và giữ dấu ("Mù Cang Chải" không bị hiểu là "chai"); không gợi ý thông tin thực tế (cơ quan, căn cứ, bộ sách, yêu cầu cần đạt); mọi giá trị gợi ý cho ảnh/video đều nằm trong danh sách lựa chọn; không ghi đè lựa chọn của người dùng; video TikTok 9:16; ảnh → video giữ phong cách gốc |
| `skkn-simple.test.ts` | 8 | SKKN chế độ đơn giản: tự nhận cấp học/môn/vị trí từ tên nhưng không ghi đè dữ liệu người dùng; chưa có giải pháp thì chỉ lập đề cương; mỗi dòng một giải pháp, giữ chi tiết đã nhập ở chế độ đầy đủ; chuyển sang "dự kiến" thì xóa kết quả, không còn mâu thuẫn; báo mục bắt buộc còn thiếu; bài dán vào được đưa vào câu lệnh nâng cấp/phản biện, tên giữ nguyên |
| `nls.test.ts` | 19 | Trích ứng viên mã (luôn ở trạng thái chưa xác minh); nhập CSV, từ chối mã sai định dạng; phát hiện xung đột nguồn; trùng tệp SHA-256; lớp 3 → chỉ CB1, lớp 4 → chỉ CB2; lọc AI theo lớp; thông báo "Chưa xác định được nội dung tích hợp phù hợp"; điều kiện không thiết bị; thông báo thiếu tài liệu cho cấp học; loại mục chưa xác minh; phân loại rà soát; quét mã nguồn không có địa chỉ API AI hay API Key |

Dữ liệu dùng trong kiểm thử NLS là **dữ liệu giả lập, ghi rõ chỉ dùng để kiểm thử**. Đó không phải mã chính thức, và ứng dụng không chứa dữ liệu này.

## 3. Kiểm thử đầu-cuối – `npm run e2e` (Playwright + Chromium, trên bản build production)

**Kết quả: 20/20 đạt.** (Thêm kịch bản tải tệp Word và PDF tiếng Việt vào SKKN đơn giản → chữ được đọc trên máy và đi vào câu lệnh, tệp sau thay tệp trước khi người dùng xác nhận. Kịch bản SKKN đơn giản: không hiện 9 bước; chỉ nhập tên + giải pháp là có câu lệnh; chọn "dự kiến" thì câu lệnh ghi DỰ KIẾN và ẩn ô kết quả; chuyển sang chế độ đầy đủ được.) (Kịch bản mới: chỉ nhập chủ đề ở trang Giáo dục → 6 mục tự chọn đi vào câu lệnh, tắt gợi ý thì câu lệnh không còn dùng gợi ý; ảnh phong cảnh tự chọn 24mm, 16:9.) Kết quả chi tiết được ghi vào `e2e-report.json` mỗi lần chạy.

| # | Kịch bản | Kết quả |
|---|---|---|
| 1 | Cả 26 trang tải được, không lỗi console/JS (1920×1080) | Đạt |
| 2 | Không có yêu cầu mạng nào ra ngoài website (không API AI, không CDN) | Đạt |
| 3 | Tạo Prompt thông minh: nhập ý tưởng → có Prompt A và meta-prompt B | Đạt |
| 4 | Sao chép & mở ChatGPT: đúng thông báo "Đã sao chép câu lệnh. Nhấn Ctrl + V…", bộ nhớ tạm chứa câu lệnh, URL mở là trang chính thức, không chứa nội dung | Đạt |
| 5 | Bản nháp tự lưu và còn sau khi tải lại trang | Đạt |
| 6 | Dự án mẫu nhiều cảnh: mã NV01 lặp lại ở các cảnh, không có "giống cảnh trước" | Đạt |
| 7 | Xuất sao lưu toàn bộ (JSON) có dữ liệu dự án | Đạt |
| 8 | SKKN: chọn nhu cầu → nhập tên → tải biểu mẫu DOCX → nhận diện → khóa; câu lệnh chứa nguyên văn tên và cấu trúc đã khóa | Đạt |
| 9 | SKKN: kết quả AI đổi tên / bịa mã minh chứng / tự nhận Turnitin đều bị phát hiện; tên sáng kiến vẫn nguyên | Đạt |
| 10 | SKKN: điền vào mẫu Word gốc, nội dung chèn sau đúng đề mục, đoạn gốc (khối chữ ký) vẫn còn | Đạt |
| 11 | SKKN: ZIP hồ sơ có bản thảo và minh chứng; tài liệu gốc trong ZIP **trùng khớp từng byte** với tệp đã tải lên | Đạt |
| 12 | SKKN: dữ liệu còn sau khi tải lại | Đạt |
| 13 | NLS: chưa có tài liệu thì hiện thông báo thiếu tài liệu; tải tài liệu → trích 2 ứng viên → xác nhận → lớp 3 chỉ ra mã CB1, không ra CB2 | Đạt |
| 14 | NLS: kho tri thức còn sau khi tải lại | Đạt |
| 15 | Không lỗi console và không yêu cầu ra ngoài trong toàn bộ luồng desktop | Đạt |
| 16 | Di động (iPhone 13): không tràn ngang, chuyển thẻ Nhập liệu/Kết quả, các trang SKKN, NLS, phân cảnh mở được | Đạt |
| 17 | Offline: sau khi service worker cài xong, ngắt mạng và tải lại thì ứng dụng vẫn hiển thị | Đạt |

## 4. Những gì CHƯA được kiểm thử

- Hai tài liệu PDF chính thức nêu trong yêu cầu (Tin học Tiểu học 216 trang; Tài liệu tập huấn giáo dục AI 310 trang) **không được cung cấp**, nên chưa kiểm thử trích xuất trên tài liệu thật.
- Chưa kiểm thử trên Safari, Firefox và thiết bị thật; E2E chỉ chạy Chromium, mô phỏng iPhone 13.
- Chưa kiểm thử với biểu mẫu SKKN thật của các Sở/Phòng GDĐT. Kiểm thử chỉ dùng biểu mẫu DOCX được tạo trong kịch bản.
- Chưa kiểm thử hiệu năng với PDF hàng trăm trang trên điện thoại cấu hình thấp.
- Tệp DOCX/PDF xuất ra đã được kiểm tra nội dung bằng chương trình (đọc lại XML); chưa mở kiểm tra trực quan bằng Microsoft Word.

Xem thêm: [GIOI_HAN.md](GIOI_HAN.md).
