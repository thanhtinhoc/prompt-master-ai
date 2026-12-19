import type { CriterionResult, ScoreResult } from '../types';
import { detectConflicts } from './conflicts';
import { dedupeLines, normalize, wordCount } from '../lib/text';

/**
 * Chấm điểm prompt theo QUY TẮC CỤC BỘ (không phải đánh giá ngữ nghĩa bằng AI).
 * Độ dài không được cộng điểm trực tiếp; prompt quá dài còn bị trừ ở tiêu chí khả thi/tối ưu.
 */

interface Check {
  id: string;
  label: string;
  max: number;
  /** Trả về tỉ lệ đạt 0..1 và mô tả */
  test: (ctx: Ctx) => { ratio: number; detail: string };
  suggestion: string;
  fixSnippet: string;
}

interface Ctx {
  raw: string;
  n: string;
  words: number;
  lines: string[];
}

const count = (n: string, re: RegExp) => (n.match(re) || []).length;
const any = (n: string, res: RegExp[]) => res.filter((r) => r.test(n)).length;

const GENERAL: Check[] = [
  {
    id: 'goal', label: 'Mục tiêu rõ ràng', max: 15,
    test: ({ n }) => {
      const hits = any(n, [/muc tieu|muc dich/, /\bnham\b|\bde (giup|dat|co the|phuc vu)/, /ket qua (mong muon|can dat)|san pham cuoi/]);
      return { ratio: Math.min(1, hits / 2), detail: hits ? `Tìm thấy ${hits} dấu hiệu nêu mục tiêu.` : 'Chưa nêu mục tiêu/kết quả mong muốn.' };
    },
    suggestion: 'Nêu rõ mục tiêu và kết quả cuối cùng bạn cần đạt được.',
    fixSnippet: '## MỤC TIÊU\nKết quả cần đạt: [mô tả sản phẩm cuối cùng], nhằm [mục đích sử dụng].',
  },
  {
    id: 'context', label: 'Bối cảnh đầy đủ', max: 10,
    test: ({ n }) => {
      const hits = any(n, [/boi canh|hoan canh|tinh huong/, /toi la|chung toi la|don vi (toi|cua toi)|hien nay|hien tai/, /vai tro|ban la/]);
      return { ratio: Math.min(1, hits / 2), detail: hits >= 2 ? 'Có thông tin bối cảnh và vai trò.' : hits ? 'Bối cảnh còn sơ sài.' : 'Chưa có bối cảnh.' };
    },
    suggestion: 'Bổ sung vai trò của AI và hoàn cảnh: bạn là ai, đang làm gì, vì sao cần kết quả này.',
    fixSnippet: '## VAI TRÒ\nBạn là [chuyên gia lĩnh vực].\n\n## BỐI CẢNH\nTôi là [vị trí công việc] tại [đơn vị]. Hiện nay [tình huống cần giải quyết].',
  },
  {
    id: 'task', label: 'Nhiệm vụ cụ thể', max: 15,
    test: ({ n, lines }) => {
      const verbs = count(n, /\b(hay|viet|soan|tao|lap|xay dung|phan tich|tom tat|danh gia|thiet ke|de xuat|liet ke|ra soat|tham dinh|so sanh|tong hop|giai thich|kiem tra)\b/g);
      const steps = lines.filter((l) => /^\s*(\d+[.)]|[-*•])\s+/.test(l)).length;
      const r = Math.min(1, verbs / 3) * 0.6 + Math.min(1, steps / 3) * 0.4;
      return { ratio: r, detail: `${verbs} động từ hành động, ${steps} bước/ý liệt kê.` };
    },
    suggestion: 'Chia nhiệm vụ thành các bước đánh số với động từ hành động cụ thể (soạn, phân tích, liệt kê…).',
    fixSnippet: '## NHIỆM VỤ\n1. [Bước 1: động từ + đối tượng cụ thể]\n2. [Bước 2]\n3. [Bước 3]',
  },
  {
    id: 'input', label: 'Dữ liệu đầu vào', max: 10,
    test: ({ n, raw }) => {
      const hits = any(n, [/du lieu|tai lieu|dau vao|thong tin sau|noi dung sau|duoi day|dinh kem|van ban goc/, /:\s*\S/]) + (/"""|```|«|“/.test(raw) ? 1 : 0);
      return { ratio: Math.min(1, hits / 2), detail: hits >= 2 ? 'Có cung cấp/chỉ rõ dữ liệu đầu vào.' : 'Chưa rõ AI làm việc trên dữ liệu nào.' };
    },
    suggestion: 'Cung cấp dữ liệu, tài liệu gốc hoặc thông tin cụ thể, đặt trong dấu """ để tách biệt.',
    fixSnippet: '## DỮ LIỆU ĐẦU VÀO\n"""\n[Dán tài liệu, số liệu hoặc thông tin gốc tại đây]\n"""',
  },
  {
    id: 'constraints', label: 'Ràng buộc', max: 10,
    test: ({ n }) => {
      const hits = count(n, /\b(khong (duoc|tu|dung|qua|vuot)|chi (dung|su dung|tra ve)|toi da|toi thieu|bat buoc|phai)\b/g) + count(n, /\d+\s*(tu|chu|trang|cau|slide|giay|phut|dong)\b/g);
      return { ratio: Math.min(1, hits / 4), detail: `${hits} ràng buộc được phát hiện.` };
    },
    suggestion: 'Thêm ràng buộc đo lường được: độ dài, phạm vi, điều bắt buộc, điều không được làm.',
    fixSnippet: '## RÀNG BUỘC\n- Độ dài tối đa: [số từ/trang].\n- Chỉ sử dụng thông tin được cung cấp.\n- Không tự tạo số liệu, căn cứ pháp lý.',
  },
  {
    id: 'output', label: 'Định dạng đầu ra', max: 10,
    test: ({ n }) => {
      const hits = any(n, [/dinh dang|trinh bay|dau ra|output/, /\bbang\b|markdown|json|gach dau dong|de muc|khoi ma|docx|excel|so thu tu/]);
      return { ratio: hits / 2, detail: hits === 2 ? 'Định dạng đầu ra rõ ràng.' : hits ? 'Có nhắc tới định dạng nhưng chưa cụ thể.' : 'Chưa quy định định dạng đầu ra.' };
    },
    suggestion: 'Chỉ rõ cách trình bày kết quả: bảng, đề mục, JSON, số phần, độ dài từng phần.',
    fixSnippet: '## ĐỊNH DẠNG ĐẦU RA\nTrình bày theo [cấu trúc/đề mục], dùng [bảng/gạch đầu dòng] cho [phần nào].',
  },
  {
    id: 'consistency', label: 'Tính nhất quán', max: 10,
    test: (ctx) => {
      const conflicts = detectConflicts(ctx.raw).length;
      const dup = dedupeLines(ctx.lines.filter((l) => l.trim().length > 12)).removed;
      const r = Math.max(0, 1 - conflicts * 0.4 - dup * 0.15);
      return { ratio: r, detail: conflicts || dup ? `${conflicts} mâu thuẫn, ${dup} dòng trùng lặp.` : 'Không phát hiện mâu thuẫn hay trùng lặp.' };
    },
    suggestion: 'Loại bỏ yêu cầu mâu thuẫn và câu trùng lặp.',
    fixSnippet: '',
  },
  {
    id: 'verify', label: 'Khả năng kiểm chứng', max: 10,
    test: ({ n }) => {
      const hits = any(n, [/nguon|trich dan|can cu/, /kiem chung|kiem tra lai|doi chieu|tu ra soat|tu kiem tra/, /khong bia|khong tu tao|can bo sung|gia dinh|khong chac chan/]);
      return { ratio: Math.min(1, hits / 2), detail: hits ? `${hits}/3 nhóm yêu cầu kiểm chứng.` : 'Chưa yêu cầu kiểm chứng hay nêu nguồn.' };
    },
    suggestion: 'Yêu cầu AI nêu nguồn, đánh dấu thông tin chưa chắc chắn và tự rà soát.',
    fixSnippet: '## YÊU CẦU KIỂM CHỨNG\n- Không bịa số liệu, nguồn; đánh dấu [CẦN KIỂM CHỨNG] với thông tin chưa chắc chắn.\n- Tự rà soát trước khi trả lời.',
  },
  {
    id: 'feasible', label: 'Tính khả thi', max: 5,
    test: ({ n, words }) => {
      const tasks = count(n, /\b(va|dong thoi|ngoai ra|them nua)\b/g);
      let r = 1;
      const issues: string[] = [];
      if (words > 2500) { r -= 0.5; issues.push('prompt quá dài'); }
      if (tasks > 25) { r -= 0.3; issues.push('quá nhiều yêu cầu gộp'); }
      if (/100%|tuyet doi khong sai|hoan hao/.test(n)) { r -= 0.3; issues.push('đòi hỏi tuyệt đối khó đáp ứng'); }
      if (words < 8) { r -= 0.6; issues.push('quá ngắn để thực hiện'); }
      return { ratio: Math.max(0, r), detail: issues.length ? `Lưu ý: ${issues.join(', ')}.` : 'Khối lượng yêu cầu hợp lý.' };
    },
    suggestion: 'Chia nhỏ yêu cầu quá lớn; tránh đòi hỏi "100%" hay "hoàn hảo".',
    fixSnippet: '',
  },
  {
    id: 'optimal', label: 'Mức độ tối ưu', max: 5,
    test: ({ n, words }) => {
      const vague = count(n, /\b(hay hay|that hay|that dep|tot nhat co the|gi do|cai gi do|kieu kieu|v\.v|vv)\b/g);
      let r = 1 - Math.min(0.6, vague * 0.2);
      if (words > 1500) r -= 0.3;
      if (!/\b(ban la|vai tro)\b/.test(n)) r -= 0.3;
      return { ratio: Math.max(0, r), detail: vague ? `${vague} cụm từ mơ hồ.` : 'Diễn đạt rõ ràng.' };
    },
    suggestion: 'Thay từ mơ hồ ("hay", "đẹp", "tốt nhất có thể") bằng tiêu chí cụ thể; nêu vai trò chuyên gia.',
    fixSnippet: '## TIÊU CHÍ CHẤT LƯỢNG\n- [Tiêu chí đo lường được 1]\n- [Tiêu chí 2]',
  },
];

const IMAGE: Check[] = [
  { id: 'subject', label: 'Chủ thể rõ ràng', max: 15, test: ({ words, n }) => ({ ratio: Math.min(1, words / 25) * (/(nguoi|co gai|chang trai|em be|meo|cho|xe|ngoi nha|san pham|man|woman|girl|boy|cat|dog|product|character|nhan vat)/.test(n) ? 1 : 0.6), detail: 'Đánh giá theo mức mô tả chủ thể.' }), suggestion: 'Mô tả chủ thể chính cụ thể: ai/cái gì, đặc điểm nhận dạng.', fixSnippet: 'Chủ thể: [ai/cái gì], [đặc điểm nhận dạng], [trang phục].' },
  { id: 'scene', label: 'Bối cảnh', max: 10, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/boi canh|background|trong |tai |o |setting/, /ban ngay|ban dem|hoang hon|binh minh|sunset|night|morning|thoi tiet|mua|nang/]) / 2), detail: 'Bối cảnh và thời gian.' }), suggestion: 'Thêm bối cảnh, thời gian, thời tiết.', fixSnippet: 'Bối cảnh: [địa điểm], [thời gian], [thời tiết].' },
  { id: 'action', label: 'Hành động/tư thế/biểu cảm', max: 10, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/tu the|dang |pose|standing|sitting|walking/, /bieu cam|mim cuoi|smil|expression|cuoi/]) / 2), detail: 'Tư thế và biểu cảm.' }), suggestion: 'Mô tả tư thế, hành động, biểu cảm.', fixSnippet: 'Hành động: [đang làm gì], biểu cảm [cảm xúc].' },
  { id: 'style', label: 'Phong cách', max: 10, test: ({ n }) => ({ ratio: any(n, [/phong cach|style|chan thuc|photoreal|anime|hoat hinh|3d|mau nuoc|son dau|cinematic|dien anh|illustration/]) ? 1 : 0, detail: 'Phong cách nghệ thuật.' }), suggestion: 'Chọn phong cách nghệ thuật cụ thể.', fixSnippet: 'Phong cách: [chân thực/điện ảnh/minh họa…].' },
  { id: 'composition', label: 'Bố cục & góc máy', max: 15, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/bo cuc|composition|rule of thirds|1\/3|doi xung|centered/, /goc may|camera|angle|eye level|low angle|high angle|top.down|toan canh|can canh|close.up|wide shot|medium shot/, /ong kinh|lens|mm\b|f\/\d|khau do|do sau truong anh|bokeh/]) / 2), detail: 'Bố cục, góc máy, ống kính.' }), suggestion: 'Thêm bố cục, góc máy, ống kính.', fixSnippet: 'Bố cục: [quy tắc 1/3], góc máy [ngang tầm mắt], ống kính [50mm, f/1.8].' },
  { id: 'light', label: 'Ánh sáng & màu sắc', max: 15, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/anh sang|light|lighting|golden hour|backlight|ngươc sang|nguoc sang|den/, /mau sac|bang mau|palette|tone|color|am ap|lanh/]) / 2), detail: 'Ánh sáng và bảng màu.' }), suggestion: 'Mô tả ánh sáng và tông màu.', fixSnippet: 'Ánh sáng: [hướng, chất lượng]; tông màu: [ấm/lạnh, màu chủ đạo].' },
  { id: 'ratio', label: 'Tỉ lệ & chất lượng', max: 10, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/\d+:\d+|--ar|ti le/, /4k|8k|hd|do phan giai|chi tiet cao|high detail|sac net/]) / 2), detail: 'Tỉ lệ khung hình, độ phân giải.' }), suggestion: 'Chỉ rõ tỉ lệ khung hình và mức chi tiết.', fixSnippet: 'Tỉ lệ khung hình: [16:9]; độ chi tiết cao, sắc nét.' },
  { id: 'negative', label: 'Negative Prompt', max: 10, test: ({ n }) => ({ ratio: /negative|--no|tranh|khong co|loai bo|exclude/.test(n) ? 1 : 0, detail: 'Có/không có phần loại trừ.' }), suggestion: 'Thêm Negative Prompt (với nền tảng hỗ trợ).', fixSnippet: 'Negative Prompt: méo mặt, thừa ngón tay, chữ sai chính tả, mờ nhòe, watermark.' },
  { id: 'consistency', label: 'Tính nhất quán', max: 5, test: (ctx) => { const c = detectConflicts(ctx.raw).length; return { ratio: Math.max(0, 1 - c * 0.5), detail: c ? `${c} mâu thuẫn.` : 'Không mâu thuẫn.' }; }, suggestion: 'Loại bỏ mô tả mâu thuẫn.', fixSnippet: '' },
];

const VIDEO: Check[] = [
  { id: 'idea', label: 'Ý tưởng & mục tiêu', max: 10, test: ({ words }) => ({ ratio: Math.min(1, words / 30), detail: 'Mức mô tả ý tưởng.' }), suggestion: 'Nêu thông điệp chính của video.', fixSnippet: 'Thông điệp: [điều người xem cần nhớ].' },
  { id: 'characters', label: 'Nhân vật cố định', max: 15, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/nhan vat|character|nv\d\d/, /khuon mat|toc|trang phuc|ao|vay|hair|outfit|wearing/, /tuoi|age|years old/]) / 3), detail: 'Mô tả nhận dạng nhân vật.' }), suggestion: 'Mô tả đầy đủ đặc điểm cố định của nhân vật trong MỖI cảnh.', fixSnippet: 'Nhân vật: [tên], [tuổi], [khuôn mặt], [tóc], [trang phục].' },
  { id: 'action', label: 'Hành động', max: 15, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/hanh dong|dang |action|walk|run|turn/, /chuyen dong|move|di chuyen/]) / 2), detail: 'Hành động và chuyển động nhân vật.' }), suggestion: 'Mô tả hành động theo trình tự thời gian.', fixSnippet: 'Hành động: [bắt đầu] → [diễn biến] → [kết thúc].' },
  { id: 'camera', label: 'Góc máy & chuyển động camera', max: 15, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/goc may|camera|shot|can canh|toan canh|trung canh/, /dolly|pan|tilt|tracking|zoom|lia|day may|keo may|orbit|crane|static|co dinh/]) / 2), detail: 'Góc máy và chuyển động.' }), suggestion: 'Thêm góc máy và chuyển động camera.', fixSnippet: 'Camera: [trung cảnh], [dolly-in chậm].' },
  { id: 'duration', label: 'Thời lượng & tỉ lệ', max: 10, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/\d+\s*(giay|s|seconds|phut)\b/, /\d+:\d+|ti le|aspect/]) / 2), detail: 'Thời lượng, tỉ lệ màn hình.' }), suggestion: 'Ghi rõ thời lượng và tỉ lệ màn hình.', fixSnippet: 'Thời lượng: [8 giây]; tỉ lệ: [16:9].' },
  { id: 'light', label: 'Ánh sáng & phong cách', max: 10, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/anh sang|light|lighting/, /phong cach|style|cinematic|dien anh|hoat hinh|anime/]) / 2), detail: 'Ánh sáng và phong cách.' }), suggestion: 'Mô tả ánh sáng và phong cách hình ảnh.', fixSnippet: 'Ánh sáng: [...]; phong cách: [...].' },
  { id: 'audio', label: 'Âm thanh & lời thoại', max: 10, test: ({ n }) => ({ ratio: Math.min(1, any(n, [/am thanh|audio|sound|nhac|music|tieng/, /loi thoai|dialogue|says|noi:|thuyet minh|voice/]) / 2), detail: 'Âm thanh, lời thoại.' }), suggestion: 'Thêm âm thanh môi trường, nhạc nền, lời thoại.', fixSnippet: 'Âm thanh: [môi trường], nhạc [thể loại]; lời thoại: [nhân vật]: "...".' },
  { id: 'negative', label: 'Negative Prompt', max: 5, test: ({ n }) => ({ ratio: /negative|tranh|khong co|loai bo|avoid/.test(n) ? 1 : 0, detail: 'Phần loại trừ.' }), suggestion: 'Thêm Negative Prompt.', fixSnippet: 'Negative: biến dạng khuôn mặt, nhân vật đổi trang phục, chữ lỗi, giật hình.' },
  { id: 'consistency', label: 'Tính nhất quán', max: 10, test: (ctx) => { const c = detectConflicts(ctx.raw).length; return { ratio: Math.max(0, 1 - c * 0.5), detail: c ? `${c} mâu thuẫn.` : 'Không mâu thuẫn.' }; }, suggestion: 'Loại bỏ mô tả mâu thuẫn.', fixSnippet: '' },
];

export function detectProfile(text: string): ScoreResult['profile'] {
  const n = normalize(text);
  const v = count(n, /\b(video|canh quay|camera movement|chuyen dong camera|dolly|tracking shot|phan canh|loi thoai|thoi luong)\b/g);
  const i = count(n, /\b(negative prompt|--ar|ong kinh|khau do|photorealistic|tao anh|hinh anh|bokeh|aspect ratio|ti le khung hinh)\b/g);
  if (v >= 2 && v >= i) return 'video';
  if (i >= 2) return 'image';
  return 'general';
}

export function scorePrompt(text: string, profile?: ScoreResult['profile']): ScoreResult {
  const raw = text ?? '';
  const ctx: Ctx = { raw, n: normalize(raw), words: wordCount(raw), lines: raw.split('\n') };
  const p = profile ?? detectProfile(raw);
  const checks = p === 'image' ? IMAGE : p === 'video' ? VIDEO : GENERAL;
  const criteria: CriterionResult[] = checks.map((c) => {
    if (!raw.trim()) return { id: c.id, label: c.label, max: c.max, score: 0, passed: false, detail: 'Chưa có nội dung.', suggestion: c.suggestion, fixSnippet: c.fixSnippet };
    const { ratio, detail } = c.test(ctx);
    const score = Math.round(Math.max(0, Math.min(1, ratio)) * c.max);
    const passed = score >= c.max * 0.7;
    return { id: c.id, label: c.label, max: c.max, score, passed, detail, suggestion: passed ? undefined : c.suggestion, fixSnippet: c.fixSnippet || undefined };
  });
  const total = criteria.reduce((a, c) => a + c.score, 0);
  const max = criteria.reduce((a, c) => a + c.max, 0);
  return {
    profile: p,
    total: Math.round((total / max) * 100),
    max: 100,
    criteria,
    conflicts: detectConflicts(raw),
    notes: ['Điểm được tính theo quy tắc cục bộ dựa trên cấu trúc và từ khóa, không phải đánh giá ngữ nghĩa bằng AI.', 'Độ dài không được cộng điểm; prompt quá dài còn bị trừ điểm khả thi và tối ưu.'],
  };
}
