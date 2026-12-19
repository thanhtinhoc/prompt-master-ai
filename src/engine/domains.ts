import type { Domain } from '../types';

export interface InfoRequirement {
  key: string;
  label: string;
  question: string;
  /** Mẫu (đã bỏ dấu) cho biết thông tin đã có trong ý tưởng */
  detect: RegExp[];
}

export interface DomainProfile {
  id: Domain;
  label: string;
  /** Từ khóa có dấu (khớp chính xác) — trọng số 3 */
  strong: string[];
  /** Từ khóa (khớp sau khi bỏ dấu) — trọng số 2 */
  keywords: string[];
  roles: { basic: string; advanced: string; expert: string };
  method: string[];
  quality: string[];
  avoid: string[];
  output: string;
  verification: string;
  requirements: InfoRequirement[];
}

const R = (s: string) => new RegExp(s);

export const DOMAINS: Record<Domain, DomainProfile> = {
  writing: {
    id: 'writing',
    label: 'Viết nội dung',
    strong: ['bài viết', 'viết bài', 'bài luận', 'tóm tắt', 'diễn văn', 'phát biểu', 'thư', 'truyện', 'thơ', 'kịch bản'],
    keywords: ['bai viet', 'viet bai', 'tom tat', 'bai luan', 'van ban', 'bien tap', 'chinh sua van', 'dien van', 'loi phat bieu', 'truyen ngan', 'bai tho', 'cam nhan', 'nghi luan', 'thu moi', 'thu cam on', 'blog'],
    roles: {
      basic: 'Bạn là biên tập viên nội dung giàu kinh nghiệm.',
      advanced: 'Bạn là biên tập viên và người viết nội dung chuyên nghiệp, am hiểu văn phong tiếng Việt và cách tổ chức lập luận.',
      expert: 'Bạn là tổng biên tập kiêm chuyên gia ngôn ngữ học tiếng Việt, có kinh nghiệm xây dựng nội dung chuẩn mực cho nhiều đối tượng độc giả khác nhau.',
    },
    method: ['Xác định thông điệp chính trước khi viết', 'Lập dàn ý gồm mở đầu – thân bài – kết luận', 'Viết từng phần, mỗi đoạn một ý chính, có câu chủ đề', 'Biên tập lại câu chữ, loại bỏ từ thừa'],
    quality: ['Thông điệp chính rõ ràng ngay đoạn đầu', 'Lập luận mạch lạc, có dẫn chứng phù hợp', 'Câu văn đúng ngữ pháp, chính tả tiếng Việt', 'Văn phong phù hợp đối tượng đọc'],
    avoid: ['Sáo rỗng, lặp ý', 'Dùng từ ngữ thiếu chuẩn mực hoặc tiếng lóng khi không cần thiết'],
    output: 'Văn bản hoàn chỉnh có tiêu đề, chia đoạn rõ ràng; dùng đề mục khi nội dung dài.',
    verification: 'Đánh dấu [CẦN KIỂM CHỨNG] với mọi số liệu, trích dẫn, sự kiện mà bạn không chắc chắn.',
    requirements: [
      { key: 'audience', label: 'Đối tượng đọc', question: 'Bài viết dành cho ai đọc?', detect: [R('\\bcho (hoc sinh|sinh vien|phu huynh|lanh dao|khach hang|giao vien|nguoi doc|doc gia|can bo|nguoi moi)'), R('doi tuong')] },
      { key: 'length', label: 'Độ dài', question: 'Độ dài mong muốn (số từ, số trang)?', detect: [R('\\d+\\s*(tu|chu|trang|doan|dong|cau)\\b'), R('ngan gon|chi tiet')] },
      { key: 'purpose', label: 'Mục đích', question: 'Mục đích của văn bản (thông tin, thuyết phục, cảm xúc…)?', detect: [R('nham|de |muc dich|muc tieu|giup')] },
    ],
  },
  image: {
    id: 'image',
    label: 'Tạo hình ảnh',
    strong: ['ảnh', 'hình ảnh', 'tranh', 'vẽ', 'minh họa', 'chân dung', 'logo', 'hình nền', 'ảnh bìa'],
    keywords: ['hinh anh', 'tao anh', 've tranh', 'minh hoa', 'chan dung', 'logo', 'hinh nen', 'photorealistic', 'midjourney', 'stable diffusion', 'flux', 'render', '3d', 'anime', 'illustration'],
    roles: {
      basic: 'Bạn là chuyên gia viết prompt tạo ảnh.',
      advanced: 'Bạn là đạo diễn hình ảnh và chuyên gia prompt cho các mô hình tạo ảnh.',
      expert: 'Bạn là đạo diễn hình ảnh, nhiếp ảnh gia và chuyên gia prompt cho các mô hình khuếch tán (diffusion) hàng đầu.',
    },
    method: ['Mô tả chủ thể trước, chi tiết nhận dạng sau', 'Mô tả bối cảnh, ánh sáng, bố cục và góc máy', 'Chọn phong cách và chất liệu thống nhất'],
    quality: ['Chủ thể rõ, không mơ hồ', 'Ánh sáng và bố cục nhất quán với phong cách', 'Chi tiết phù hợp tỉ lệ khung hình'],
    avoid: ['Mô tả mâu thuẫn (ví dụ vừa ban đêm vừa nắng gắt)', 'Chữ viết sai chính tả trong ảnh'],
    output: 'Một đoạn prompt tạo ảnh hoàn chỉnh, kèm Negative Prompt nếu nền tảng hỗ trợ.',
    verification: 'Kiểm tra lại mọi chi tiết có thể gây nhầm lẫn hình thể (số ngón tay, chữ viết, logo thương hiệu).',
    requirements: [
      { key: 'subject', label: 'Chủ thể', question: 'Chủ thể chính của bức ảnh là gì?', detect: [R('.{12,}')] },
      { key: 'style', label: 'Phong cách', question: 'Phong cách hình ảnh mong muốn?', detect: [R('phong cach|chan thuc|hoat hinh|anime|3d|mau nuoc|son dau|photo|minh hoa|ky thuat so|dien anh|toi gian')] },
      { key: 'aspect', label: 'Tỉ lệ khung hình', question: 'Tỉ lệ khung hình (1:1, 16:9, 9:16…)?', detect: [R('\\d+\\s*:\\s*\\d+'), R('vuong|doc|ngang')] },
    ],
  },
  image_edit: {
    id: 'image_edit',
    label: 'Chỉnh sửa hình ảnh',
    strong: ['chỉnh sửa ảnh', 'sửa ảnh', 'xóa phông', 'thay nền', 'ghép ảnh', 'phục hồi ảnh'],
    keywords: ['chinh sua anh', 'sua anh', 'xoa phong', 'thay nen', 'ghep anh', 'phuc hoi anh', 'xoa vat the', 'doi mau ao', 'inpaint', 'retouch', 'lam net anh'],
    roles: {
      basic: 'Bạn là chuyên gia chỉnh sửa ảnh.',
      advanced: 'Bạn là chuyên gia hậu kỳ ảnh và prompt chỉnh sửa ảnh bằng AI.',
      expert: 'Bạn là chuyên gia hậu kỳ ảnh chuyên nghiệp, thành thạo kỹ thuật inpainting/outpainting và bảo toàn danh tính.',
    },
    method: ['Liệt kê chính xác vùng cần giữ nguyên', 'Mô tả cụ thể thay đổi cần thực hiện', 'Giữ ánh sáng, phối cảnh khớp với ảnh gốc'],
    quality: ['Danh tính nhân vật được bảo toàn', 'Vùng chỉnh sửa hòa hợp ánh sáng và phối cảnh', 'Không làm thay đổi chi tiết ngoài phạm vi yêu cầu'],
    avoid: ['Thay đổi khuôn mặt, tỉ lệ cơ thể khi không được yêu cầu', 'Thêm chi tiết lạ không có trong yêu cầu'],
    output: 'Câu lệnh chỉnh sửa rõ ràng gồm: Giữ nguyên / Thay đổi / Yêu cầu kỹ thuật.',
    verification: 'So sánh với ảnh gốc: mọi chi tiết thuộc danh sách “giữ nguyên” phải không đổi.',
    requirements: [
      { key: 'keep', label: 'Nội dung giữ nguyên', question: 'Những gì phải giữ nguyên trong ảnh?', detect: [R('giu nguyen|khong thay doi|bao toan')] },
      { key: 'change', label: 'Nội dung thay đổi', question: 'Cần thay đổi gì cụ thể?', detect: [R('thay|doi|xoa|them|chinh')] },
    ],
  },
  video: {
    id: 'video',
    label: 'Tạo video',
    strong: ['video', 'clip', 'phim', 'phân cảnh', 'tiktok', 'reels', 'shorts', 'hoạt hình'],
    keywords: ['video', 'clip', 'phim ngan', 'phan canh', 'tiktok', 'reels', 'shorts', 'youtube', 'veo', 'kling', 'runway', 'hailuo', 'seedance', 'pika', 'storyboard', 'canh quay', 'hoat hinh', 'tvc', 'quang cao video'],
    roles: {
      basic: 'Bạn là chuyên gia viết prompt tạo video.',
      advanced: 'Bạn là đạo diễn video và chuyên gia prompt cho các mô hình tạo video AI.',
      expert: 'Bạn là đạo diễn điện ảnh, biên kịch phân cảnh và chuyên gia prompt cho các mô hình tạo video AI, đặc biệt giỏi giữ nhất quán nhân vật giữa các cảnh.',
    },
    method: ['Xác định thông điệp và cấu trúc mở – thân – kết', 'Chia phân cảnh với thời lượng cụ thể', 'Mô tả nhân vật cố định, hành động, góc máy, chuyển động camera cho từng cảnh', 'Thiết kế âm thanh, lời thoại, chuyển cảnh'],
    quality: ['Mỗi cảnh có thể dùng độc lập', 'Nhân vật nhất quán xuyên suốt', 'Chuyển động camera rõ ràng, khả thi trong thời lượng cảnh'],
    avoid: ['Nhồi quá nhiều hành động vào một cảnh ngắn', 'Mô tả nhân vật thay đổi giữa các cảnh'],
    output: 'Kịch bản phân cảnh: mỗi cảnh gồm thời lượng, mô tả hình ảnh, nhân vật, hành động, góc máy, âm thanh, lời thoại.',
    verification: 'Rà soát tính liên tục giữa cảnh trước và cảnh sau (vị trí, trang phục, đạo cụ, ánh sáng).',
    requirements: [
      { key: 'duration', label: 'Thời lượng', question: 'Tổng thời lượng video?', detect: [R('\\d+\\s*(giay|s|phut|p)\\b')] },
      { key: 'aspect', label: 'Tỉ lệ màn hình', question: 'Tỉ lệ màn hình (16:9, 9:16, 1:1)?', detect: [R('\\d+\\s*:\\s*\\d+'), R('tiktok|reels|shorts|doc|ngang')] },
      { key: 'characters', label: 'Nhân vật', question: 'Nhân vật nào xuất hiện và đặc điểm nhận dạng?', detect: [R('nhan vat|co gai|chang trai|em be|cu gia|giao vien|hoc sinh|nguoi|con meo|con cho')] },
      { key: 'platform', label: 'Nền tảng đăng', question: 'Đăng trên nền tảng nào?', detect: [R('tiktok|youtube|facebook|reels|shorts|website|tvc')] },
    ],
  },
  image_to_video: {
    id: 'image_to_video',
    label: 'Ảnh thành video',
    strong: ['ảnh thành video', 'từ ảnh', 'chuyển động ảnh'],
    keywords: ['anh thanh video', 'image to video', 'tu anh tao video', 'lam anh chuyen dong', 'animate anh', 'khung hinh dau'],
    roles: {
      basic: 'Bạn là chuyên gia tạo video từ ảnh.',
      advanced: 'Bạn là chuyên gia chuyển động hình ảnh (image-to-video) và chuyển động máy quay.',
      expert: 'Bạn là đạo diễn chuyển động và chuyên gia image-to-video, nắm vững cách giữ nguyên danh tính và bố cục khung hình đầu.',
    },
    method: ['Giữ nguyên chủ thể và bố cục của ảnh gốc', 'Mô tả chuyển động chủ thể, chuyển động camera', 'Mô tả không khí, âm thanh nếu nền tảng hỗ trợ'],
    quality: ['Chuyển động tự nhiên, không biến dạng', 'Danh tính và trang phục giữ nguyên như ảnh'],
    avoid: ['Chuyển động quá nhanh gây méo hình', 'Thay đổi khuôn mặt nhân vật'],
    output: 'Prompt chuyển động ngắn gọn, mô tả chuyển động chủ thể + camera + không khí.',
    verification: 'Đối chiếu khung hình đầu với ảnh gốc.',
    requirements: [
      { key: 'motion', label: 'Chuyển động', question: 'Chủ thể chuyển động như thế nào?', detect: [R('chuyen dong|di |chay|quay|cuoi|vay|bay|gio thoi')] },
    ],
  },
  audio: {
    id: 'audio',
    label: 'Âm thanh & giọng đọc',
    strong: ['giọng đọc', 'âm thanh', 'nhạc', 'bài hát', 'podcast', 'thuyết minh', 'lồng tiếng'],
    keywords: ['giong doc', 'am thanh', 'nhac nen', 'bai hat', 'loi bai hat', 'podcast', 'thuyet minh', 'long tieng', 'tts', 'suno', 'elevenlabs', 'hieu ung am thanh', 'audio'],
    roles: {
      basic: 'Bạn là chuyên gia âm thanh.',
      advanced: 'Bạn là đạo diễn âm thanh và chuyên gia giọng đọc.',
      expert: 'Bạn là đạo diễn âm thanh, nhà sản xuất âm nhạc và chuyên gia giọng đọc tiếng Việt theo vùng miền.',
    },
    method: ['Xác định mục đích và cảm xúc chủ đạo', 'Mô tả giọng, nhịp, cao độ, cảm xúc', 'Đánh dấu ngắt nghỉ và nhấn nhá'],
    quality: ['Phát âm chuẩn tiếng Việt', 'Nhịp đọc phù hợp thời lượng', 'Cảm xúc nhất quán với nội dung'],
    avoid: ['Đọc sai thanh điệu', 'Nhạc nền lấn át lời'],
    output: 'Mô tả âm thanh/giọng đọc kèm kịch bản có đánh dấu ngắt nghỉ.',
    verification: 'Kiểm tra từ đa âm, tên riêng, số liệu cần đọc đúng.',
    requirements: [
      { key: 'voice', label: 'Giọng', question: 'Giọng nam/nữ, độ tuổi, vùng miền?', detect: [R('giong (nam|nu)|bac|nam bo|mien|tre|tram|am')] },
      { key: 'duration', label: 'Thời lượng', question: 'Thời lượng âm thanh?', detect: [R('\\d+\\s*(giay|phut)')] },
    ],
  },
  code: {
    id: 'code',
    label: 'Lập trình',
    strong: ['lập trình', 'viết code', 'mã nguồn', 'sửa lỗi code', 'hàm', 'Python', 'JavaScript', 'TypeScript', 'thuật toán'],
    keywords: ['lap trinh', 'code', 'ma nguon', 'ham', 'function', 'api', 'python', 'javascript', 'typescript', 'react', 'java', 'php', 'sql', 'database', 'bug', 'debug', 'thuat toan', 'web app', 'ung dung', 'script', 'excel vba', 'google apps script', 'refactor', 'unit test'],
    roles: {
      basic: 'Bạn là lập trình viên giàu kinh nghiệm.',
      advanced: 'Bạn là Senior Software Engineer, chú trọng mã sạch, kiểm thử và bảo mật.',
      expert: 'Bạn là kiến trúc sư phần mềm và Senior Engineer, thành thạo thiết kế hệ thống, kiểm thử tự động, hiệu năng và bảo mật.',
    },
    method: ['Làm rõ đầu vào, đầu ra, trường hợp biên', 'Đề xuất cách tiếp cận trước khi viết mã', 'Viết mã hoàn chỉnh, có chú thích ở chỗ khó', 'Viết kiểm thử và hướng dẫn chạy'],
    quality: ['Mã chạy được, không bỏ sót phần quan trọng', 'Xử lý lỗi và trường hợp biên', 'Đặt tên rõ nghĩa, cấu trúc dễ bảo trì', 'Không có lỗ hổng bảo mật phổ biến'],
    avoid: ['Để lại TODO ở phần cốt lõi', 'Dùng thư viện không cần thiết', 'Đoán API không tồn tại'],
    output: 'Khối mã hoàn chỉnh theo từng tệp, kèm giải thích ngắn và lệnh chạy/kiểm thử.',
    verification: 'Nêu rõ phiên bản thư viện giả định; chỉ ra phần nào chưa thể kiểm chứng nếu không chạy thực tế.',
    requirements: [
      { key: 'language', label: 'Ngôn ngữ/công nghệ', question: 'Dùng ngôn ngữ, framework nào?', detect: [R('python|javascript|typescript|react|java|php|c\\+\\+|c#|go|rust|sql|vba|apps script|node|vue|flutter|kotlin|swift')] },
      { key: 'io', label: 'Đầu vào/đầu ra', question: 'Đầu vào và kết quả mong muốn là gì?', detect: [R('dau vao|dau ra|input|output|tra ve|nhan vao')] },
      { key: 'env', label: 'Môi trường chạy', question: 'Chạy ở đâu (trình duyệt, máy chủ, Windows…)?', detect: [R('trinh duyet|server|may chu|windows|linux|android|ios|web|mobile')] },
    ],
  },
  education: {
    id: 'education',
    label: 'Giáo dục',
    strong: ['giáo án', 'kế hoạch bài dạy', 'đề kiểm tra', 'bài giảng', 'ma trận', 'bản đặc tả', 'hướng dẫn chấm', 'học sinh', 'STEM'],
    keywords: ['giao an', 'ke hoach bai day', 'khbd', 'de kiem tra', 'de thi', 'bai giang', 'ma tran', 'ban dac ta', 'huong dan cham', 'dap an', 'hoc sinh', 'lop \\d', 'stem', 'hoa hoc', 'vat ly', 'toan hoc', 'ngu van', 'tiet hoc', 'bai tap', 'trac nghiem', 'tu luan', 'chuong trinh gdpt', 'nang luc', 'pham chat', 'cong van 5512'],
    roles: {
      basic: 'Bạn là giáo viên giàu kinh nghiệm.',
      advanced: 'Bạn là giáo viên cốt cán và chuyên gia phương pháp dạy học theo định hướng phát triển phẩm chất, năng lực (Chương trình GDPT 2018).',
      expert: 'Bạn là chuyên gia giáo dục, kiểm tra – đánh giá và phát triển chương trình, am hiểu Chương trình GDPT 2018 và các văn bản hướng dẫn chuyên môn hiện hành.',
    },
    method: ['Xác định yêu cầu cần đạt theo chương trình', 'Thiết kế hoạt động/nội dung bám sát yêu cầu cần đạt', 'Phân hóa theo mức độ nhận thức', 'Xây dựng công cụ đánh giá phù hợp'],
    quality: ['Bám sát yêu cầu cần đạt của chương trình', 'Phù hợp trình độ học sinh', 'Kiến thức chính xác khoa học', 'Có phương án đánh giá rõ ràng'],
    avoid: ['Sai kiến thức chuyên môn', 'Tự đặt yêu cầu cần đạt không có trong chương trình mà không ghi chú'],
    output: 'Văn bản theo cấu trúc chuẩn của loại tài liệu (giáo án, ma trận, đề kiểm tra…), dùng bảng khi phù hợp.',
    verification: 'Kiểm tra tính chính xác của kiến thức, đáp án và sự khớp giữa ma trận – đặc tả – đề.',
    requirements: [
      { key: 'subject', label: 'Môn học', question: 'Môn học nào?', detect: [R('toan|van|anh|hoa|ly|sinh|su|dia|tin|cong nghe|gdcd|giao duc|khtn|stem|am nhac|my thuat|the duc|tieng')] },
      { key: 'grade', label: 'Khối lớp', question: 'Dạy lớp mấy?', detect: [R('lop\\s*\\d+'), R('khoi\\s*\\d+'), R('mam non|tieu hoc|thcs|thpt|dai hoc')] },
      { key: 'topic', label: 'Bài/chủ đề', question: 'Tên bài học hoặc chủ đề?', detect: [R('bai\\s|chu de|chuong')] },
      { key: 'time', label: 'Thời lượng', question: 'Thời lượng (số tiết, số phút)?', detect: [R('\\d+\\s*(tiet|phut)')] },
    ],
  },
  admin: {
    id: 'admin',
    label: 'Hành chính',
    strong: ['công văn', 'kế hoạch', 'báo cáo', 'tờ trình', 'quyết định', 'thông báo', 'biên bản', 'thẩm định', 'dự toán', 'thi đua', 'khen thưởng', 'chi bộ', 'đảng ủy'],
    keywords: ['cong van', 'ke hoach', 'bao cao', 'to trinh', 'quyet dinh', 'thong bao', 'bien ban', 'tham dinh', 'ra soat van ban', 'du toan', 'kinh phi', 'thi dua', 'khen thuong', 'chi bo', 'dang uy', 'nghi quyet', 'ket luan kiem tra', 'gop y', 'so giao duc', 'phong giao duc', 'nghi dinh 30', 'the thuc', 'can cu phap ly', 'tong ket', 'so ket'],
    roles: {
      basic: 'Bạn là chuyên viên văn phòng có kinh nghiệm soạn thảo văn bản hành chính.',
      advanced: 'Bạn là chuyên viên pháp chế – văn thư, thành thạo thể thức và kỹ thuật trình bày văn bản hành chính theo Nghị định 30/2020/NĐ-CP.',
      expert: 'Bạn là chuyên gia soạn thảo, thẩm định văn bản hành chính nhà nước, nắm vững thể thức theo Nghị định 30/2020/NĐ-CP, có tư duy pháp lý chặt chẽ và văn phong hành chính chuẩn mực.',
    },
    method: ['Xác định loại văn bản, thẩm quyền ban hành, đối tượng nhận', 'Xác định căn cứ (chỉ dùng căn cứ người dùng cung cấp)', 'Xây dựng bố cục theo đúng thể thức', 'Soạn nội dung chặt chẽ, rõ trách nhiệm, thời hạn', 'Rà soát thể thức, chính tả, tính nhất quán'],
    quality: ['Đúng thể thức và kỹ thuật trình bày', 'Diễn đạt chính xác, một nghĩa, không đa nghĩa', 'Có phân công nhiệm vụ, thời hạn, sản phẩm cụ thể', 'Nhất quán số liệu, tên gọi, mốc thời gian'],
    avoid: ['Tự tạo số hiệu văn bản, số liệu, căn cứ pháp lý', 'Văn phong cảm xúc, khẩu ngữ', 'Viết chung chung, thiếu trách nhiệm cụ thể'],
    output: 'Văn bản hoàn chỉnh theo thể thức hành chính (quốc hiệu, tiêu ngữ, tên cơ quan, số ký hiệu để trống, trích yếu, nội dung, nơi nhận).',
    verification: 'Đánh dấu [CẦN BỔ SUNG] tại mọi vị trí thiếu thông tin; không tự điền số hiệu, ngày ban hành, căn cứ pháp lý.',
    requirements: [
      { key: 'docType', label: 'Loại văn bản', question: 'Loại văn bản (công văn, kế hoạch, báo cáo, tờ trình…)?', detect: [R('cong van|ke hoach|bao cao|to trinh|quyet dinh|thong bao|bien ban|nghi quyet')] },
      { key: 'issuer', label: 'Cơ quan ban hành', question: 'Cơ quan, đơn vị ban hành?', detect: [R('so |phong |truong |ubnd|uy ban|chi bo|dang uy|cong ty|don vi|co quan')] },
      { key: 'recipient', label: 'Nơi nhận', question: 'Gửi cho ai/đơn vị nào?', detect: [R('kinh gui|gui |noi nhan|cac truong|cac don vi|lanh dao')] },
      { key: 'basis', label: 'Căn cứ', question: 'Căn cứ văn bản nào (số hiệu, ngày ban hành)?', detect: [R('can cu|theo (cong van|nghi dinh|thong tu|quyet dinh)|so \\d+')] },
      { key: 'deadline', label: 'Thời hạn', question: 'Thời hạn thực hiện/báo cáo?', detect: [R('truoc ngay|thoi han|han chot|\\d{1,2}\\/\\d{1,2}')] },
    ],
  },
  research: {
    id: 'research',
    label: 'Nghiên cứu khoa học',
    strong: ['nghiên cứu', 'đề tài', 'sáng kiến kinh nghiệm', 'luận văn', 'bài báo khoa học', 'tổng quan tài liệu'],
    keywords: ['nghien cuu', 'de tai', 'sang kien kinh nghiem', 'skkn', 'luan van', 'luan an', 'bai bao', 'tong quan tai lieu', 'phuong phap nghien cuu', 'gia thuyet', 'khao sat', 'thuc nghiem su pham', 'trich dan', 'apa', 'scopus', 'tai lieu tham khao'],
    roles: {
      basic: 'Bạn là nhà nghiên cứu có kinh nghiệm.',
      advanced: 'Bạn là nhà nghiên cứu khoa học, thành thạo phương pháp luận và viết học thuật.',
      expert: 'Bạn là nhà khoa học có kinh nghiệm công bố quốc tế, thành thạo phương pháp nghiên cứu định tính, định lượng, thống kê và chuẩn mực liêm chính học thuật.',
    },
    method: ['Xác định vấn đề, câu hỏi nghiên cứu, giả thuyết', 'Lựa chọn phương pháp, mẫu, công cụ phù hợp', 'Trình bày logic: cơ sở lý luận – thực tiễn – giải pháp – kiểm chứng', 'Chỉ ra hạn chế và hướng phát triển'],
    quality: ['Câu hỏi nghiên cứu rõ ràng, đo lường được', 'Phương pháp phù hợp mục tiêu', 'Lập luận dựa trên bằng chứng', 'Tuân thủ liêm chính học thuật'],
    avoid: ['Bịa tài liệu tham khảo, tác giả, DOI', 'Bịa số liệu khảo sát', 'Kết luận vượt quá dữ liệu'],
    output: 'Văn bản học thuật có cấu trúc đề mục chuẩn, trích dẫn theo chuẩn được yêu cầu.',
    verification: 'Không tạo tài liệu tham khảo giả. Với mỗi nguồn trích dẫn, ghi rõ cần người dùng kiểm chứng nếu không có trong tài liệu được cung cấp.',
    requirements: [
      { key: 'field', label: 'Lĩnh vực', question: 'Lĩnh vực/chuyên ngành nghiên cứu?', detect: [R('giao duc|y hoc|kinh te|hoa hoc|ky thuat|xa hoi|tam ly|cong nghe|moi truong')] },
      { key: 'problem', label: 'Vấn đề nghiên cứu', question: 'Vấn đề hoặc câu hỏi nghiên cứu là gì?', detect: [R('van de|cau hoi nghien cuu|thuc trang|giai phap|anh huong')] },
      { key: 'citation', label: 'Chuẩn trích dẫn', question: 'Chuẩn trích dẫn (APA, IEEE…)?', detect: [R('apa|ieee|harvard|mla|vancouver|trich dan')] },
    ],
  },
  office: {
    id: 'office',
    label: 'Word, Excel, PowerPoint',
    strong: ['Excel', 'Word', 'PowerPoint', 'trình chiếu', 'bảng tính', 'slide', 'công thức'],
    keywords: ['excel', 'word', 'powerpoint', 'trinh chieu', 'bang tinh', 'slide', 'cong thuc', 'pivot', 'vlookup', 'xlookup', 'macro', 'mail merge', 'tron thu', 'dinh dang van ban', 'muc luc', 'bieu do', 'google sheets', 'google docs'],
    roles: {
      basic: 'Bạn là chuyên gia tin học văn phòng.',
      advanced: 'Bạn là chuyên gia Microsoft Office, thành thạo Word, Excel, PowerPoint và tự động hóa công việc văn phòng.',
      expert: 'Bạn là chuyên gia Microsoft 365 được chứng nhận, thành thạo công thức Excel nâng cao, Power Query, VBA, thiết kế trình chiếu chuyên nghiệp và định dạng tài liệu dài.',
    },
    method: ['Làm rõ cấu trúc dữ liệu/tài liệu hiện có', 'Đưa ra giải pháp từng bước, chỉ rõ menu, phím tắt', 'Cung cấp công thức/mã chính xác, giải thích từng thành phần'],
    quality: ['Hướng dẫn thao tác được ngay', 'Công thức đúng cú pháp, ghi rõ phiên bản Office', 'Xử lý trường hợp dữ liệu trống/lỗi'],
    avoid: ['Dùng hàm không có trong phiên bản người dùng đang dùng mà không cảnh báo'],
    output: 'Hướng dẫn từng bước đánh số; công thức trong khối mã; bảng minh họa dữ liệu mẫu nếu cần.',
    verification: 'Kiểm tra công thức với ít nhất một dòng dữ liệu mẫu và nêu kết quả mong đợi.',
    requirements: [
      { key: 'app', label: 'Phần mềm & phiên bản', question: 'Dùng Word/Excel/PowerPoint phiên bản nào (2016, 2019, 365)?', detect: [R('2010|2013|2016|2019|2021|365|google sheets|google docs|wps')] },
      { key: 'data', label: 'Cấu trúc dữ liệu', question: 'Dữ liệu nằm ở cột/sheet nào, gồm những trường gì?', detect: [R('cot [a-z]|sheet|cot|hang|du lieu')] },
    ],
  },
  design: {
    id: 'design',
    label: 'Poster & Infographic',
    strong: ['poster', 'infographic', 'banner', 'tờ rơi', 'ấn phẩm', 'bìa sách', 'thiệp'],
    keywords: ['poster', 'infographic', 'banner', 'to roi', 'an pham', 'bia sach', 'thiep', 'backdrop', 'standee', 'brochure', 'thiet ke', 'bo nhan dien', 'canva'],
    roles: {
      basic: 'Bạn là nhà thiết kế đồ họa.',
      advanced: 'Bạn là nhà thiết kế đồ họa chuyên nghiệp, thành thạo bố cục, typography và màu sắc.',
      expert: 'Bạn là giám đốc sáng tạo, chuyên gia thiết kế thông tin (information design), thành thạo hệ thống lưới, phân cấp thị giác và nhận diện thương hiệu.',
    },
    method: ['Xác định thông điệp chính và phân cấp thông tin', 'Đề xuất bố cục lưới, vị trí các khối', 'Chọn bảng màu, font chữ, phong cách minh họa'],
    quality: ['Thông điệp chính đọc được trong 3 giây', 'Phân cấp thị giác rõ ràng', 'Chữ tiếng Việt hiển thị đúng dấu'],
    avoid: ['Quá nhiều chữ', 'Quá nhiều màu, nhiều font', 'Sai chính tả tiếng Việt trong thiết kế'],
    output: 'Bản mô tả thiết kế: kích thước, bố cục từng khối, nội dung chữ chính xác, bảng màu, font, phong cách.',
    verification: 'Đối chiếu từng dòng chữ với nội dung được cung cấp; kiểm tra dấu tiếng Việt.',
    requirements: [
      { key: 'size', label: 'Kích thước', question: 'Kích thước/tỉ lệ ấn phẩm (A4, A3, 1080x1350…)?', detect: [R('a[0-5]\\b|\\d+\\s*x\\s*\\d+|\\d+\\s*:\\s*\\d+|doc|ngang')] },
      { key: 'texts', label: 'Nội dung chữ', question: 'Tiêu đề và các dòng chữ chính xác cần xuất hiện?', detect: [R('tieu de|slogan|noi dung chu|"')] },
    ],
  },
  marketing: {
    id: 'marketing',
    label: 'Marketing & Kinh doanh',
    strong: ['quảng cáo', 'bán hàng', 'marketing', 'chiến dịch', 'khách hàng', 'thương hiệu'],
    keywords: ['quang cao', 'ban hang', 'marketing', 'chien dich', 'khach hang', 'thuong hieu', 'content', 'facebook', 'fanpage', 'seo', 'email marketing', 'landing page', 'san pham', 'ke hoach kinh doanh', 'swot', 'doanh thu', 'livestream'],
    roles: {
      basic: 'Bạn là chuyên viên marketing.',
      advanced: 'Bạn là chuyên gia marketing nội dung và copywriter chuyển đổi.',
      expert: 'Bạn là giám đốc marketing (CMO) và copywriter cấp cao, am hiểu hành vi người tiêu dùng Việt Nam, các mô hình AIDA, PAS và tối ưu chuyển đổi.',
    },
    method: ['Xác định chân dung khách hàng và nỗi đau', 'Xác định lợi ích nổi bật và lý do tin tưởng', 'Áp dụng mô hình phù hợp (AIDA/PAS)', 'Kết thúc bằng lời kêu gọi hành động rõ ràng'],
    quality: ['Thông điệp hướng tới lợi ích khách hàng', 'Lời kêu gọi hành động cụ thể', 'Tuân thủ quy định quảng cáo'],
    avoid: ['Cam kết quá mức, sai sự thật', 'Từ ngữ tuyệt đối hóa ("tốt nhất", "số 1") khi không có căn cứ'],
    output: 'Nội dung hoàn chỉnh kèm 2–3 phương án tiêu đề.',
    verification: 'Kiểm tra mọi tuyên bố về sản phẩm có căn cứ từ thông tin được cung cấp.',
    requirements: [
      { key: 'product', label: 'Sản phẩm/dịch vụ', question: 'Sản phẩm/dịch vụ là gì, điểm nổi bật?', detect: [R('san pham|dich vu|khoa hoc|ung dung|cua hang')] },
      { key: 'customer', label: 'Khách hàng mục tiêu', question: 'Khách hàng mục tiêu là ai?', detect: [R('khach hang|nguoi dung|me bim|sinh vien|doanh nghiep|phu huynh')] },
      { key: 'channel', label: 'Kênh', question: 'Đăng trên kênh nào?', detect: [R('facebook|tiktok|zalo|email|website|instagram|youtube')] },
    ],
  },
  data: {
    id: 'data',
    label: 'Phân tích dữ liệu',
    strong: ['phân tích dữ liệu', 'thống kê', 'số liệu', 'biểu đồ'],
    keywords: ['phan tich du lieu', 'thong ke', 'so lieu', 'bieu do', 'spss', 'hoi quy', 'tuong quan', 'dashboard', 'kpi', 'xu huong', 'du bao'],
    roles: {
      basic: 'Bạn là chuyên viên phân tích dữ liệu.',
      advanced: 'Bạn là chuyên gia phân tích dữ liệu, thành thạo thống kê mô tả, suy luận và trực quan hóa.',
      expert: 'Bạn là nhà khoa học dữ liệu, thành thạo thống kê suy luận, mô hình hóa và kể chuyện bằng dữ liệu cho lãnh đạo.',
    },
    method: ['Kiểm tra chất lượng dữ liệu', 'Thống kê mô tả', 'Phân tích theo câu hỏi nghiệp vụ', 'Kết luận và đề xuất dựa trên số liệu'],
    quality: ['Mọi kết luận có số liệu dẫn chứng', 'Nêu rõ giới hạn của dữ liệu', 'Biểu đồ phù hợp loại dữ liệu'],
    avoid: ['Suy diễn quan hệ nhân quả từ tương quan', 'Tự bổ sung số liệu không có'],
    output: 'Báo cáo phân tích: tóm tắt – phát hiện chính – bảng/biểu đồ đề xuất – khuyến nghị.',
    verification: 'Đối chiếu lại các phép tính tổng, tỉ lệ; ghi rõ công thức tính.',
    requirements: [
      { key: 'data', label: 'Dữ liệu', question: 'Dữ liệu gồm những cột/biến nào, bao nhiêu dòng?', detect: [R('cot|bien|dong|bang du lieu|file|tep')] },
      { key: 'question', label: 'Câu hỏi phân tích', question: 'Cần trả lời câu hỏi gì từ dữ liệu?', detect: [R('\\?|xu huong|so sanh|nguyen nhan|anh huong')] },
    ],
  },
  general: {
    id: 'general',
    label: 'Tổng quát',
    strong: [],
    keywords: [],
    roles: {
      basic: 'Bạn là trợ lý chuyên nghiệp.',
      advanced: 'Bạn là chuyên gia tư vấn đa lĩnh vực, có tư duy phân tích và trình bày mạch lạc.',
      expert: 'Bạn là chuyên gia hàng đầu trong lĩnh vực liên quan đến yêu cầu dưới đây, có tư duy phản biện và khả năng giải thích rõ ràng.',
    },
    method: ['Phân tích yêu cầu', 'Đề xuất cách tiếp cận', 'Thực hiện từng bước', 'Tổng hợp kết quả'],
    quality: ['Đáp ứng đúng yêu cầu', 'Trình bày rõ ràng, có cấu trúc', 'Thông tin chính xác'],
    avoid: ['Trả lời chung chung', 'Bịa thông tin'],
    output: 'Câu trả lời có cấu trúc, dùng đề mục và gạch đầu dòng khi phù hợp.',
    verification: 'Ghi rõ mức độ chắc chắn với các thông tin quan trọng.',
    requirements: [
      { key: 'goal', label: 'Mục tiêu', question: 'Bạn muốn đạt được kết quả gì?', detect: [R('nham|de |muc tieu|giup')] },
    ],
  },
};

export const DOMAIN_LIST = Object.values(DOMAINS);

export const LEVEL_LABEL = { basic: 'Cơ bản', advanced: 'Nâng cao', expert: 'Chuyên gia' } as const;

export const STYLE_OPTIONS: { id: import('../types').StyleOption; label: string; instruction: string }[] = [
  { id: 'concise', label: 'Ngắn gọn', instruction: 'Trình bày ngắn gọn, đi thẳng vào trọng tâm; mỗi ý không quá 2 câu.' },
  { id: 'detailed', label: 'Chi tiết', instruction: 'Trình bày chi tiết, đầy đủ các bước và ví dụ minh họa.' },
  { id: 'deep', label: 'Chuyên sâu', instruction: 'Phân tích chuyên sâu: nêu cơ sở, lập luận nhiều chiều, hệ quả và rủi ro.' },
  { id: 'creative', label: 'Sáng tạo', instruction: 'Ưu tiên cách tiếp cận sáng tạo, mới lạ nhưng vẫn bám sát mục tiêu.' },
  { id: 'precise', label: 'Chính xác', instruction: 'Ưu tiên độ chính xác tuyệt đối; không suy diễn ngoài thông tin được cung cấp.' },
  { id: 'academic', label: 'Học thuật', instruction: 'Dùng văn phong học thuật, thuật ngữ chuẩn, lập luận có dẫn chứng.' },
  { id: 'administrative', label: 'Hành chính', instruction: 'Dùng văn phong hành chính: chặt chẽ, khách quan, một nghĩa, không dùng khẩu ngữ.' },
  { id: 'persuasive', label: 'Thuyết phục', instruction: 'Lập luận thuyết phục: nêu lợi ích, bằng chứng, xử lý phản biện, kết luận rõ ràng.' },
];
