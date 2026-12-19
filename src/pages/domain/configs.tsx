import { AudioLines, Code2, FileSpreadsheet, FileText, GraduationCap, Landmark, LayoutTemplate, Microscope } from 'lucide-react';
import type { DomainConfig } from './DomainPage';

const AUDIENCES = ['Học sinh tiểu học', 'Học sinh THCS', 'Học sinh THPT', 'Sinh viên', 'Phụ huynh', 'Giáo viên', 'Cán bộ quản lý', 'Lãnh đạo', 'Khách hàng', 'Người dân', 'Đồng nghiệp'];

export const TEXT: DomainConfig = {
  id: 'text', domain: 'writing', title: 'Prompt văn bản', icon: <FileText size={20} />,
  description: 'Bài viết, email, thư, bài phát biểu, tóm tắt, biên tập văn bản.',
  tasks: ['Viết bài mới', 'Viết email', 'Viết thư', 'Viết bài phát biểu', 'Tóm tắt văn bản', 'Biên tập, sửa lỗi văn bản', 'Viết lại theo văn phong khác', 'Viết bài đăng mạng xã hội', 'Viết truyện, thơ', 'Viết lời dẫn chương trình'],
  roles: ['biên tập viên', 'nhà báo', 'chuyên gia truyền thông', 'thư ký hành chính', 'nhà văn', 'người dẫn chương trình'],
  mainLabel: 'Nội dung, chủ đề cần viết', mainPlaceholder: 'Ví dụ: Bài phát biểu chào mừng ngày Nhà giáo Việt Nam 20/11 của đại diện phụ huynh',
  fields: [
    { key: 'audience', label: 'Đối tượng đọc', type: 'combo', options: AUDIENCES },
    { key: 'purpose', label: 'Mục đích', type: 'combo', options: ['Thông tin', 'Thuyết phục', 'Truyền cảm hứng', 'Cảm ơn', 'Mời', 'Xin lỗi', 'Thông báo'] },
    { key: 'tone', label: 'Giọng văn', type: 'combo', options: ['Trang trọng', 'Thân thiện', 'Chân thành', 'Hài hước nhẹ nhàng', 'Trung lập', 'Truyền cảm'] },
    { key: 'length', label: 'Độ dài', placeholder: 'Khoảng 500 từ / 1 trang A4' },
    { key: 'keyPoints', label: 'Ý chính bắt buộc', type: 'textarea', placeholder: 'Mỗi dòng một ý' },
    { key: 'source', label: 'Văn bản gốc (khi tóm tắt / biên tập)', type: 'textarea' },
  ],
  toggles: [
    { id: 'noFabricate', label: 'Không bịa số liệu, trích dẫn', instruction: 'Không tự tạo số liệu, trích dẫn, sự kiện; nếu cần, để chỗ trống [CẦN BỔ SUNG].', on: true },
    { id: 'title', label: 'Đề xuất 3 tiêu đề', instruction: 'Đề xuất 3 phương án tiêu đề ở đầu.' },
    { id: 'outline', label: 'Lập dàn ý trước khi viết', instruction: 'Trình bày dàn ý trước, sau đó mới viết toàn văn.' },
  ],
};

export const AUDIO: DomainConfig = {
  id: 'audio', domain: 'audio', title: 'Prompt âm thanh và giọng đọc', icon: <AudioLines size={20} />,
  description: 'Nhạc nền, bài hát, giọng đọc (TTS), lồng tiếng, hiệu ứng âm thanh, podcast.',
  tasks: ['Tạo nhạc nền', 'Sáng tác bài hát (lời + phong cách)', 'Kịch bản giọng đọc / thuyết minh', 'Lồng tiếng nhân vật', 'Hiệu ứng âm thanh', 'Kịch bản podcast'],
  roles: ['nhạc sĩ', 'đạo diễn âm thanh', 'biên kịch podcast', 'chuyên gia lồng tiếng'],
  mainLabel: 'Mô tả nội dung âm thanh', mainPlaceholder: 'Ví dụ: Nhạc nền vui tươi cho video giới thiệu ngày hội STEM của trường tiểu học',
  fields: [
    { key: 'genre', label: 'Thể loại / phong cách', type: 'combo', options: ['Pop', 'Acoustic', 'Lo-fi', 'Cinematic', 'Dân gian Việt Nam', 'Thiếu nhi', 'Electronic', 'Piano nhẹ'] },
    { key: 'mood', label: 'Cảm xúc', type: 'combo', options: ['Vui tươi', 'Trầm lắng', 'Hào hùng', 'Ấm áp', 'Hồi hộp', 'Truyền cảm hứng'] },
    { key: 'duration', label: 'Thời lượng', placeholder: '30 giây, 2 phút…' },
    { key: 'tempo', label: 'Nhịp độ (BPM)', placeholder: '90–110' },
    { key: 'instruments', label: 'Nhạc cụ', placeholder: 'Piano, guitar, đàn tranh…' },
    { key: 'voice', label: 'Giọng đọc', type: 'combo', options: ['Nữ miền Bắc, trẻ, ấm', 'Nam miền Bắc, trầm', 'Nữ miền Nam, nhẹ nhàng', 'Nam miền Nam, rõ ràng', 'Giọng trẻ em'] },
    { key: 'script', label: 'Lời / kịch bản cần đọc', type: 'textarea' },
    { key: 'platform', label: 'Công cụ dự kiến', type: 'combo', options: ['Suno', 'Udio', 'ElevenLabs', 'Công cụ TTS khác'] },
  ],
  toggles: [
    { id: 'noCopy', label: 'Không bắt chước bài hát/ca sĩ có thật', instruction: 'Không sao chép giai điệu, lời hay mô phỏng giọng của nghệ sĩ có thật.', on: true },
    { id: 'pron', label: 'Chú ý phát âm tiếng Việt', instruction: 'Ghi chú cách phát âm các từ khó, tên riêng; ngắt nghỉ bằng dấu câu.' },
  ],
};

export const CODE: DomainConfig = {
  id: 'code', domain: 'code', title: 'Prompt lập trình', icon: <Code2 size={20} />,
  description: 'Viết mới, sửa lỗi, giải thích, tối ưu, kiểm thử và tài liệu hóa mã nguồn.',
  tasks: ['Viết chức năng mới', 'Sửa lỗi (debug)', 'Giải thích mã', 'Tối ưu hiệu năng', 'Viết kiểm thử', 'Tái cấu trúc mã', 'Viết tài liệu', 'Thiết kế cơ sở dữ liệu', 'Review mã'],
  roles: ['kỹ sư phần mềm cao cấp', 'chuyên gia Python', 'chuyên gia JavaScript/TypeScript', 'kỹ sư kiểm thử', 'kiến trúc sư phần mềm'],
  mainLabel: 'Yêu cầu lập trình', mainPlaceholder: 'Ví dụ: Hàm đọc file Excel điểm học sinh, tính điểm trung bình theo lớp và xuất CSV',
  fields: [
    { key: 'language', label: 'Ngôn ngữ', type: 'combo', options: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C#', 'C++', 'PHP', 'Go', 'SQL', 'Google Apps Script', 'VBA'] },
    { key: 'framework', label: 'Framework / thư viện', placeholder: 'pandas, React, Laravel…' },
    { key: 'env', label: 'Môi trường', placeholder: 'Windows 11, Python 3.12…' },
    { key: 'io', label: 'Đầu vào / đầu ra', placeholder: 'Đọc file .xlsx, xuất .csv' },
    { key: 'code', label: 'Mã hiện có (nếu có)', type: 'textarea' },
    { key: 'error', label: 'Thông báo lỗi (nếu sửa lỗi)', type: 'textarea' },
  ],
  toggles: [
    { id: 'tests', label: 'Kèm kiểm thử', instruction: 'Viết kèm kiểm thử tự động cho các trường hợp chính và biên.', on: true },
    { id: 'comments', label: 'Chú thích tiếng Việt', instruction: 'Chú thích mã bằng tiếng Việt ở các đoạn quan trọng.' },
    { id: 'security', label: 'Kiểm tra bảo mật', instruction: 'Rà soát lỗ hổng bảo mật phổ biến (injection, lộ khóa bí mật) và xử lý.' },
    { id: 'noSecrets', label: 'Không đưa khóa bí mật vào mã', instruction: 'Không bao giờ chèn mật khẩu, API key vào mã; dùng biến môi trường.', on: true },
  ],
};

export const EDUCATION: DomainConfig = {
  id: 'education', domain: 'education', title: 'Prompt giáo dục', icon: <GraduationCap size={20} />,
  description: 'Kế hoạch bài dạy, đề kiểm tra, ma trận, phiếu học tập, nhận xét học sinh, hoạt động trải nghiệm.',
  tasks: ['Soạn kế hoạch bài dạy', 'Thiết kế hoạt động dạy học', 'Ra đề kiểm tra', 'Lập ma trận, bản đặc tả', 'Thiết kế phiếu học tập', 'Thiết kế rubric đánh giá', 'Viết nhận xét học sinh', 'Thiết kế trò chơi học tập', 'Kế hoạch hoạt động trải nghiệm', 'Câu hỏi ôn tập', 'Giải thích kiến thức cho học sinh', 'Kế hoạch bồi dưỡng học sinh giỏi', 'Kế hoạch phụ đạo học sinh'],
  roles: ['giáo viên cốt cán', 'tổ trưởng chuyên môn', 'chuyên viên phòng GDĐT', 'chuyên gia phương pháp dạy học', 'giáo viên chủ nhiệm', 'chuyên gia khảo thí'],
  mainLabel: 'Bài học / nội dung', mainPlaceholder: 'Ví dụ: Bài "Phân số thập phân" – Toán lớp 5',
  fields: [
    { key: 'level', label: 'Cấp học', type: 'select', options: ['Mầm non', 'Tiểu học', 'THCS', 'THPT', 'GDTX', 'Đại học'] },
    { key: 'grade', label: 'Lớp', placeholder: 'Lớp 5' },
    { key: 'subject', label: 'Môn học', placeholder: 'Toán' },
    { key: 'book', label: 'Bộ sách', type: 'combo', options: ['Kết nối tri thức với cuộc sống', 'Chân trời sáng tạo', 'Cánh Diều', 'Cùng học để phát triển năng lực', 'Bình đẳng và dân chủ'] },
    { key: 'duration', label: 'Thời lượng', placeholder: '1 tiết (35 phút)' },
    { key: 'form', label: 'Mẫu/khung theo văn bản', type: 'combo', options: ['Phụ lục IV – Công văn 5512', 'Công văn 2345 (Tiểu học)', 'Theo mẫu của trường'] },
    { key: 'objectives', label: 'Yêu cầu cần đạt', type: 'textarea' },
    { key: 'students', label: 'Đặc điểm học sinh', type: 'textarea', placeholder: 'Sĩ số, trình độ, học sinh cần hỗ trợ…' },
    { key: 'equipment', label: 'Thiết bị dạy học', placeholder: 'Máy chiếu, phiếu học tập…' },
  ],
  toggles: [
    { id: 'diff', label: 'Phân hóa theo trình độ', instruction: 'Thiết kế nhiệm vụ phân hóa cho 3 nhóm trình độ.', on: true },
    { id: 'assess', label: 'Có tiêu chí đánh giá', instruction: 'Kèm tiêu chí/công cụ đánh giá cho từng hoạt động.', on: true },
    { id: 'products', label: 'Nêu rõ sản phẩm học sinh', instruction: 'Mỗi hoạt động nêu rõ mục tiêu, nội dung, sản phẩm, tổ chức thực hiện.', on: true },
    { id: 'digital', label: 'Gợi ý ứng dụng công nghệ phù hợp', instruction: 'Gợi ý công cụ số phù hợp điều kiện lớp học (không bắt buộc), có phương án dự phòng khi không có thiết bị.' },
    { id: 'privacy', label: 'Không dùng thông tin cá nhân học sinh', instruction: 'Không yêu cầu, không đưa họ tên, thông tin cá nhân học sinh.', on: true },
    { id: 'age', label: 'Ngôn ngữ phù hợp lứa tuổi', instruction: 'Dùng ngôn ngữ, ví dụ phù hợp lứa tuổi học sinh.' },
  ],
};

export const ADMIN: DomainConfig = {
  id: 'admin', domain: 'admin', title: 'Prompt hành chính', icon: <Landmark size={20} />,
  description: 'Công văn, tờ trình, báo cáo, kế hoạch, biên bản, quyết định, thông báo, giấy mời — đúng thể thức.',
  tasks: ['Soạn công văn', 'Soạn tờ trình', 'Soạn báo cáo', 'Soạn kế hoạch', 'Soạn biên bản', 'Soạn quyết định', 'Soạn thông báo', 'Soạn giấy mời', 'Soạn quy chế', 'Soạn đề án', 'Tóm tắt văn bản chỉ đạo', 'Rà soát thể thức văn bản'],
  roles: ['chuyên viên văn phòng', 'thư ký hội đồng', 'chuyên viên pháp chế', 'cán bộ quản lý trường học', 'văn thư'],
  mainLabel: 'Nội dung chính của văn bản', mainPlaceholder: 'Ví dụ: Kế hoạch tổ chức Hội khỏe Phù Đổng cấp trường năm học 2026–2027',
  fields: [
    { key: 'issuer', label: 'Cơ quan ban hành', placeholder: 'Trường Tiểu học …' },
    { key: 'recipient', label: 'Nơi nhận', placeholder: 'Phòng GDĐT; các tổ chuyên môn…' },
    { key: 'basis', label: 'Căn cứ (văn bản cấp trên)', type: 'textarea', hint: 'Chỉ ghi văn bản có thật; AI sẽ không được tự thêm căn cứ' },
    { key: 'time', label: 'Thời gian, địa điểm', placeholder: '' },
    { key: 'signer', label: 'Người ký / chức vụ', placeholder: 'Hiệu trưởng' },
    { key: 'details', label: 'Thông tin cụ thể', type: 'textarea' },
  ],
  toggles: [
    { id: 'nd30', label: 'Thể thức theo Nghị định 30/2020/NĐ-CP', instruction: 'Trình bày theo thể thức văn bản hành chính của Nghị định 30/2020/NĐ-CP (quốc hiệu, tiêu ngữ, số ký hiệu, trích yếu, nơi nhận).', on: true },
    { id: 'noFakeBasis', label: 'Không tự thêm căn cứ pháp lý', instruction: 'Không tự đưa số hiệu văn bản pháp lý; nếu cần căn cứ, ghi [CẦN BỔ SUNG CĂN CỨ].', on: true },
    { id: 'table', label: 'Phân công dạng bảng', instruction: 'Trình bày phân công nhiệm vụ dạng bảng: nội dung – người thực hiện – thời gian – sản phẩm.' },
    { id: 'concise', label: 'Ngắn gọn, một nghĩa', instruction: 'Câu văn ngắn gọn, rõ ràng, một nghĩa, không dùng khẩu ngữ.', on: true },
  ],
};

export const RESEARCH: DomainConfig = {
  id: 'research', domain: 'research', title: 'Prompt nghiên cứu khoa học', icon: <Microscope size={20} />,
  description: 'Đề cương, tổng quan tài liệu, phương pháp, xử lý số liệu, viết bài báo, phản biện.',
  tasks: ['Xây dựng đề cương nghiên cứu', 'Tổng quan tài liệu', 'Thiết kế phương pháp nghiên cứu', 'Thiết kế bảng hỏi', 'Phân tích, diễn giải số liệu', 'Viết bài báo khoa học', 'Viết tóm tắt (abstract)', 'Phản biện bài báo', 'Xây dựng giả thuyết'],
  roles: ['nhà nghiên cứu giáo dục', 'chuyên gia thống kê', 'biên tập viên tạp chí khoa học', 'phản biện độc lập'],
  mainLabel: 'Đề tài / câu hỏi nghiên cứu', mainPlaceholder: 'Ví dụ: Ảnh hưởng của học tập dự án đến năng lực hợp tác của học sinh lớp 7',
  fields: [
    { key: 'field', label: 'Lĩnh vực', placeholder: 'Giáo dục học' },
    { key: 'method', label: 'Phương pháp dự kiến', type: 'combo', options: ['Định lượng', 'Định tính', 'Hỗn hợp', 'Thực nghiệm sư phạm', 'Nghiên cứu trường hợp', 'Tổng quan hệ thống'] },
    { key: 'sample', label: 'Mẫu nghiên cứu', placeholder: '120 học sinh lớp 7 tại 2 trường' },
    { key: 'citation', label: 'Chuẩn trích dẫn', type: 'combo', options: ['APA 7', 'IEEE', 'Harvard', 'Vancouver'] },
    { key: 'data', label: 'Dữ liệu hiện có', type: 'textarea' },
  ],
  toggles: [
    { id: 'noFakeRefs', label: 'Không bịa tài liệu tham khảo', instruction: 'Tuyệt đối không bịa tài liệu tham khảo, DOI, số liệu; nguồn chưa chắc ghi [CẦN XÁC MINH NGUỒN].', on: true },
    { id: 'limits', label: 'Nêu hạn chế nghiên cứu', instruction: 'Trình bày hạn chế và hướng nghiên cứu tiếp theo.', on: true },
    { id: 'ethics', label: 'Đạo đức nghiên cứu', instruction: 'Lưu ý đạo đức nghiên cứu: đồng thuận, ẩn danh, bảo mật dữ liệu.' },
  ],
};

export const OFFICE: DomainConfig = {
  id: 'office', domain: 'office', title: 'Prompt Word / Excel / PowerPoint', icon: <FileSpreadsheet size={20} />,
  description: 'Soạn thảo Word, công thức và macro Excel, dàn ý và nội dung trình chiếu PowerPoint.',
  tasks: ['Excel: viết công thức', 'Excel: viết macro VBA', 'Excel: thiết kế bảng tính', 'Excel: lập biểu đồ', 'Word: định dạng tài liệu', 'Word: trộn thư (Mail Merge)', 'PowerPoint: dàn ý bài trình chiếu', 'PowerPoint: nội dung từng slide', 'Google Sheets: công thức / Apps Script'],
  roles: ['chuyên gia Excel', 'chuyên gia tin học văn phòng', 'chuyên gia thiết kế trình chiếu'],
  mainLabel: 'Mô tả yêu cầu', mainPlaceholder: 'Ví dụ: Công thức xếp loại học lực theo điểm trung bình ở cột F',
  fields: [
    { key: 'app', label: 'Phiên bản phần mềm', type: 'combo', options: ['Microsoft 365', 'Office 2019', 'Office 2016', 'Google Sheets', 'LibreOffice', 'WPS Office'] },
    { key: 'structure', label: 'Cấu trúc dữ liệu', type: 'textarea', placeholder: 'Cột A: Họ tên; Cột B: Lớp; Cột C–E: điểm…' },
    { key: 'slides', label: 'Số slide (PowerPoint)', placeholder: '10–12' },
    { key: 'separator', label: 'Dấu phân cách công thức', type: 'select', options: ['Dấu phẩy (,)', 'Dấu chấm phẩy (;)'] },
  ],
  toggles: [
    { id: 'explain', label: 'Giải thích từng bước', instruction: 'Giải thích công thức/thao tác từng bước cho người mới.', on: true },
    { id: 'example', label: 'Kèm ví dụ dữ liệu mẫu', instruction: 'Minh họa bằng bảng ví dụ nhỏ (ghi rõ là ví dụ).' },
  ],
};

export const POSTER: DomainConfig = {
  id: 'poster', domain: 'design', title: 'Prompt poster / infographic', icon: <LayoutTemplate size={20} />,
  description: 'Poster sự kiện, infographic, banner, ấn phẩm truyền thông — nội dung và chỉ dẫn thiết kế.',
  tasks: ['Poster sự kiện', 'Infographic', 'Banner / backdrop', 'Ấn phẩm mạng xã hội', 'Tờ rơi', 'Bìa tài liệu', 'Thiệp mời'],
  roles: ['nhà thiết kế đồ họa', 'chuyên gia truyền thông thị giác', 'giám đốc sáng tạo'],
  mainLabel: 'Chủ đề / thông điệp', mainPlaceholder: 'Ví dụ: Poster Ngày hội đọc sách 2027 của trường THCS',
  fields: [
    { key: 'headline', label: 'Tiêu đề chính (chữ trên ấn phẩm)' },
    { key: 'texts', label: 'Nội dung chữ khác', type: 'textarea', placeholder: 'Thời gian, địa điểm, đơn vị tổ chức…' },
    { key: 'size', label: 'Kích thước / tỉ lệ', type: 'combo', options: ['A4 dọc', 'A3 dọc', '1080×1350 (4:5)', '1080×1920 (9:16)', '1920×1080 (16:9)', 'Backdrop 4×2 m'] },
    { key: 'palette', label: 'Màu chủ đạo', placeholder: 'Xanh dương, vàng' },
    { key: 'style', label: 'Phong cách', type: 'combo', options: ['Hiện đại tối giản', 'Phẳng (flat)', 'Thiếu nhi vui nhộn', 'Truyền thống Việt Nam', 'Công nghệ', 'Trang trọng'] },
    { key: 'tool', label: 'Công cụ dự kiến', type: 'combo', options: ['Canva', 'ChatGPT Images', 'Gemini', 'Midjourney', 'Adobe Express', 'Thiết kế thủ công'] },
  ],
  toggles: [
    { id: 'textAccuracy', label: 'Kiểm tra chính tả chữ tiếng Việt trên ảnh', instruction: 'Chữ tiếng Việt trên ấn phẩm phải đúng chính tả, đủ dấu; nếu công cụ tạo ảnh hiển thị sai dấu, đề xuất để trống vùng chữ và thêm chữ bằng phần mềm thiết kế.', on: true },
    { id: 'hierarchy', label: 'Phân cấp thông tin rõ', instruction: 'Thiết lập thứ bậc thị giác: tiêu đề – thông tin chính – thông tin phụ.', on: true },
    { id: 'noLogo', label: 'Không tự vẽ logo cơ quan', instruction: 'Không tự tạo logo/huy hiệu của cơ quan có thật; để vùng trống chèn logo chính thức.', on: true },
  ],
};
