import { BookOpen } from 'lucide-react';
import { Card, Notice, PageHeader } from '../ui/kit';

const SECTIONS: [string, string[]][] = [
  ['Bắt đầu nhanh', [
    'Vào “Tạo Prompt thông minh”, nhập ý tưởng bằng tiếng Việt. Khung bên phải hiển thị câu lệnh theo thời gian thực.',
    'Thẻ “A. Prompt dùng ngay” được tạo cục bộ bằng quy tắc và mẫu — không dùng AI, hoạt động cả khi mất mạng.',
    'Thẻ “B. Prompt nhờ AI tối ưu” là câu lệnh để bạn gửi sang ChatGPT, Claude hoặc Gemini nhờ AI viết lại tốt hơn.',
    'Nhấn “Sao chép & mở …”: câu lệnh được sao chép, trang chính thức của nền tảng được mở trong thẻ mới. Nhấn Ctrl + V để dán và tự gửi.',
    'Sau khi AI trả lời, nhấn “Dán kết quả AI” để lưu kết quả cùng câu lệnh trong Lịch sử.',
  ]],
  ['Hình ảnh, video và nhân vật nhất quán', [
    'Chọn đúng nền tảng (ChatGPT Images, Gemini, Midjourney, FLUX, Stable Diffusion, Veo, Kling, Runway…) để câu lệnh dùng đúng cú pháp và tham số đã công bố.',
    'Với video nhiều cảnh: tạo dự án → “Quản lý nhân vật” để lập hồ sơ (mã NV01, NV02…), khóa các thuộc tính cần giữ cố định.',
    'Trong “Quản lý phân cảnh”, mỗi câu lệnh cảnh tự chèn ĐẦY ĐỦ mô tả cố định của nhân vật, bối cảnh, đạo cụ — không dùng cách viết “giống cảnh trước”.',
    'Hệ thống kiểm tra liên tục giữa các cảnh (thời gian, ánh sáng, vị trí, vật đang cầm, trang phục…). Thay đổi có chủ đích cần được xác nhận.',
    'Có thể nhờ AI chia cảnh: tạo câu lệnh JSON, gửi sang AI, dán JSON trả về — ứng dụng kiểm tra và báo lỗi cụ thể trước khi nhập.',
    'Lưu ý: seed, ảnh tham chiếu và mô tả cố định giúp tăng độ nhất quán, nhưng không công cụ nào bảo đảm giống tuyệt đối.',
  ]],
  ['SKKN PRO', [
    'Chọn nhu cầu (có thể chọn nhiều): ứng dụng chỉ hiển thị các trường và bước phù hợp.',
    'Đã có tên sáng kiến: tên được KHÓA, mọi câu lệnh yêu cầu AI giữ nguyên văn; ứng dụng không bao giờ tự đổi tên.',
    'Tải biểu mẫu (nhóm A): ứng dụng trích cấu trúc mục, hướng dẫn, giới hạn trang; bạn kiểm tra, sửa rồi “Xác nhận & khóa”.',
    'Nhập số liệu thật: ứng dụng tự tính tỷ lệ, chênh lệch, phát hiện số liệu mâu thuẫn; không có số liệu thì chỉ tạo bảng trống và phiếu khảo sát.',
    'Kiểm tra trùng lặp cục bộ chỉ so với tài liệu bạn tải lên; tương đồng không đồng nghĩa đạo văn. Ứng dụng không kết luận “không đạo văn”.',
    'Quy trình 5 vòng: tạo câu lệnh từng vòng, dán kết quả về, ứng dụng kiểm tra đổi tên, sai cấu trúc, số liệu lạ, minh chứng không có thật.',
    'Xuất Word: có thể chèn nội dung vào đúng tệp biểu mẫu gốc (giữ lề, font, header, bảng); ứng dụng báo rõ mục nào không chèn được.',
  ]],
  ['Tích hợp NLS – AI – An toàn mạng', [
    'Ứng dụng KHÔNG có sẵn bộ mã năng lực số hay yêu cầu giáo dục AI chính thức. Bạn tải tài liệu gốc (PDF/DOCX/XLSX) vào Kho tri thức.',
    'Ứng dụng trích các mã dạng 1.1.CB1a, 2.D1.1… thành “ứng viên chưa xác minh”. Bạn đối chiếu với tài liệu gốc và xác nhận từng mục.',
    'Chỉ mục đã xác nhận mới được dùng để lọc. Lớp 1–3 dùng CB1, lớp 4–5 dùng CB2 (có thể sửa ánh xạ).',
    'Bộ lọc xét nội dung bài, khối lớp, điều kiện thiết bị; nếu không phù hợp sẽ báo “Chưa xác định được nội dung tích hợp phù hợp”.',
    'Chức năng rà soát phát hiện mã không tồn tại, sai khối, nhầm hệ thống mã, hoạt động của giáo viên thay cho học sinh, thiếu sản phẩm/đánh giá.',
  ]],
  ['Lưu trữ và sao lưu', [
    'Dữ liệu lưu trong trình duyệt của thiết bị này (IndexedDB, LocalStorage). Xóa dữ liệu trình duyệt hoặc dùng chế độ ẩn danh sẽ mất dữ liệu.',
    'Vào Cài đặt → “Xuất sao lưu toàn bộ” định kỳ. Khôi phục bằng tệp JSON ở máy khác hoặc trình duyệt khác.',
    'Bản nháp được tự động lưu khi bạn nhập liệu.',
  ]],
  ['Cài đặt như ứng dụng (dùng ngoại tuyến)', [
    'Trên Chrome/Edge máy tính: nhấn biểu tượng “Cài đặt” trên thanh địa chỉ.',
    'Trên Android: menu ⋮ → “Thêm vào màn hình chính”. Trên iPhone (Safari): Chia sẻ → “Thêm vào MH chính”.',
    'Sau lần mở đầu tiên có mạng, các chức năng tạo câu lệnh hoạt động cả khi không có Internet.',
  ]],
  ['Giới hạn cần biết', [
    'Phân loại, chấm điểm, kiểm tra trùng lặp dựa trên quy tắc cục bộ — không thay thế đánh giá của con người hay công cụ kiểm tra đạo văn chuyên dụng.',
    'Ứng dụng không đọc chữ trong ảnh/PDF scan (chưa có OCR cục bộ) và không đọc tệp .doc cũ (hãy lưu thành .docx).',
    'Ứng dụng không gửi gì tới nền tảng AI và không đọc được kết quả AI trừ khi bạn tự dán lại.',
  ]],
];

export default function GuidePage() {
  return (
    <>
      <PageHeader icon={<BookOpen size={20} />} title="Hướng dẫn sử dụng" description="Mọi thứ bạn cần để dùng PROMPT MASTER AI hiệu quả." />
      <Notice tone="info" className="mb-4" title="Nguyên tắc">Không API Key • Không đăng nhập • Không máy chủ AI trả phí • Dữ liệu ở trên thiết bị • Không gửi tự động • Không hiển thị kết quả AI giả lập.</Notice>
      <div className="grid gap-4 xl:grid-cols-2">
        {SECTIONS.map(([t, items]) => (
          <Card key={t} title={t}>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted marker:text-primary">{items.map((x) => <li key={x}>{x}</li>)}</ol>
          </Card>
        ))}
      </div>
    </>
  );
}
