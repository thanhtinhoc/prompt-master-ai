/**
 * Gợi ý "tốt nhất" cho các mục người dùng để trống.
 * Hoạt động hoàn toàn cục bộ bằng quy tắc (không dùng AI): dựa vào loại nhiệm vụ và
 * từ khóa trong nội dung người dùng đã nhập.
 *
 * Nguyên tắc: chỉ gợi ý các mục là LỰA CHỌN/THIẾT LẬP (giọng văn, độ dài, phong cách, góc máy…).
 * Không bao giờ gợi ý THÔNG TIN THỰC TẾ (tên cơ quan, người ký, căn cứ pháp lý, số liệu,
 * yêu cầu cần đạt, bộ sách, mã nguồn…) — những mục này người dùng phải tự cung cấp.
 */
import { normalize } from '../lib/text';
import type { ImageSpec } from './image';
import type { VideoSpec } from './video';

export interface Suggestion {
  value: string;
  reason: string;
}
export type Suggestions = Record<string, Suggestion>;

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Chữ thường, giữ nguyên dấu tiếng Việt. */
const lower = (x: string) => x.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
/**
 * Có chứa một trong các từ/cụm từ (so khớp nguyên từ).
 * Giữ dấu khi so khớp để tránh nhầm ("Chải" ≠ "chai"); chỉ khi người dùng gõ không dấu
 * mới so khớp theo dạng bỏ dấu.
 */
const has = (text: string, ...words: string[]) => {
  const plain = normalize(text) === text;
  return words.some((w) => {
    const k = plain ? normalize(w) : lower(w);
    return !!k && new RegExp(`(^|[^\\p{L}\\p{N}])${esc(k)}($|[^\\p{L}\\p{N}])`, 'u').test(text);
  });
};
const S = (value: string, reason: string): Suggestion => ({ value, reason });

/* ------------------------------------------------------------------ */
/* Nhận diện chung                                                     */
/* ------------------------------------------------------------------ */

export interface SchoolInfo {
  grade?: number;
  level?: 'Mầm non' | 'Tiểu học' | 'THCS' | 'THPT' | 'Đại học';
}

export function detectSchool(raw: string): SchoolInfo {
  const t = lower(raw);
  const m = normalize(raw).match(/\blop\s*(1[0-2]|[1-9])\b/);
  if (m) {
    const grade = Number(m[1]);
    return { grade, level: grade <= 5 ? 'Tiểu học' : grade <= 9 ? 'THCS' : 'THPT' };
  }
  if (has(t, 'mầm non', 'mẫu giáo', 'nhà trẻ')) return { level: 'Mầm non' };
  if (has(t, 'tiểu học')) return { level: 'Tiểu học' };
  if (has(t, 'thcs', 'trung học cơ sở')) return { level: 'THCS' };
  if (has(t, 'thpt', 'trung học phổ thông')) return { level: 'THPT' };
  if (has(t, 'sinh viên', 'đại học', 'cao đẳng')) return { level: 'Đại học' };
  return {};
}

const SUBJECTS: [string[], string, string?][] = [
  // [từ khóa, tên môn (THCS/THPT), tên môn Tiểu học nếu khác]
  [['toán', 'phân số', 'phép cộng', 'phép trừ', 'phép nhân', 'phép chia', 'hình học', 'đại số', 'phương trình', 'số thập phân'], 'Toán'],
  [['tiếng việt', 'ngữ văn', 'tập đọc', 'chính tả', 'luyện từ và câu', 'tập làm văn', 'đọc hiểu', 'văn bản', 'truyện', 'bài thơ', 'nghị luận'], 'Ngữ văn', 'Tiếng Việt'],
  [['tiếng anh', 'english', 'unit'], 'Tiếng Anh'],
  [['khoa học tự nhiên', 'khtn'], 'Khoa học tự nhiên'],
  [['vật lí', 'vật lý', 'lực', 'điện trở', 'quang học'], 'Vật lí'],
  [['hóa học', 'hoá học', 'phản ứng', 'nguyên tố'], 'Hóa học'],
  [['sinh học', 'tế bào', 'quang hợp'], 'Sinh học'],
  [['lịch sử', 'địa lí', 'địa lý'], 'Lịch sử và Địa lí'],
  [['tin học', 'lập trình', 'scratch', 'máy tính'], 'Tin học'],
  [['công nghệ'], 'Công nghệ'],
  [['âm nhạc', 'bài hát', 'hát'], 'Âm nhạc'],
  [['mĩ thuật', 'mỹ thuật', 'vẽ tranh'], 'Mĩ thuật'],
  [['đạo đức'], 'Đạo đức'],
  [['giáo dục công dân', 'gdcd'], 'Giáo dục công dân'],
  [['thể dục', 'giáo dục thể chất'], 'Giáo dục thể chất'],
  [['khoa học'], 'Khoa học'],
  [['tự nhiên và xã hội'], 'Tự nhiên và Xã hội'],
  [['trải nghiệm', 'hướng nghiệp'], 'Hoạt động trải nghiệm, hướng nghiệp', 'Hoạt động trải nghiệm'],
];

export function detectSubject(raw: string, level?: SchoolInfo['level']): string | undefined {
  const t = lower(raw);
  for (const [words, name, primaryName] of SUBJECTS) {
    if (has(t, ...words)) return level === 'Tiểu học' && primaryName ? primaryName : name;
  }
  return undefined;
}

const AUDIENCE_WORDS: [string[], string][] = [
  [['phụ huynh', 'cha mẹ'], 'Phụ huynh'],
  [['học sinh tiểu học', 'tiểu học', 'thiếu nhi'], 'Học sinh tiểu học'],
  [['thcs'], 'Học sinh THCS'],
  [['thpt'], 'Học sinh THPT'],
  [['học sinh', 'các em'], 'Học sinh'],
  [['sinh viên'], 'Sinh viên'],
  [['giáo viên', 'thầy cô', 'đồng nghiệp', 'nhà giáo'], 'Giáo viên'],
  [['lãnh đạo', 'cấp trên', 'ban giám hiệu', 'hiệu trưởng'], 'Lãnh đạo'],
  [['khách hàng'], 'Khách hàng'],
  [['người dân', 'cộng đồng'], 'Người dân'],
];

function detectAudience(t: string): string | undefined {
  for (const [w, a] of AUDIENCE_WORDS) if (has(t, ...w)) return a;
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Các trang chuyên đề (Văn bản, Âm thanh, Lập trình, Giáo dục…)       */
/* ------------------------------------------------------------------ */

export function suggestDomain(configId: string, task: string, main: string): Suggestions {
  const t = lower(`${task} ${main}`);
  const out: Suggestions = {};
  const put = (key: string, value: string | undefined, reason: string) => {
    if (value) out[key] = S(value, reason);
  };

  switch (configId) {
    case 'text': {
      const aud = detectAudience(lower(main));
      put('audience', aud, 'Nhận ra từ nội dung bạn nhập');
      if (has(t, 'cảm ơn', 'tri ân')) put('purpose', 'Cảm ơn', 'Nội dung có ý cảm ơn, tri ân');
      else if (has(t, 'mời', 'thư mời')) put('purpose', 'Mời', 'Nội dung là lời mời');
      else if (has(t, 'xin lỗi')) put('purpose', 'Xin lỗi', 'Nội dung có ý xin lỗi');
      else if (has(t, 'thông báo')) put('purpose', 'Thông báo', 'Nội dung là thông báo');
      else if (has(t, 'phát biểu', 'chào mừng', 'khai mạc', 'tổng kết', 'kỷ niệm', 'truyện', 'thơ')) put('purpose', 'Truyền cảm hứng', 'Phù hợp bài phát biểu, lời dẫn, văn chương');
      else if (has(t, 'thuyết phục', 'kêu gọi', 'vận động', 'quảng cáo')) put('purpose', 'Thuyết phục', 'Nội dung mang tính kêu gọi');
      else put('purpose', 'Thông tin', 'Mặc định an toàn: truyền đạt thông tin rõ ràng');

      if (has(t, 'mạng xã hội', 'facebook', 'tiktok', 'fanpage')) put('tone', 'Thân thiện', 'Bài đăng mạng xã hội cần gần gũi');
      else if (has(t, 'truyện', 'thơ', 'cảm nhận', 'tri ân', 'cảm ơn')) put('tone', 'Chân thành', 'Nội dung giàu cảm xúc');
      else if (has(t, 'phát biểu', 'dẫn chương trình', 'khai mạc', 'chào mừng')) put('tone', 'Truyền cảm', 'Phù hợp nói trước đông người');
      else if (has(t, 'email', 'thư', 'lãnh đạo', 'công văn', 'báo cáo')) put('tone', 'Trang trọng', 'Văn bản gửi người nhận chính thức');
      else if (aud && /Học sinh/.test(aud)) put('tone', 'Thân thiện', 'Người đọc là học sinh');
      else put('tone', 'Trung lập', 'Mặc định rõ ràng, khách quan');

      if (has(t, 'email')) put('length', '150–250 từ', 'Email nên ngắn, đọc trong 1 phút');
      else if (has(t, 'mạng xã hội', 'facebook', 'tiktok')) put('length', '100–200 từ, có 3–5 hashtag', 'Bài đăng mạng xã hội nên ngắn');
      else if (has(t, 'phát biểu')) put('length', '400–600 từ (nói khoảng 3–5 phút)', 'Độ dài phổ biến của bài phát biểu');
      else if (has(t, 'dẫn chương trình')) put('length', 'Theo từng tiết mục, mỗi lời dẫn 50–100 từ', 'Lời dẫn nên ngắn, dễ đọc');
      else if (has(t, 'tóm tắt')) put('length', 'Khoảng 1/4 văn bản gốc, tối đa 300 từ', 'Tỉ lệ tóm tắt hợp lý');
      else if (has(t, 'thơ')) put('length', '4–6 khổ thơ', 'Độ dài vừa phải cho bài thơ');
      else if (has(t, 'truyện')) put('length', '600–1000 từ', 'Độ dài truyện ngắn phổ biến');
      else if (has(t, 'thư')) put('length', '200–350 từ', 'Độ dài thư thông thường');
      else put('length', '600–800 từ (khoảng 1,5 trang A4)', 'Độ dài phổ biến cho bài viết');
      break;
    }
    case 'audio': {
      const kids = has(t, 'thiếu nhi', 'tiểu học', 'mầm non', 'trẻ em', 'em bé');
      const song = has(t, 'bài hát', 'sáng tác');
      const voiceTask = has(t, 'giọng đọc', 'thuyết minh', 'lồng tiếng', 'podcast');
      if (kids) put('genre', 'Thiếu nhi', 'Đối tượng là trẻ em');
      else if (has(t, 'quê hương', 'dân gian', 'truyền thống', 'tết')) put('genre', 'Dân gian Việt Nam', 'Chủ đề truyền thống');
      else if (has(t, 'phim', 'trailer', 'hùng', 'kỷ niệm', 'chiến thắng')) put('genre', 'Cinematic', 'Chủ đề trang trọng, hoành tráng');
      else if (has(t, 'học tập', 'tập trung', 'thư giãn', 'podcast')) put('genre', 'Lo-fi', 'Nền nhẹ, không lấn át lời nói');
      else if (song) put('genre', 'Pop', 'Dễ nghe, phổ biến');
      else put('genre', 'Acoustic', 'Nhạc nền mộc, dễ phối với lời nói');

      if (has(t, 'buồn', 'tưởng nhớ', 'tri ân', 'chia tay')) put('mood', 'Trầm lắng', 'Nội dung xúc động');
      else if (has(t, 'hùng', 'chiến thắng', 'kỷ niệm', 'khai mạc')) put('mood', 'Hào hùng', 'Không khí trang trọng');
      else if (kids || has(t, 'vui', 'ngày hội', 'lễ hội', 'stem')) put('mood', 'Vui tươi', 'Không khí sự kiện, thiếu nhi');
      else if (has(t, 'giới thiệu', 'quảng cáo', 'truyền cảm hứng')) put('mood', 'Truyền cảm hứng', 'Phù hợp video giới thiệu');
      else put('mood', 'Ấm áp', 'Dễ chịu cho đa số nội dung');

      if (has(t, 'tiktok', 'shorts', 'reels')) put('duration', '15–30 giây', 'Độ dài video ngắn');
      else if (song) put('duration', '2–3 phút', 'Độ dài bài hát phổ biến');
      else if (has(t, 'podcast')) put('duration', '10–15 phút', 'Độ dài podcast vừa phải');
      else if (has(t, 'giới thiệu', 'quảng cáo')) put('duration', '30–60 giây', 'Độ dài video giới thiệu');
      else if (!voiceTask) put('duration', '1–2 phút', 'Đủ cho đa số video');

      if (!voiceTask) {
        const mood = out.mood?.value;
        put('tempo', mood === 'Trầm lắng' ? '60–75' : mood === 'Vui tươi' || mood === 'Hào hùng' ? '110–125' : '85–100', 'Nhịp phù hợp cảm xúc đã chọn');
        put('instruments', kids ? 'Ukulele, xylophone, vỗ tay' : out.genre?.value === 'Dân gian Việt Nam' ? 'Đàn tranh, sáo trúc, đàn bầu' : out.genre?.value === 'Cinematic' ? 'Dàn dây, trống trầm, piano' : 'Piano, guitar mộc, bass nhẹ', 'Hợp với phong cách đã chọn');
      }
      if (voiceTask || has(t, 'lời', 'đọc')) put('voice', kids ? 'Nữ miền Bắc, trẻ, ấm' : 'Nữ miền Bắc, trẻ, ấm', 'Giọng rõ, dễ nghe, phổ biến');
      put('platform', song || (!voiceTask && has(t, 'nhạc')) ? 'Suno' : voiceTask ? 'ElevenLabs' : 'Suno', song || !voiceTask ? 'Tạo nhạc có lời và nhạc nền' : 'Chuyên tạo giọng đọc');
      break;
    }
    case 'code': {
      if (has(t, 'google sheets', 'google sheet', 'apps script', 'google form')) put('language', 'Google Apps Script', 'Làm việc với Google Sheets/Forms');
      else if (has(t, 'vba', 'macro')) put('language', 'VBA', 'Tự động hóa trong Excel');
      else if (has(t, 'sql', 'truy vấn', 'cơ sở dữ liệu', 'database')) put('language', 'SQL', 'Làm việc với cơ sở dữ liệu');
      else if (has(t, 'web', 'trang', 'giao diện', 'html', 'react', 'website')) put('language', 'TypeScript', 'Phổ biến cho ứng dụng web');
      else if (has(t, 'android', 'java')) put('language', 'Java', 'Phổ biến cho Android/Java');
      else put('language', 'Python', 'Dễ đọc, nhiều thư viện, phù hợp người mới');
      const lang = out.language?.value;
      if (lang === 'Python') {
        if (has(t, 'excel', 'xlsx', 'csv', 'bảng điểm', 'dữ liệu', 'thống kê')) put('framework', 'pandas, openpyxl', 'Đọc/ghi Excel và xử lý bảng');
        else if (has(t, 'biểu đồ', 'đồ thị')) put('framework', 'matplotlib', 'Vẽ biểu đồ');
        put('env', 'Windows 10/11, Python 3.12', 'Môi trường phổ biến; sửa nếu máy bạn khác');
      } else if (lang === 'TypeScript') {
        put('framework', 'React + Vite', 'Bộ công cụ web phổ biến, nhẹ');
        put('env', 'Node.js 22 LTS, trình duyệt Chrome', 'Phiên bản ổn định hiện hành');
      } else if (lang === 'VBA') put('env', 'Microsoft Excel 365 trên Windows', 'Phổ biến nhất');
      break;
    }
    case 'education': {
      const sc = detectSchool(main);
      put('level', sc.level, 'Nhận ra từ nội dung bạn nhập');
      if (sc.grade) put('grade', `Lớp ${sc.grade}`, 'Nhận ra từ nội dung bạn nhập');
      put('subject', detectSubject(main, sc.level), 'Nhận ra từ tên bài học');
      if (has(t, 'kế hoạch bài dạy', 'hoạt động dạy học', 'phiếu học tập', 'trò chơi', 'giải thích')) {
        const minutes = sc.level === 'Tiểu học' ? 35 : sc.level === 'Mầm non' ? 30 : 45;
        if (sc.level) put('duration', `1 tiết (${minutes} phút)`, `Thời lượng 1 tiết ở ${sc.level}`);
      } else if (has(t, 'ra đề', 'kiểm tra', 'ma trận')) {
        put('duration', sc.level === 'Tiểu học' ? '40 phút' : '45 phút', 'Thời lượng kiểm tra thường gặp; sửa theo kế hoạch của trường');
      }
      if (has(t, 'kế hoạch bài dạy', 'hoạt động dạy học')) {
        if (sc.level === 'Tiểu học') put('form', 'Công văn 2345 (Tiểu học)', 'Khung KHBD dùng cho cấp Tiểu học');
        else if (sc.level === 'THCS' || sc.level === 'THPT') put('form', 'Phụ lục IV – Công văn 5512', 'Khung KHBD dùng cho THCS, THPT');
      }
      if (has(t, 'kế hoạch bài dạy', 'hoạt động dạy học', 'trò chơi', 'trải nghiệm')) put('equipment', 'Máy chiếu hoặc tivi, phiếu học tập, bảng nhóm, bút dạ', 'Thiết bị phổ biến ở lớp học; sửa theo thực tế');
      break;
    }
    case 'research': {
      if (has(t, 'học sinh', 'giáo viên', 'dạy học', 'giáo dục', 'nhà trường')) put('field', 'Khoa học giáo dục', 'Đề tài liên quan dạy học');
      else if (has(t, 'kinh tế', 'doanh nghiệp', 'thị trường')) put('field', 'Kinh tế học', 'Đề tài kinh tế');
      else if (has(t, 'sức khỏe', 'sức khoẻ', 'bệnh', 'y tế')) put('field', 'Y tế công cộng', 'Đề tài sức khỏe');
      if (has(t, 'ảnh hưởng', 'hiệu quả', 'tác động', 'biện pháp', 'nâng cao', 'phát triển năng lực')) put('method', 'Thực nghiệm sư phạm', 'Đề tài đo hiệu quả của một tác động');
      else if (has(t, 'thực trạng', 'khảo sát', 'mức độ')) put('method', 'Định lượng', 'Đề tài mô tả thực trạng qua khảo sát');
      else if (has(t, 'trải nghiệm', 'quan điểm', 'nhận thức', 'trường hợp')) put('method', 'Định tính', 'Đề tài tìm hiểu sâu quan điểm');
      else if (has(t, 'tổng quan')) put('method', 'Tổng quan hệ thống', 'Theo loại nhiệm vụ');
      else put('method', 'Hỗn hợp', 'Kết hợp số liệu và phỏng vấn, an toàn cho đa số đề tài');
      put('citation', has(t, 'kỹ thuật', 'phần mềm', 'thuật toán', 'điện') ? 'IEEE' : has(t, 'y tế', 'bệnh') ? 'Vancouver' : 'APA 7', 'Chuẩn trích dẫn phổ biến của lĩnh vực');
      break;
    }
    case 'office': {
      if (has(t, 'google sheets', 'apps script')) put('app', 'Google Sheets', 'Theo loại nhiệm vụ');
      else put('app', 'Microsoft 365', 'Phiên bản có đủ hàm mới (XLOOKUP, FILTER…)');
      if (has(t, 'excel', 'công thức', 'sheets')) put('separator', 'Dấu phẩy (,)', 'Mặc định khi máy để định dạng tiếng Anh; nếu Excel báo lỗi công thức, đổi sang dấu chấm phẩy');
      if (has(t, 'powerpoint', 'slide', 'trình chiếu')) put('slides', has(t, 'dàn ý') ? '8–10' : '10–12', 'Đủ ý cho bài trình bày 10–15 phút');
      break;
    }
    case 'poster': {
      if (has(t, 'mạng xã hội', 'facebook', 'instagram')) put('size', '1080×1350 (4:5)', 'Tỉ lệ hiển thị tốt nhất trên bảng tin');
      else if (has(t, 'tiktok', 'story', 'reels')) put('size', '1080×1920 (9:16)', 'Màn hình điện thoại dọc');
      else if (has(t, 'banner', 'backdrop', 'phông')) put('size', 'Backdrop 4×2 m', 'Kích thước sân khấu phổ biến; sửa theo thực tế');
      else if (has(t, 'tờ rơi', 'thiệp')) put('size', 'A5 dọc', 'Nhỏ gọn, dễ in');
      else put('size', 'A3 dọc', 'Poster treo tường dễ đọc từ xa');
      if (has(t, 'mầm non', 'tiểu học', 'thiếu nhi', 'trẻ em', 'trung thu', '1/6')) put('style', 'Thiếu nhi vui nhộn', 'Đối tượng là trẻ em');
      else if (has(t, 'tết', 'truyền thống', 'dân gian', 'văn hóa', 'lễ hội')) put('style', 'Truyền thống Việt Nam', 'Chủ đề văn hóa truyền thống');
      else if (has(t, 'stem', 'công nghệ', 'robot', 'tin học', 'chuyển đổi số', 'ai')) put('style', 'Công nghệ', 'Chủ đề công nghệ');
      else if (has(t, 'hội nghị', 'kỷ niệm', 'đại hội', 'tổng kết', '20/11', 'khai giảng')) put('style', 'Trang trọng', 'Sự kiện chính thức');
      else if (has(t, 'infographic')) put('style', 'Phẳng (flat)', 'Infographic dễ đọc với mảng màu phẳng');
      else put('style', 'Hiện đại tối giản', 'Rõ ràng, dễ đọc');
      const st = out.style?.value;
      put('palette', st === 'Thiếu nhi vui nhộn' ? 'Vàng, cam, xanh lá tươi' : st === 'Truyền thống Việt Nam' ? 'Đỏ son, vàng kim, kem' : st === 'Công nghệ' ? 'Xanh dương đậm, xanh ngọc, trắng' : st === 'Trang trọng' ? 'Xanh navy, vàng ánh kim, trắng' : 'Xanh dương, trắng, một màu nhấn cam', 'Phối màu hợp phong cách đã chọn');
      put('tool', 'Canva', 'Gõ chữ tiếng Việt chính xác, có sẵn mẫu');
      const headline = main.trim().replace(/^(poster|infographic|banner|backdrop|tờ rơi|thiệp mời|ấn phẩm)\s*/i, '').split(/[\n.;]/)[0]?.trim();
      if (headline && headline.length <= 80) put('headline', headline.toUpperCase(), 'Lấy từ chủ đề bạn nhập; sửa nếu muốn');
      break;
    }
    // Hành chính: mọi mục đều là thông tin thực tế (cơ quan, nơi nhận, căn cứ, người ký) → không gợi ý.
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Ảnh                                                                 */
/* ------------------------------------------------------------------ */

type ImgKey = keyof ImageSpec;
export type ImageSuggestions = Partial<Record<ImgKey, Suggestion>>;

export function suggestImage(spec: ImageSpec): ImageSuggestions {
  const t = lower([spec.subject, spec.setting, spec.action, spec.identity, spec.style, spec.extra].join(' '));
  if (!t.trim()) return {};
  const o: ImageSuggestions = {};
  const put = (k: ImgKey, v: string, r: string) => {
    o[k] = S(v, r);
  };
  const styleText = lower(spec.style);
  const kids = has(t, 'thiếu nhi', 'sách giáo khoa', 'truyện tranh', 'mầm non', 'minh họa cho bé');
  const illus = kids || has(t, 'minh họa', 'hoạt hình', 'anime', 'chibi', 'vector', 'icon', 'sticker') || has(styleText, 'hoạt hình', 'minh họa', 'anime', 'chibi', 'tranh', 'flat', 'line art', 'pixel');
  const product = has(t, 'sản phẩm', 'chai', 'hộp', 'món ăn', 'đồ ăn', 'mỹ phẩm', 'đồ uống', 'bánh', 'cốc', 'giày', 'túi');
  const landscape = has(t, 'phong cảnh', 'núi', 'biển', 'ruộng', 'đồng lúa', 'làng', 'thành phố', 'sông', 'thác', 'rừng', 'toàn cảnh', 'bầu trời');
  const person = has(t, 'người', 'cô giáo', 'thầy giáo', 'giáo viên', 'học sinh', 'em bé', 'bé', 'cậu bé', 'cô bé', 'ông', 'bà', 'chân dung', 'cô gái', 'chàng trai', 'bác sĩ', 'nông dân', 'công nhân', 'mẹ', 'bố');
  const edu = has(t, 'khoa học', 'sơ đồ', 'giải phẫu', 'cấu tạo', 'chu trình', 'thí nghiệm');

  if (edu && !person) {
    put('style', 'Ảnh khoa học – giáo dục', 'Hình minh họa kiến thức cần rõ ràng, chính xác');
    put('composition', 'Chủ thể ở giữa, đối xứng', 'Dễ quan sát chi tiết');
    put('angle', 'Ngang tầm mắt', 'Không méo hình');
    put('light', 'Ánh sáng khuếch tán', 'Không đổ bóng gắt');
    put('color', 'Rực rỡ, bão hòa', 'Phân biệt rõ các bộ phận');
    put('realism', 'Bán chân thực', 'Vừa rõ vừa dễ hiểu');
    put('aspect', '4:3', 'Hợp trình chiếu, in phiếu học tập');
  } else if (illus) {
    put('style', kids ? 'Minh họa sách thiếu nhi' : 'Minh họa phẳng (flat)', kids ? 'Đối tượng là trẻ em' : 'Hợp nội dung minh họa');
    put('composition', 'Chủ thể ở giữa, đối xứng', 'Chủ thể nổi bật, dễ nhận ra');
    put('distance', 'Trung cảnh', 'Thấy rõ nhân vật và hoạt động');
    put('angle', 'Ngang tầm mắt', 'Góc nhìn thân thiện');
    put('light', 'Ánh sáng tự nhiên mềm', 'Màu sắc dịu, dễ nhìn');
    put('color', kids ? 'Pastel' : 'Rực rỡ, bão hòa', kids ? 'Dịu mắt, hợp trẻ em' : 'Nổi bật');
    put('mood', 'Vui tươi', 'Hợp hình minh họa');
    put('realism', 'Cách điệu', 'Phong cách minh họa');
    put('aspect', '4:3', 'Hợp sách, phiếu học tập, trình chiếu');
  } else if (product) {
    put('style', 'Ảnh sản phẩm thương mại', 'Chủ thể là sản phẩm');
    put('composition', 'Chủ thể ở giữa, đối xứng', 'Sản phẩm là tâm điểm');
    put('distance', 'Cận cảnh', 'Thấy rõ chất liệu sản phẩm');
    put('angle', 'Ngang tầm mắt', 'Thể hiện đúng hình dáng');
    put('lens', 'Tiêu chuẩn', 'Ít méo hình');
    put('focal', '85mm', 'Tỉ lệ sản phẩm tự nhiên');
    put('aperture', 'f/5.6', 'Sản phẩm rõ nét toàn bộ');
    put('dof', 'Trung bình', 'Nền mờ nhẹ, sản phẩm sắc nét');
    put('light', 'Đèn studio 3 điểm', 'Ánh sáng sản phẩm chuyên nghiệp');
    put('realism', 'Siêu chân thực', 'Ảnh thương mại cần chi tiết');
    put('aspect', '1:1', 'Hợp sàn thương mại điện tử, mạng xã hội');
  } else if (landscape && !person) {
    put('style', 'Ảnh chụp chân thực', 'Ảnh phong cảnh');
    put('composition', 'Tiền cảnh – hậu cảnh nhiều lớp', 'Tạo chiều sâu cho phong cảnh');
    put('distance', 'Toàn cảnh', 'Thấy được không gian');
    put('angle', 'Ngang tầm mắt', 'Góc nhìn tự nhiên');
    put('lens', 'Góc rộng', 'Bao quát cảnh');
    put('focal', '24mm', 'Tiêu cự phong cảnh phổ biến');
    put('aperture', 'f/8', 'Rõ nét từ gần đến xa');
    put('dof', 'Sâu – rõ toàn cảnh', 'Phong cảnh cần rõ toàn bộ');
    put('time', 'Hoàng hôn', 'Ánh sáng đẹp nhất trong ngày');
    put('light', 'Giờ vàng', 'Màu ấm, bóng đổ mềm');
    put('mood', 'Bình yên', 'Hợp phong cảnh');
    put('realism', 'Chân thực', 'Ảnh phong cảnh');
    put('aspect', '16:9', 'Khung ngang cho phong cảnh');
  } else {
    // Mặc định: ảnh có người hoặc chủ thể chung
    put('style', 'Ảnh chụp chân thực', 'Mặc định tự nhiên, dễ dùng');
    put('composition', 'Quy tắc một phần ba', 'Bố cục cân đối, tự nhiên');
    put('distance', person ? 'Cận trung (ngang ngực)' : 'Trung cảnh', person ? 'Thấy rõ khuôn mặt và cử chỉ' : 'Thấy chủ thể và bối cảnh');
    put('angle', 'Ngang tầm mắt', 'Góc nhìn tự nhiên, không méo');
    put('lens', 'Tiêu chuẩn', 'Ít méo hình');
    put('focal', person ? '85mm' : '50mm', person ? 'Tiêu cự chân dung chuẩn' : 'Gần với mắt người');
    put('aperture', person ? 'f/1.8' : 'f/4', person ? 'Xóa phông nhẹ, chủ thể nổi bật' : 'Cân bằng độ nét');
    put('dof', person ? 'Nông – xóa phông mạnh' : 'Trung bình', person ? 'Tách người khỏi nền' : 'Rõ chủ thể, nền mờ nhẹ');
    put('light', 'Ánh sáng tự nhiên mềm', 'Da và màu sắc tự nhiên');
    if (person) put('expression', 'Mỉm cười', 'Biểu cảm thân thiện');
    put('mood', has(t, 'lớp học', 'trường', 'gia đình') ? 'Ấm cúng' : 'Bình yên', 'Không khí dễ chịu');
    put('color', 'Ấm áp', 'Màu dễ chịu');
    put('realism', 'Chân thực', 'Ảnh chụp tự nhiên');
    put('aspect', person ? '4:5' : '3:2', person ? 'Khung dọc hợp chân dung, mạng xã hội' : 'Tỉ lệ ảnh chụp tiêu chuẩn');
  }
  put('resolution', 'Độ chi tiết cao', 'Sắc nét mà không làm câu lệnh quá dài');
  // Không ghi đè phong cách người dùng đã chọn
  if (spec.style.trim()) delete o.style;
  return o;
}

/* ------------------------------------------------------------------ */
/* Video                                                               */
/* ------------------------------------------------------------------ */

type VidKey = keyof VideoSpec;
export type VideoSuggestions = Partial<Record<VidKey, Suggestion>>;

export function suggestVideo(spec: VideoSpec): VideoSuggestions {
  const t = lower([spec.type, spec.idea, spec.topic, spec.firstFrame, spec.setting, spec.action].join(' '));
  if (!normalize([spec.idea, spec.firstFrame, spec.topic].join(' ')).trim()) return {};
  const o: VideoSuggestions = {};
  const put = (k: VidKey, v: string, r: string) => {
    o[k] = S(v, r);
  };
  const short = has(t, 'tiktok', 'shorts', 'reels');
  const kids = has(t, 'thiếu nhi', 'mầm non', 'tiểu học', 'trẻ em', 'hoạt hình');
  const ad = has(t, 'quảng cáo', 'sản phẩm', 'giới thiệu');
  const edu = has(t, 'giáo dục', 'bài học', 'học sinh', 'thí nghiệm', 'thuyết trình');
  const cine = has(t, 'điện ảnh', 'phim ngắn', 'trailer');

  if (has(t, 'hoạt hình') || kids) put('style', 'Hoạt hình 3D', 'Hợp nội dung thiếu nhi, hoạt hình');
  else if (cine) put('style', 'Điện ảnh', 'Theo loại video');
  else if (ad) put('style', 'Ảnh sản phẩm thương mại', 'Video giới thiệu sản phẩm');
  else put('style', 'Ảnh chụp chân thực', 'Tự nhiên, dễ dùng');

  if (short) put('aspect', '9:16', 'Màn hình điện thoại dọc');
  if (has(t, 'flycam', 'toàn cảnh', 'phong cảnh', 'thành phố')) put('cameraMove', 'Flycam từ trên cao', 'Cảnh rộng');
  else if (ad) put('cameraMove', 'Xoay quanh (orbit)', 'Thể hiện sản phẩm nhiều góc');
  else if (has(t, 'chạy', 'đi', 'di chuyển')) put('cameraMove', 'Bám theo (tracking)', 'Nhân vật đang di chuyển');
  else put('cameraMove', 'Đẩy máy vào chậm (dolly in)', 'Chuyển động nhẹ, ít lỗi hình nhất');
  put('cameraAngle', 'Ngang tầm mắt', 'Góc nhìn tự nhiên');
  put('light', cine ? 'Tương phản mạnh (chiaroscuro)' : has(t, 'đêm') ? 'Ánh sáng ban đêm thành phố' : 'Ánh sáng tự nhiên mềm', cine ? 'Chất điện ảnh' : 'Tự nhiên, ổn định giữa các khung hình');
  put('pacing', short || ad ? 'Nhanh, dồn dập' : edu ? 'Vừa phải' : 'Chậm, thư thái', short || ad ? 'Giữ chân người xem video ngắn' : 'Dễ theo dõi');
  if (Number(spec.sceneCount) > 1) put('transition', short ? 'Lia nhanh chuyển cảnh (whip pan)' : 'Cắt thẳng', 'Chuyển cảnh gọn, ít lỗi');
  put('music', kids ? 'Nhạc thiếu nhi vui tươi, nhẹ' : ad ? 'Nhạc nền hiện đại, nhịp vừa' : cine ? 'Nhạc dàn dây trầm, cao trào nhẹ' : 'Nhạc nền piano nhẹ', 'Hợp nội dung, không lấn át lời');
  put('ambience', has(t, 'lớp học', 'trường') ? 'Tiếng lớp học nhẹ' : has(t, 'biển') ? 'Tiếng sóng biển' : has(t, 'rừng', 'làng', 'quê') ? 'Tiếng chim, gió nhẹ' : 'Âm thanh môi trường tự nhiên, nhỏ', 'Tăng cảm giác thật');
  if (spec.dialogue.trim() && spec.language !== 'Không lời') {
    put('voice', kids ? 'Giọng nữ trẻ, ấm, vui' : 'Giọng nữ trẻ, rõ ràng, ấm', 'Dễ nghe với đa số người xem');
    put('region', 'Miền Bắc (Hà Nội)', 'Giọng phổ thông; đổi nếu muốn giọng địa phương');
  }
  // Ảnh → video: giữ nguyên phong cách của ảnh gốc
  if (spec.type === 'Image to Video') delete o.style;
  return o;
}

/** Ghép gợi ý vào những mục đang trống (không ghi đè dữ liệu người dùng). */
export function fillEmpty<T extends object>(values: T, sugg: Partial<Record<keyof T, Suggestion>>): T {
  const out = { ...values } as Record<string, unknown>;
  for (const [k, s] of Object.entries(sugg) as [string, Suggestion | undefined][]) {
    if (!s) continue;
    const cur = out[k];
    if (cur === undefined || cur === null || (typeof cur === 'string' && !cur.trim())) out[k] = s.value;
  }
  return out as T;
}
