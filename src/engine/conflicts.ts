import type { Conflict, StyleOption } from '../types';
import { normalize } from '../lib/text';

interface Rule {
  id: string;
  a: RegExp;
  b: RegExp;
  message: string;
  suggestion: string;
  severity?: 'warning' | 'error';
}

// Quy tắc phát hiện yêu cầu mâu thuẫn (áp dụng trên văn bản đã bỏ dấu)
const RULES: Rule[] = [
  { id: 'short-vs-detailed', a: /ngan gon|tom tat|toi da \d+ (tu|chu|cau)|duoi \d+ tu/, b: /chi tiet|day du|chuyen sau|toan dien|cang dai cang tot/, message: 'Yêu cầu vừa "ngắn gọn" vừa "chi tiết/chuyên sâu".', suggestion: 'Chọn một ưu tiên, hoặc nêu rõ: "Tóm tắt ngắn gọn, sau đó phụ lục chi tiết".' },
  { id: 'creative-vs-strict', a: /sang tao|tu do sang tac|bay bong/, b: /khong suy dien|giu nguyen noi ham|khong tu y them bot|chinh xac tuyet doi/, message: 'Yêu cầu "sáng tạo" mâu thuẫn với "không suy diễn / giữ nguyên nội hàm".', suggestion: 'Chỉ rõ phần nào được sáng tạo (cách diễn đạt) và phần nào phải giữ nguyên (nội dung, số liệu).' },
  { id: 'formal-vs-humor', a: /trang trong|hanh chinh|nghiem tuc/, b: /hai huoc|vui nhon|teen|tieng long|meme/, message: 'Văn phong "trang trọng/hành chính" mâu thuẫn với "hài hước/vui nhộn".', suggestion: 'Xác định một văn phong chủ đạo theo đối tượng nhận.' },
  { id: 'night-vs-sun', a: /ban dem|nua dem|dem khuya|night/, b: /nang gat|anh nang ban trua|giua trua|mat troi chieu thang|midday sun/, message: 'Thời gian "ban đêm" mâu thuẫn với ánh sáng "nắng gắt/giữa trưa".', suggestion: 'Chọn một thời điểm; nếu cần ánh sáng mạnh ban đêm hãy dùng đèn đường, đèn neon.' },
  { id: 'real-vs-cartoon', a: /chan thuc|photorealistic|anh chup that|nhu that/, b: /hoat hinh|anime|chibi|cartoon|tranh ve tay/, message: 'Phong cách "chân thực" mâu thuẫn với "hoạt hình/anime".', suggestion: 'Chọn một phong cách, hoặc mô tả rõ "hoạt hình 3D có ánh sáng chân thực".' },
  { id: 'notable-vs-table', a: /khong dung bang|khong ke bang/, b: /dang bang|lap bang|trinh bay bang/, message: 'Vừa yêu cầu "không dùng bảng" vừa yêu cầu "trình bày dạng bảng".', suggestion: 'Bỏ một trong hai yêu cầu.', severity: 'error' },
  { id: 'nodata-vs-stats', a: /khong tu tao so lieu|khong bia so lieu/, b: /them so lieu minh hoa|tu dua ra so lieu|gia dinh so lieu/, message: 'Yêu cầu "không tự tạo số liệu" nhưng lại yêu cầu "đưa ra số liệu minh họa".', suggestion: 'Cho phép số liệu giả định nhưng phải ghi rõ [GIẢ ĐỊNH], hoặc yêu cầu người dùng cung cấp số liệu.' },
  { id: 'vertical-vs-horizontal', a: /9:16|man hinh doc|tiktok|reels|shorts/, b: /16:9|man hinh ngang|youtube ngang|dien anh ngang/, message: 'Tỉ lệ màn hình dọc (9:16) mâu thuẫn với màn hình ngang (16:9).', suggestion: 'Chọn một tỉ lệ khung hình duy nhất cho sản phẩm.' },
  { id: 'english-vs-vietnamese', a: /chi viet bang tieng anh|toan bo bang tieng anh/, b: /chi viet bang tieng viet|toan bo bang tieng viet/, message: 'Yêu cầu ngôn ngữ đầu ra mâu thuẫn.', suggestion: 'Chọn một ngôn ngữ hoặc yêu cầu song ngữ.', severity: 'error' },
  { id: 'kids-vs-academic', a: /hoc sinh tieu hoc|tre em|mam non|lop [1-3]\b/, b: /hoc thuat|thuat ngu chuyen nganh|chuyen sau hoc thuat/, message: 'Đối tượng trẻ nhỏ nhưng yêu cầu văn phong học thuật chuyên sâu.', suggestion: 'Dùng ngôn ngữ đơn giản phù hợp lứa tuổi.' },
  { id: 'quick-vs-full', a: /lam nhanh|tra loi ngay|chi can ket qua/, b: /giai thich tung buoc|phan tich ky|trinh bay qua trinh/, message: 'Yêu cầu "chỉ cần kết quả" mâu thuẫn với "giải thích từng bước".', suggestion: 'Nêu rõ: "Đưa kết quả trước, giải thích ngắn sau".' },
];

const STYLE_CONFLICTS: [StyleOption, StyleOption, string][] = [
  ['concise', 'detailed', 'Tùy chọn "Ngắn gọn" và "Chi tiết" cùng được chọn.'],
  ['concise', 'deep', 'Tùy chọn "Ngắn gọn" và "Chuyên sâu" cùng được chọn.'],
  ['creative', 'precise', 'Tùy chọn "Sáng tạo" và "Chính xác" có thể mâu thuẫn — cần chỉ rõ phạm vi sáng tạo.'],
  ['creative', 'administrative', 'Tùy chọn "Sáng tạo" và "Hành chính" khó đi cùng nhau trong văn bản chính thức.'],
  ['academic', 'persuasive', 'Văn phong "Học thuật" và "Thuyết phục" cần cân bằng: lập luận phải dựa trên bằng chứng.'],
];

export function detectConflicts(text: string, styles: StyleOption[] = []): Conflict[] {
  const n = normalize(text);
  const out: Conflict[] = [];
  for (const r of RULES) {
    if (r.a.test(n) && r.b.test(n)) {
      out.push({ id: r.id, message: r.message, suggestion: r.suggestion, severity: r.severity ?? 'warning' });
    }
  }
  for (const [a, b, msg] of STYLE_CONFLICTS) {
    if (styles.includes(a) && styles.includes(b)) {
      out.push({ id: `style-${a}-${b}`, message: msg, suggestion: 'Bỏ chọn một tùy chọn hoặc ghi rõ ưu tiên trong phần Ràng buộc.', severity: 'warning' });
    }
  }
  // Số từ tối đa quá thấp so với yêu cầu chuyên sâu
  const maxWords = n.match(/(?:toi da|khong qua|duoi)\s*(\d+)\s*(?:tu|chu)/);
  if (maxWords && Number(maxWords[1]) < 150 && (styles.includes('deep') || /chuyen sau|phan tich toan dien/.test(n))) {
    out.push({ id: 'len-too-short', message: `Giới hạn ${maxWords[1]} từ quá ngắn cho yêu cầu phân tích chuyên sâu.`, suggestion: 'Tăng giới hạn độ dài hoặc giảm phạm vi phân tích.', severity: 'warning' });
  }
  return out;
}
