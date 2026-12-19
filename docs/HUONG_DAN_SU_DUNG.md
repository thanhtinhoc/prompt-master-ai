# Hướng dẫn sử dụng PROMPT MASTER AI

## Bố cục màn hình

- **Máy tính**: gồm ba vùng.
  - Trái: thanh chức năng, thu gọn được.
  - Giữa: nhập liệu.
  - Phải: xem trước câu lệnh theo thời gian thực, kiểm tra chất lượng, sao chép và mở nền tảng.
- **Điện thoại**: dùng hai thẻ "Nhập liệu" và "Kết quả", kèm thanh điều hướng ở cuối màn hình.
- **Đầu trang**: trạng thái mạng, nhãn "Xử lý cục bộ • Không cần API Key" và nút đổi giao diện sáng/tối.

## Quy trình chung

1. Chỉ cần nhập **chủ đề / ý tưởng**. Các mục còn lại không bắt buộc (xem phần "Gợi ý tốt nhất" bên dưới).
2. Xem câu lệnh ở khung phải:
   - **A. Prompt dùng ngay** do quy tắc cục bộ tạo.
   - **B. Prompt nhờ AI tối ưu** là meta-prompt để bạn gửi sang AI bên ngoài.
3. Xử lý cảnh báo **thiếu thông tin** và **mâu thuẫn** (nếu có).
4. Bấm tên nền tảng (ChatGPT, Claude, Gemini…). Ứng dụng sao chép câu lệnh và mở trang chính thức, kèm thông báo: *"Đã sao chép câu lệnh. Nhấn Ctrl + V để dán vào nền tảng AI vừa mở."*
   - Nếu trình duyệt chặn cửa sổ mới, ứng dụng hiện liên kết để bạn bấm.
   - Nếu không sao chép được, ứng dụng hiện hộp văn bản để bạn tự chọn và sao chép.
5. Dán kết quả AI về bằng nút **"Dán kết quả AI"** để lưu cùng câu lệnh trong Lịch sử.
6. Xuất tệp TXT / MD / JSON / DOCX / PDF khi cần.

## Gợi ý tốt nhất (tự chọn cho mục để trống)

Ở các trang Văn bản, Âm thanh, Lập trình, Giáo dục, Nghiên cứu, Word/Excel/PowerPoint, Poster, Tạo ảnh và Tạo video, bạn chỉ cần gõ chủ đề. Ứng dụng tự chọn giá trị phù hợp nhất cho các mục còn trống và đưa thẳng vào câu lệnh. Ví dụ, gõ *Bài "Phân số thập phân" – Toán lớp 5*, ứng dụng tự chọn: Tiểu học, Lớp 5, môn Toán, 1 tiết (35 phút), khung Công văn 2345.

- Khung màu xanh **"Đã tự chọn … mục tốt nhất"** liệt kê từng giá trị kèm lý do.
- Các mục chi tiết được thu gọn. Mở ra để xem: ô trống hiện chữ mờ *"Tự động: …"*. Gõ vào ô để thay giá trị khác; giá trị bạn tự điền luôn được giữ nguyên.
- **Điền gợi ý vào ô để sửa**: chép các gợi ý vào ô để bạn chỉnh từng mục.
- **Tự dùng gợi ý cho mục để trống**: tắt đi nếu không muốn dùng gợi ý.

Gợi ý được chọn theo quy tắc cài sẵn trong ứng dụng, chạy offline, không dùng AI. Ứng dụng **không** gợi ý thông tin thực tế như tên cơ quan, người ký, căn cứ pháp lý, bộ sách, yêu cầu cần đạt, số liệu hay mã nguồn. Bạn tự điền các mục này nếu cần; mục để trống được đưa vào danh sách cần bổ sung. Khi chỉnh sửa ảnh có sẵn, ứng dụng không tự thêm thiết lập máy ảnh hay phong cách, để tránh làm thay đổi ảnh gốc.

## Tạo Prompt thông minh

- Gõ ý tưởng bằng tiếng Việt. Ứng dụng tự nhận diện lĩnh vực theo bộ quy tắc từ khóa, hiển thị mức tin cậy, và bạn có thể đổi lĩnh vực.
- Chọn mức độ (cơ bản / nâng cao / chuyên gia), phong cách và định dạng đầu ra.
- Tùy chọn meta-prompt:
  - chỉ câu lệnh cuối;
  - kèm giải thích;
  - 3 phương án;
  - song ngữ Việt – Anh;
  - thực hiện luôn sau khi tối ưu.

## Hình ảnh và video

- **Tạo ảnh**: khoảng 32 trường mô tả và hơn 30 phong cách.
  - Mỗi nền tảng có cách viết riêng: câu tự nhiên hay cụm từ khóa; Negative Prompt dạng ô riêng hay dạng câu; tham số `--ar`, `--no`, `--seed` của Midjourney…
  - Chỉ dùng tham số đã được xác minh. Có quản lý ảnh tham chiếu, lưu trên thiết bị.
- **Video / ảnh thành video**: câu lệnh theo từng nền tảng (Veo, Kling, Runway, Hailuo…).
  - Cấu hình nền tảng sửa được bằng JSON ở **Cài đặt**, không cần sửa mã.

## Nhân vật và phân cảnh (ưu tiên tính nhất quán)

1. Vào **Dự án của tôi**, tạo dự án mới hoặc bấm **"Tạo dự án mẫu"** (Ngày hội STEM: 3 nhân vật, 10 cảnh).
2. **Quản lý nhân vật**:
   - Mỗi nhân vật có mã NV01, NV02… và mỗi thuộc tính (khuôn mặt, tóc, trang phục…) khóa được.
   - Có hồ sơ cho bối cảnh, đạo cụ, phương tiện, phong cách, bảng màu, ánh sáng, giọng nói.
   - Có câu lệnh tạo **Character Reference Sheet**.
3. **Quản lý phân cảnh**:
   - Thẻ cảnh kéo thả để sắp xếp. Mỗi câu lệnh cảnh chèn **đầy đủ** mô tả cố định, không bao giờ viết "giống cảnh trước".
   - Ứng dụng cảnh báo khi giữa các cảnh có thay đổi không liên tục. Thay đổi có chủ ý cần bấm xác nhận.
   - Sao chép từng cảnh hoặc toàn bộ, xem tổng thời lượng, xuất kịch bản.
   - Nhờ AI chia kịch bản thành cảnh bằng meta-prompt JSON, rồi dán JSON về. Ứng dụng kiểm tra và báo lỗi cụ thể theo từng trường.
4. Ứng dụng **không cam kết** nhân vật giống nhau 100%, vì điều đó phụ thuộc nền tảng AI.

## Nâng cấp và Phân tích Prompt

- **Nâng cấp**: giữ nguyên nội dung gốc và bổ sung các phần còn thiếu theo cấu trúc chuyên gia.
- **Phân tích & đánh giá**: chấm theo thang 100 điểm, trên các tiêu chí có/không có.
  - Câu lệnh dài không được cộng điểm.
  - Nút "Thêm từ mẫu" thêm đúng phần còn thiếu; có kèm meta-prompt nhờ AI phản biện.

## Thư viện, Lịch sử, Yêu thích

- 113 mẫu có sẵn, tìm kiếm không cần dấu.
- Bạn có thể thêm, sửa, nhân bản và xóa mẫu riêng (xóa có xác nhận).
- Nhập/xuất mẫu bằng JSON.

## SKKN PRO – Trợ lý sáng kiến kinh nghiệm

### Chế độ đơn giản (mặc định)

Trang SKKN mở ở chế độ **Đơn giản**, gồm 3 bước trên cùng một màn hình:

1. **Bạn cần làm gì?** Chọn một trong 4 việc: Gợi ý tên sáng kiến · Viết SKKN từ tên đã có · Sửa, nâng cấp bài đã viết · Nhờ AI chấm, phản biện.
2. **Điền vài thông tin chính.** Chỉ cần tên sáng kiến. Khi sửa hoặc nhờ chấm, bấm **Chọn tệp Word hoặc PDF** (hoặc kéo thả tệp) để đưa bài vào; ứng dụng đọc chữ ngay trên máy, không gửi tệp đi đâu. Tệp .doc (Word cũ) cần "Lưu thành" .docx trước. PDF dạng ảnh scan không đọc được chữ. Cấp học, môn và vị trí công tác được tự nhận từ tên, ví dụ "lớp 4 … phân số" → Tiểu học, Toán. Nếu muốn AI viết toàn bài, ghi thêm các giải pháp (mỗi dòng một giải pháp) và kết quả thật nếu có.
   - Chưa ghi giải pháp: AI chỉ lập đề cương, không viết như thể đã làm xong.
   - Chọn "Mới dự kiến, chưa làm": AI viết thành kế hoạch và ô kết quả được ẩn đi.
3. **Gửi cho AI.** Bấm ChatGPT / Gemini / Claude ở khung Câu lệnh, rồi nhấn Ctrl + V và Enter.

Cần biểu mẫu riêng của trường, quản lý minh chứng, nhập số liệu hoặc chấm theo phiếu chấm? Bấm **Đầy đủ** ở góc trên. Dữ liệu đã nhập được dùng chung giữa hai chế độ.

### Chế độ đầy đủ

Thanh tiến trình có 9 bước. Bạn chuyển bước tự do mà không mất dữ liệu, và mọi thay đổi được tự lưu.

1. **Chọn nhu cầu**: 12 thẻ, chọn được nhiều thẻ.
2. **Tên sáng kiến**
   - Nhập chính xác tên đã chốt. **Ứng dụng không bao giờ tự đổi tên**; mọi góp ý chỉ là nhận xét.
   - 8 khóa tên mặc định đều bật.
   - Chưa có tên: tạo câu lệnh gợi ý 5–15 tên, phân tích theo 10 tiêu chí và chọn 3 tên tốt nhất.
3. **Tài liệu**
   - Tải lên theo 4 nhóm: A biểu mẫu, B hướng dẫn, C tài liệu của tác giả, D tham khảo.
   - Thao tác: kéo thả, xem trước, đổi tên, sắp xếp, chuyển nhóm.
   - Tệp gốc được giữ nguyên trên thiết bị và không gửi đi đâu. Ứng dụng phát hiện tệp trùng nội dung bằng SHA-256.
4. **Cấu trúc biểu mẫu**
   - Nhận diện đề mục cục bộ, tách riêng phần hướng dẫn và giới hạn dung lượng.
   - Bạn chỉnh sửa, rồi bấm **"Xác nhận & khóa"**. Muốn mở khóa phải xác nhận.
   - Ứng dụng đối chiếu biểu mẫu với văn bản hướng dẫn.
   - Có nhận diện phiếu chấm (không tự đặt điểm tối đa).
5. **Thông tin**: 6 nhóm thông tin và danh sách giải pháp.
   - Trạng thái giải pháp: đã thực hiện / đang thực hiện / dự kiến.
   - Giải pháp **dự kiến** không được có kết quả.
6. **Số liệu & minh chứng**
   - Bảng số liệu tự tính tổng, %, chênh lệch tuyệt đối, chênh lệch điểm %, thay đổi tương đối. Không chia cho 0.
   - Ứng dụng phát hiện mâu thuẫn và vẽ biểu đồ SVG có nhãn, đơn vị, chú thích, nguồn.
   - Danh mục minh chứng MC01…: kiểm tra thiếu / thừa / trùng / sai mã / ngoài thời gian áp dụng, và lập bảng đối chiếu nhận định ↔ minh chứng.
7. **Tạo câu lệnh**
   - Gồm 20 yêu cầu văn phong, ngôi kể và phần kết quả 1–7.
   - Câu lệnh tổng hợp (mục 18) tự chia thành nhiều giai đoạn nếu quá dài.
   - Có 25 nút thao tác nhanh.
   - Quy trình **5 vòng**: dán kết quả sau mỗi vòng. Ứng dụng kiểm tra đổi tên, sai cấu trúc, số liệu lạ, minh chứng không có, khẳng định tuyệt đối, tuyên bố "Turnitin / 100% nguyên bản".
   - Có lịch sử phiên bản, so sánh trước/sau và khôi phục.
8. **Phản biện & chấm**
   - Câu lệnh hội đồng 8 vai trò và câu lệnh chấm theo phiếu chấm.
   - **Rà soát tương đồng cục bộ** so với tài liệu nhóm C/D và lặp ý nội bộ. Kết quả chia theo loại, và **tương đồng không đồng nghĩa với đạo văn**.
   - Câu lệnh rà soát web tự ẩn họ tên, đơn vị, số điện thoại, email.
9. **Xuất hồ sơ**
   - Bản thảo xuất được DOCX / PDF / TXT / MD.
   - **Điền vào mẫu Word gốc**: nội dung được chèn sau đúng đề mục, tô màu, và có báo cáo trung thực những phần không ghép được.
   - Minh chứng xuất Word/Excel; số liệu xuất Excel; biểu đồ SVG; báo cáo rà soát.
   - Có **gói ZIP trọn bộ**, kèm tài liệu gốc nguyên vẹn.

## Tích hợp Năng lực số – Giáo dục AI – An toàn mạng

**Quan trọng:** ứng dụng **không kèm sẵn** bộ mã chính thức nào. Bạn cần tải tài liệu chính thức (khung năng lực số, tài liệu tập huấn giáo dục AI…), trích xuất, rồi **tự đối chiếu xác nhận** từng mục.

1. **Kho tri thức**
   - Tài liệu:
     - Tải tài liệu và chọn 1 trong 15 nhóm.
     - Ghi cơ quan ban hành, số hiệu, ngày, cấp học, khối lớp, phiên bản.
     - Đánh dấu "dùng làm căn cứ", "hết hiệu lực" hoặc "được thay thế bởi".
   - Trích mã:
     - **"Trích mã NLS"** / **"Trích yêu cầu AI"** tạo các *ứng viên* ở trạng thái chưa xác minh.
     - Với PDF dạng ảnh quét, dùng câu lệnh "Nhờ AI trích bảng", hoặc nhập CSV/XLSX/JSON (mẫu cột ở `samples/`).
   - Kiểm soát:
     - Mã sai định dạng bị từ chối và báo lỗi theo dòng.
     - Cùng mã nhưng nội dung khác nhau giữa các nguồn sẽ bị cảnh báo xung đột.
   - Ánh xạ bậc: mặc định Tiểu học CB1 → lớp 1–3, CB2 → lớp 4–5.
2. **Tích hợp**
   - Nhập thông tin hồ sơ (16 loại), bật/tắt độc lập NLS / AI / ATM, ghi điều kiện thực tế (thiết bị, Internet).
   - Chọn cách A (chèn vào hồ sơ gốc) hoặc cách B (bảng riêng).
   - Bộ lọc 10 bước chỉ gợi ý mục **đã xác minh**, đúng khối lớp, phù hợp nội dung bài. Không có mục phù hợp thì ghi: *"Chưa xác định được nội dung tích hợp phù hợp"*.
   - Cách A: dán kết quả AI có các khối `### VỊ TRÍ:` để chèn có màu vào tệp Word gốc.
3. **Rà soát**
   - Rà soát cục bộ hồ sơ đã tích hợp, phân thành 8 loại: mã không tồn tại, sai khối/bậc, nhầm hệ thống mã, hoạt động của giáo viên, học sinh thụ động…
   - Câu lệnh **"Rà soát với vai trò chuyên viên Sở GDĐT"** gồm 17 nội dung kiểm tra.
4. **Kế hoạch**
   - Bảng 13 cột, nhập được CSV từ AI.
   - Thống kê theo dạng 5; xuất Word/Excel.
5. **22 nút thao tác nhanh**: 17 câu lệnh chuyên biệt, xuất Word, xuất Excel, mở ChatGPT / Claude / Gemini.

Với cấp học chưa có tài liệu, ứng dụng ghi: *"Chưa có đủ tài liệu chuẩn cho cấp học này. Vui lòng bổ sung tài liệu để đối chiếu."* Ứng dụng không suy ra mã THCS/THPT từ mã Tiểu học.

## Sao lưu dữ liệu

**Cài đặt → Sao lưu và khôi phục**:
- Xuất **toàn bộ** dữ liệu ra một tệp JSON, gồm dự án, lịch sử, mẫu riêng, tệp đã tải lên, kho tri thức, SKKN.
- Khôi phục từ tệp đó trên máy khác hoặc trình duyệt khác.

Dữ liệu chỉ nằm trong trình duyệt. Xóa dữ liệu duyệt web, dùng chế độ ẩn danh, hoặc trình duyệt tự dọn khi bộ nhớ đầy đều có thể làm **mất dữ liệu**. Hãy sao lưu định kỳ và bấm "Yêu cầu lưu trữ bền vững".
