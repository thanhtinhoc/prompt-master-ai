import { clean } from '../lib/text';
import type { FilterResult } from './engine';
import {
  DOSSIER_TYPES, INTEGRATION_LABEL, PRESERVE_OPTIONS,
  type IntegrationInput, type IntegrationKind, type KnowledgeBase,
} from './model';

/** Câu lệnh tích hợp NLS – AI – ATM (mục 14). Chỉ đưa vào câu lệnh các mục do người dùng xác nhận. */

const v = (s: string | null | undefined, f = '[CHƯA CUNG CẤP]') => (clean(s ?? '') ? String(s).trim() : f);
const DEV: Record<string, string> = { perStudent: 'mỗi học sinh một thiết bị', shared: 'học sinh dùng chung thiết bị theo nhóm', teacherOnly: 'chỉ giáo viên có thiết bị', none: 'không có thiết bị số' };
const NET: Record<string, string> = { stable: 'Internet ổn định', unstable: 'Internet không ổn định', none: 'không có Internet' };
const SCOPE: Record<string, string> = { lesson: 'một bài dạy', multi: 'nhiều bài dạy', topic: 'một chủ đề', semester: 'một học kỳ', year: 'cả năm học' };

export function conditionsText(i: IntegrationInput): string {
  const c = i.conditions;
  return [`Phòng máy: ${c.computerLab ? 'có' : 'không'}`, `Máy chiếu/TV: ${c.projector ? 'có' : 'không'}`, NET[c.internet], DEV[c.devices], c.noPersonalAiAccounts ? 'học sinh KHÔNG dùng tài khoản AI cá nhân' : '', c.notes].filter(Boolean).join('; ');
}

export interface Selected {
  nls: { code: string; text: string; source: string }[];
  ai: { code: string; text: string; extension: boolean; source: string }[];
  atm: { title: string; content: string; source: string }[];
}

export function selectedFromFilter(f: FilterResult, pickedIds?: Set<string>): Selected {
  const ok = (id: string) => !pickedIds || pickedIds.has(id);
  const src = (s: { docName: string; page: number | null }) => `${s.docName}${s.page ? `, tr. ${s.page}` : ''}`;
  return {
    nls: f.nls.filter((c) => ok(c.item.id)).map((c) => ({ code: c.item.code, text: c.item.text, source: src(c.item.source) })),
    ai: f.ai.filter((c) => ok(c.item.id)).map((c) => ({ code: c.item.code, text: c.item.text, extension: c.item.extension, source: src(c.item.source) })),
    atm: f.atm.filter((c) => ok(c.item.id)).map((c) => ({ title: c.item.title, content: c.item.content, source: src(c.item.source) })),
  };
}

export function kbDocsList(kb: KnowledgeBase): string {
  const docs = kb.docs.filter((d) => d.useAsBasis && d.status !== 'obsolete');
  if (!docs.length) return '[CHƯA CHỌN TÀI LIỆU CĂN CỨ]';
  return docs.map((d) => `- ${d.name}${d.number ? ` (số ${d.number}` : ''}${d.date ? `, ngày ${d.date}` : ''}${d.number ? ')' : ''}${d.issuer ? ` — ${d.issuer}` : ''} [${d.status === 'verified' ? 'đã đối chiếu' : 'chưa xác minh'}]`).join('\n');
}

const STEPS_10 = [
  'Đọc hồ sơ gốc, xác định cấp học, khối lớp, môn, bài, thời lượng.',
  'Xác định yêu cầu cần đạt của bài; giữ nguyên, không sửa.',
  'Phân tích từng hoạt động: học sinh làm gì, sản phẩm gì.',
  'Chỉ đối chiếu với các mã/yêu cầu được cung cấp ở dưới (đã lọc đúng khối lớp).',
  'Chọn nội dung tích hợp tự nhiên, phục vụ mục tiêu bài học; bỏ qua nếu gượng ép.',
  'Kiểm tra điều kiện thực tế (thiết bị, Internet, tài khoản).',
  'Thiết kế nhiệm vụ cụ thể của học sinh, sản phẩm và cách đánh giá.',
  'Kiểm tra không nhầm hệ thống mã NLS với yêu cầu giáo dục AI; không coi nội dung mở rộng là bắt buộc.',
  'Trình bày theo hình thức đã chọn, giữ nguyên hồ sơ gốc.',
  'Tự rà soát và liệt kê những chỗ chưa đủ căn cứ.',
];

const REQUIREMENTS_16 = [
  'Chỉ sử dụng mã năng lực số, mã yêu cầu giáo dục AI có trong danh sách được cung cấp; KHÔNG tạo mã mới.',
  'Không dùng mã sai khối lớp/bậc; không đổi CB1/CB2 khi chưa kiểm tra.',
  'Không nhầm hệ thống mã năng lực số với hệ thống yêu cầu giáo dục AI.',
  'Nội dung an toàn mạng không gán mã tự đặt.',
  'Trích nguyên văn yêu cầu từ nguồn; không diễn giải sai nội dung mã.',
  'Không tích hợp gượng ép, hình thức; một hoạt động không cần gắn nhiều mã.',
  'Giáo viên dùng PowerPoint/AI KHÔNG đồng nghĩa học sinh đạt năng lực số.',
  'Học sinh chỉ xem video/nghe giảng KHÔNG đồng nghĩa đạt chỉ báo.',
  'Mỗi nội dung tích hợp phải nêu: nhiệm vụ của học sinh, sản phẩm, cách đánh giá.',
  'Phù hợp điều kiện thực tế; khi không có thiết bị, đề xuất phương án không dùng thiết bị hoặc không tích hợp.',
  'Không yêu cầu học sinh tạo tài khoản AI cá nhân; bảo vệ dữ liệu cá nhân học sinh.',
  'Nội dung mở rộng ghi rõ là mở rộng, không bắt buộc.',
  'Giữ nguyên mục tiêu, nội dung, thời lượng, cấu trúc của hồ sơ gốc.',
  'Nội dung bổ sung phải được đánh dấu rõ.',
  'Khi không đủ căn cứ, ghi [CHƯA ĐỦ CĂN CỨ ĐỂ TÍCH HỢP] thay vì tự suy diễn.',
  'Số lượng mã không phải thước đo chất lượng; ưu tiên ít mà đúng.',
];

export function integrationMetaPrompt(i: IntegrationInput, sel: Selected, kb: KnowledgeBase, original = i.content, extra = ''): string {
  const kinds = (Object.keys(i.kinds) as IntegrationKind[]).filter((k) => i.kinds[k]);
  const dossier = DOSSIER_TYPES.find((d) => d.id === i.dossierType)?.title ?? i.dossierType;
  const preserve = PRESERVE_OPTIONS.filter((o) => i.preserve[o.id]).map((o) => `- ${o.label}`).join('\n');
  return `Bạn là chuyên gia giáo dục phổ thông Việt Nam, am hiểu tích hợp năng lực số, giáo dục trí tuệ nhân tạo và an toàn mạng; làm việc thận trọng như chuyên viên Sở GDĐT.
${extra ? `\nNHIỆM VỤ ƯU TIÊN: ${extra}\n` : ''}
═══ THÔNG TIN HỒ SƠ ═══
[CAP_HOC]: ${i.level}
[KHOI_LOP]: ${i.grade ?? '[CHƯA CHỌN]'}
[MON_HOC]: ${v(i.subject)}
[BO_SACH]: ${v(i.bookSeries)}
[TEN_BAI]: ${v(i.lessonName)}
[THOI_LUONG]: ${v(i.duration)}
[LOAI_HO_SO]: ${dossier}
[PHAM_VI]: ${SCOPE[i.scope]}
[NOI_DUNG_TICH_HOP]: ${i.proposeBest ? 'Đề xuất phương án phù hợp nhất (có thể không tích hợp)' : kinds.map((k) => INTEGRATION_LABEL[k]).join(' + ') || '[CHƯA CHỌN]'}
[DIEU_KIEN]: ${conditionsText(i)}
[YEU_CAU_CAN_DAT]:
${v(i.requirements)}

═══ CĂN CỨ (do giáo viên tải lên và xác nhận) ═══
[DANH_MUC_TAI_LIEU]:
${kbDocsList(kb)}
[BANG_MA_NLS_PHU_HOP]:
${sel.nls.length ? sel.nls.map((x) => `- ${x.code}: ${x.text} (nguồn: ${x.source})`).join('\n') : '[KHÔNG CÓ — không được dùng mã năng lực số nào]'}
[YEU_CAU_CAN_DAT_AI_PHU_HOP]:
${sel.ai.length ? sel.ai.map((x) => `- ${x.code}${x.extension ? ' (MỞ RỘNG)' : ''}: ${x.text} (nguồn: ${x.source})`).join('\n') : '[KHÔNG CÓ — không được dùng mã yêu cầu giáo dục AI nào]'}
[NOI_DUNG_AN_TOAN_MANG_PHU_HOP]:
${sel.atm.length ? sel.atm.map((x) => `- ${x.title}: ${x.content} (nguồn: ${x.source})`).join('\n') : '[KHÔNG CÓ]'}
[TRICH_DOAN_NGUON]: các đoạn nguyên văn ở trên là trích đoạn nguồn; nếu cần thêm, hãy hỏi lại giáo viên.

═══ HỒ SƠ GỐC (giữ nguyên) ═══
[NOI_DUNG_HO_SO_GOC]:
"""
${v(original, '[DÁN HỒ SƠ GỐC]')}
"""

═══ CÁCH TRÌNH BÀY ═══
${i.mode === 'A' ? `CÁCH A – Tích hợp trực tiếp vào hồ sơ gốc: giữ nguyên toàn bộ nội dung gốc, chỉ CHÈN nội dung bổ sung vào đúng hoạt động, mỗi đoạn bổ sung mở đầu bằng "[BỔ SUNG TÍCH HỢP]" (giáo viên sẽ tô màu ${i.color}). Với mỗi chỗ chèn, ghi dòng "### VỊ TRÍ: <tên mục/hoạt động gốc>" ngay trước đoạn bổ sung.` : 'CÁCH B – Lập bảng tích hợp riêng, KHÔNG sửa hồ sơ gốc.'}
Yêu cầu giữ nguyên:
${preserve}

═══ QUY TRÌNH 10 BƯỚC ═══
${STEPS_10.map((s, k) => `${k + 1}. ${s}`).join('\n')}

═══ 16 YÊU CẦU BẮT BUỘC ═══
${REQUIREMENTS_16.map((s, k) => `${k + 1}. ${s}`).join('\n')}

═══ ĐẦU RA ═══
Phần 1. Phân tích bài/hồ sơ và kết luận có nên tích hợp hay không (nếu không, nói rõ lý do).
Phần 2. Bảng kế hoạch tích hợp 13 cột: STT | Bài/chủ đề | Tiết | Hoạt động | Loại tích hợp | Mã | Yêu cầu (nguyên văn nguồn) | Nhiệm vụ của học sinh | Sản phẩm | Cách đánh giá | Thiết bị, học liệu | Mức độ tích hợp | Nguồn đối chiếu.
Phần 3. ${i.mode === 'A' ? 'Hồ sơ đã tích hợp theo CÁCH A.' : 'Nội dung chi tiết từng hoạt động tích hợp (để giáo viên tự đưa vào hồ sơ).'}
Phần 4. Chuỗi đối chiếu: Yêu cầu cần đạt của bài → Hoạt động → Mã/yêu cầu → Biểu hiện của học sinh → Minh chứng đánh giá.
Phần 5. Tự rà soát: những chỗ [CHƯA ĐỦ CĂN CỨ ĐỂ TÍCH HỢP], rủi ro, điều giáo viên cần kiểm tra lại.`;
}

const REVIEW_17 = [
  'Mã có tồn tại trong tài liệu nguồn được cung cấp không',
  'Mã có đúng cấp học, khối lớp, bậc không',
  'Nội dung trích dẫn có đúng nguyên văn mã không',
  'Có nhầm hệ thống mã năng lực số với yêu cầu giáo dục AI không',
  'Có mã an toàn mạng tự đặt không',
  'Có coi nội dung mở rộng là bắt buộc không',
  'Hoạt động là của học sinh hay của giáo viên',
  'Học sinh có thực sự thể hiện năng lực hay chỉ xem, nghe',
  'Có nhiệm vụ cụ thể cho học sinh không',
  'Có sản phẩm học sinh không',
  'Có cách đánh giá, minh chứng không',
  'Có phù hợp điều kiện thiết bị, Internet thực tế không',
  'Có bảo vệ dữ liệu cá nhân, không dùng tài khoản AI cá nhân của học sinh không',
  'Có tích hợp gượng ép, hình thức, quá nhiều mã không',
  'Có làm thay đổi mục tiêu, nội dung, thời lượng hồ sơ gốc không',
  'Có phù hợp đặc điểm lứa tuổi không',
  'Trình bày có rõ ràng, đánh dấu phần bổ sung không',
];
export const REVIEW_CLASSES_PROMPT = ['Đạt', 'Đạt nhưng cần chỉnh sửa nhỏ', 'Mã không tồn tại', 'Sai khối lớp/bậc', 'Nhầm hệ thống mã', 'Tích hợp hình thức', 'Thiếu nhiệm vụ/sản phẩm/đánh giá', 'Chưa đủ căn cứ'];

export function reviewMetaPrompt(i: IntegrationInput, sel: Selected, kb: KnowledgeBase, dossier: string, localSummary = ''): string {
  return `RÀ SOÁT TÍCH HỢP VỚI VAI TRÒ CHUYÊN VIÊN SỞ GDĐT

Bạn là chuyên viên Sở GDĐT phụ trách chuyên môn. Hãy rà soát hồ sơ đã tích hợp dưới đây một cách khách quan, chỉ dựa trên căn cứ được cung cấp.
- Cấp học: ${i.level} | Khối lớp: ${i.grade ?? '?'} | Môn: ${v(i.subject)} | Điều kiện: ${conditionsText(i)}
CĂN CỨ:
${kbDocsList(kb)}
MÃ NLS hợp lệ cho khối này:
${sel.nls.map((x) => `- ${x.code}: ${x.text}`).join('\n') || '[không có]'}
YÊU CẦU AI hợp lệ:
${sel.ai.map((x) => `- ${x.code}${x.extension ? ' (mở rộng)' : ''}: ${x.text}`).join('\n') || '[không có]'}
${localSummary ? `\nKẾT QUẢ RÀ SOÁT SƠ BỘ CỤC BỘ (để tham khảo):\n${localSummary}\n` : ''}
17 NỘI DUNG KIỂM TRA:
${REVIEW_17.map((s, k) => `${k + 1}. ${s}`).join('\n')}

ĐẦU RA: Bảng STT | Vị trí | Mã/nội dung | Vấn đề | Phân loại | Căn cứ | Đề xuất sửa.
Phân loại theo 8 mức: ${REVIEW_CLASSES_PROMPT.join('; ')}.
Kết luận chung và 3–5 khuyến nghị ưu tiên. Không tự tạo mã, không khẳng định mã tồn tại nếu không có trong căn cứ.

HỒ SƠ CẦN RÀ SOÁT:
"""
${v(dossier, '[DÁN HỒ SƠ]')}
"""`;
}

/** Câu lệnh nhờ AI trích bảng mã từ tài liệu (khi PDF khó trích xuất cục bộ) — người dùng tự đính kèm PDF */
export function tableExtractionPrompt(kind: 'nls' | 'ai', docName: string, pages: string): string {
  const cols = kind === 'nls' ? 'Mã | Bậc | Miền năng lực | Năng lực thành phần | Nội dung chỉ báo (nguyên văn) | Biểu hiện | Trang' : 'Mã | Lớp | Năng lực (NLa–NLd) | Chủ đề | Yêu cầu cần đạt (nguyên văn) | Mở rộng (có/không) | Trang';
  return `Tôi đính kèm tài liệu "${docName}". Hãy trích xuất NGUYÊN VĂN bảng ${kind === 'nls' ? 'chỉ báo năng lực số' : 'yêu cầu cần đạt giáo dục trí tuệ nhân tạo'} ${pages ? `ở các trang ${pages}` : ''} thành bảng CSV với các cột: ${cols}.
YÊU CẦU:
- Chép đúng từng ký tự mã và nội dung như trong tài liệu, không diễn giải, không tóm tắt.
- KHÔNG tạo thêm mã, không suy luận mã từ quy luật đánh số; dòng nào đọc không rõ ghi [KHÔNG ĐỌC RÕ – trang x].
- Không gộp các bậc/khối khác nhau.
- Chỉ trả về bảng CSV (dòng đầu là tiêu đề cột), dùng dấu chấm phẩy (;) phân cách.
Sau khi có kết quả, tôi sẽ nhập vào ứng dụng và đối chiếu thủ công với tài liệu gốc.`;
}

export interface NlsAction { id: string; label: string; build: (i: IntegrationInput, sel: Selected, kb: KnowledgeBase) => string }

const meta = (extra: string, patch: Partial<IntegrationInput> = {}) => (i: IntegrationInput, s: Selected, kb: KnowledgeBase) => integrationMetaPrompt({ ...i, ...patch }, s, kb, i.content, extra);

export const NLS_ACTIONS: NlsAction[] = [
  { id: 'plan', label: 'Kế hoạch tích hợp (bảng 13 cột)', build: meta('Chỉ trả về Phần 1, Phần 2 và Phần 5.', { mode: 'B' }) },
  { id: 'lessonInsert', label: 'Tích hợp vào kế hoạch bài dạy', build: meta('Tích hợp trực tiếp vào kế hoạch bài dạy theo CÁCH A.', { mode: 'A' }) },
  { id: 'chain', label: 'Chuỗi đối chiếu', build: meta('Tập trung Phần 4: chuỗi Yêu cầu cần đạt → Hoạt động → Mã → Biểu hiện → Minh chứng, dạng bảng.') },
  { id: 'fullDossier', label: 'Hồ sơ hoàn chỉnh theo mẫu', build: meta('Hoàn thiện toàn bộ hồ sơ theo đúng biểu mẫu gốc, giữ nguyên cấu trúc, chỉ bổ sung nội dung tích hợp được đánh dấu.') },
  { id: 'stats', label: 'Báo cáo thống kê tích hợp', build: meta('Lập báo cáo thống kê: số hoạt động tích hợp theo loại, theo bài, số mã khác nhau, tỷ lệ hoạt động có sản phẩm/đánh giá; nhấn mạnh số mã không phải thước đo chất lượng.') },
  { id: 'onlyNls', label: 'Chỉ tích hợp năng lực số', build: meta('Chỉ tích hợp NĂNG LỰC SỐ.', { kinds: { nls: true, ai: false, atm: false }, proposeBest: false }) },
  { id: 'onlyAi', label: 'Chỉ tích hợp giáo dục AI', build: meta('Chỉ tích hợp GIÁO DỤC AI.', { kinds: { nls: false, ai: true, atm: false }, proposeBest: false }) },
  { id: 'onlyAtm', label: 'Chỉ tích hợp an toàn mạng', build: meta('Chỉ tích hợp AN TOÀN MẠNG (không gán mã).', { kinds: { nls: false, ai: false, atm: true }, proposeBest: false }) },
  { id: 'combined', label: 'Tích hợp kết hợp NLS + AI + ATM', build: meta('Kết hợp hài hòa cả ba nội dung; mỗi hoạt động chỉ chọn nội dung tự nhiên nhất.', { kinds: { nls: true, ai: true, atm: true }, proposeBest: false }) },
  { id: 'best', label: 'Đề xuất phương án tốt nhất', build: meta('So sánh các phương án (chỉ NLS / chỉ AI / chỉ ATM / kết hợp / không tích hợp) và đề xuất phương án phù hợp nhất kèm lý do.', { proposeBest: true }) },
  { id: 'tasks', label: 'Thiết kế nhiệm vụ học sinh', build: meta('Với mỗi nội dung tích hợp, thiết kế nhiệm vụ cụ thể cho học sinh (các bước, thời gian, cách tổ chức nhóm) và sản phẩm mong đợi.') },
  { id: 'rubric', label: 'Phiếu đánh giá / rubric', build: meta('Thiết kế phiếu đánh giá/rubric 3–4 mức cho từng nội dung tích hợp, bám đúng nguyên văn yêu cầu.') },
  { id: 'noDevice', label: 'Phương án không có thiết bị', build: meta('Lớp học KHÔNG có thiết bị cho học sinh và không có Internet: chỉ đề xuất hoạt động không cần thiết bị (thẻ, tranh, đóng vai, thảo luận) hoặc kết luận không tích hợp.', { conditions: { computerLab: false, projector: false, internet: 'none', devices: 'none', noPersonalAiAccounts: true, notes: '' } }) },
  { id: 'year', label: 'Kế hoạch tích hợp cả năm', build: meta('Lập kế hoạch tích hợp CẢ NĂM HỌC theo từng tuần/chủ đề, phân bổ hợp lý, tránh lặp và dồn mã.', { scope: 'year' }) },
  { id: 'checkCodes', label: 'Kiểm tra mã trong hồ sơ', build: (i, s, kb) => reviewMetaPrompt(i, s, kb, i.content) },
  { id: 'extractNls', label: 'Nhờ AI trích bảng mã NLS', build: (_i, _s, kb) => tableExtractionPrompt('nls', kb.docs.find((d) => /năng lực số/i.test(d.category))?.name ?? '[TÊN TÀI LIỆU]', '') },
  { id: 'extractAi', label: 'Nhờ AI trích yêu cầu giáo dục AI', build: (_i, _s, kb) => tableExtractionPrompt('ai', kb.docs.find((d) => /AI/i.test(d.category))?.name ?? '[TÊN TÀI LIỆU]', '') },
];
