# Giới hạn đã biết (phiên bản 1.0)

## Tạo câu lệnh

- Phân loại lĩnh vực, phát hiện thiếu thông tin và chấm điểm dùng **quy tắc từ khóa cục bộ**, không phải AI. Ý tưởng mơ hồ hoặc pha trộn nhiều lĩnh vực có thể bị phân loại sai; bạn đổi được lĩnh vực bằng tay.
- Điểm chất lượng 100 chỉ đánh giá **cấu trúc** câu lệnh (có vai trò, mục tiêu, bối cảnh, định dạng, ràng buộc…), không đánh giá kết quả AI sẽ trả về.
- Tham số nền tảng ảnh/video (Midjourney, Veo, Kling, Runway…) đúng với tài liệu công khai tại thời điểm phát hành. Nền tảng có thể thay đổi; hãy cập nhật cấu hình JSON trong **Cài đặt**.
- Không có cách nào bảo đảm nhân vật giống nhau 100% giữa các cảnh. Kết quả phụ thuộc nền tảng AI.

## Đọc tài liệu

- **PDF dạng ảnh quét** (không có lớp chữ) không trích được văn bản, vì ứng dụng không có OCR. Hãy dùng câu lệnh "Nhờ AI trích bảng" hoặc nhập CSV.
- **Tệp .doc** (Word 97–2003) không đọc được; hãy lưu lại thành .docx.
- Ảnh PNG/JPG/WEBP được lưu làm tài liệu/minh chứng, không nhận dạng chữ.
- Nhận diện cấu trúc biểu mẫu dựa trên đánh số, chữ đậm và kiểu Heading. Biểu mẫu trình bày bất thường (đề mục nằm trong hộp văn bản, bảng lồng nhau) có thể nhận diện thiếu. Người dùng phải kiểm tra và sửa trước khi khóa.
- PDF rất lớn (hàng trăm trang) đọc mất vài chục giây và tốn bộ nhớ trên điện thoại cấu hình thấp.

## Điền vào mẫu Word gốc

- Nội dung được chèn thành đoạn văn **ngay sau** đề mục khớp tên. Ứng dụng **không** tự điền vào:
  - ô bảng;
  - hộp văn bản (text box);
  - trường biểu mẫu (content control);
  - header/footer.
- Bảng và biểu đồ trong bản thảo được chèn dưới dạng văn bản. Hãy tạo bảng thật trong Word nếu cần.
- Phần hướng dẫn có sẵn trong mẫu vẫn còn nguyên; người dùng tự xóa nếu đơn vị yêu cầu.
- Đề mục trong bản thảo phải trùng tên với đề mục của mẫu (hoặc dùng khối `### VỊ TRÍ: <tên mục>`). Đề mục không khớp được liệt kê rõ là "chưa chèn".

## Rà soát trùng lặp

- Chỉ so sánh với **tài liệu bạn tải lên** (nhóm C/D) và lặp ý trong cùng văn bản. Ứng dụng **không** kiểm tra Internet và **không** thay thế phần mềm kiểm tra đạo văn chuyên dụng.
- Phương pháp n-gram + TF-IDF phát hiện tốt sao chép nguyên văn và diễn đạt gần giống. Diễn đạt lại sâu, hoặc dịch từ ngôn ngữ khác, có thể không phát hiện được.
- Tương đồng không đồng nghĩa với đạo văn: thuật ngữ chuyên môn, tên văn bản pháp luật, đề mục biểu mẫu thường trùng hợp lệ.

## NLS – AI – ATM

- Ứng dụng **không kèm** bộ mã năng lực số, yêu cầu giáo dục AI hay nội dung an toàn mạng chính thức. Hai tài liệu PDF nêu trong yêu cầu ("Tiểu học_ Lớp Tin học(2).pdf", "Tiểu học_Tài liệu tập huấn giáo dục AI_1910.pdf") **chưa được cung cấp** khi xây dựng, nên chưa được kiểm thử trên tài liệu thật.
- Bộ trích xuất nhận các dòng có dạng mã `1.1.CB1a` (NLS) và `2.D1.1` / `2.D1.MR1` (AI). Tài liệu dùng cách trình bày khác (mã nằm trong bảng bị tách dòng, mã viết khác mẫu) có thể trích thiếu. Khi đó, dùng nhập CSV hoặc câu lệnh nhờ AI trích bảng, rồi đối chiếu thủ công.
- Bộ lọc 10 bước so khớp từ ngữ giữa nội dung bài và yêu cầu. Kết quả chỉ là **gợi ý**; giáo viên quyết định.
- Ánh xạ bậc mặc định chỉ có cho Tiểu học (CB1 → lớp 1–3, CB2 → lớp 4–5). Cấp học khác cần bổ sung theo văn bản chính thức.

## Lưu trữ

- Dữ liệu nằm trong IndexedDB của **một trình duyệt trên một thiết bị**. Không có đồng bộ giữa các máy; muốn chuyển dữ liệu, dùng tệp sao lưu JSON.
- Dung lượng phụ thuộc trình duyệt (thường vài trăm MB đến vài GB). Tài liệu lớn và ảnh làm tăng kích thước tệp sao lưu.
- Safari (iOS) có thể xóa dữ liệu của website không được mở trong 7 ngày nếu chưa "Thêm vào màn hình chính".

## Khác

- Mở nền tảng AI trong tab mới có thể bị trình duyệt chặn cửa sổ bật lên; ứng dụng hiện liên kết để bấm thủ công.
- Trên một số trình duyệt, sao chép vào bộ nhớ tạm cần HTTPS; khi không được phép, ứng dụng hiện hộp để sao chép thủ công.
- Giao diện chỉ có tiếng Việt.
