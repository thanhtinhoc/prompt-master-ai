import type { DataTable } from '../analysis/stats';
import type { FormSection } from '../docs/structure';
import { uid } from '../lib/text';

/** Mô hình dữ liệu SKKN PRO — lưu hoàn toàn cục bộ (IndexedDB). */

export type NeedId =
  | 'ideate' | 'analyzeTitle' | 'writeByTitle' | 'writeByForm' | 'upgrade' | 'convertForm'
  | 'shorten' | 'plagiarism' | 'data' | 'evidence' | 'council' | 'rubric';

export const NEEDS: { id: NeedId; title: string; desc: string }[] = [
  { id: 'ideate', title: 'Chưa có tên sáng kiến', desc: 'Gợi ý hướng đề tài và tên sáng kiến phù hợp vị trí công tác.' },
  { id: 'analyzeTitle', title: 'Đã có tên, cần phân tích', desc: 'Phân tích tên: phạm vi, đối tượng, tính khả thi, rủi ro — không tự đổi tên.' },
  { id: 'writeByTitle', title: 'Viết SKKN theo tên đã có', desc: 'Xây dựng đề cương và nội dung bám sát tên đã chốt.' },
  { id: 'writeByForm', title: 'Viết theo biểu mẫu tải lên', desc: 'Khóa cấu trúc biểu mẫu, chỉ điền nội dung vào đúng mục.' },
  { id: 'upgrade', title: 'Nâng cấp bản SKKN có sẵn', desc: 'Rà soát logic, bổ sung minh chứng, tăng tính thuyết phục.' },
  { id: 'convertForm', title: 'Chuyển sang biểu mẫu mới', desc: 'Sắp xếp lại nội dung đã có theo biểu mẫu mới, không mất ý.' },
  { id: 'shorten', title: 'Rút gọn theo số trang', desc: 'Giữ ý cốt lõi, số liệu và minh chứng, đạt giới hạn trang.' },
  { id: 'plagiarism', title: 'Rà soát trùng lặp, đạo văn', desc: 'So sánh cục bộ với tài liệu tải lên và tạo câu lệnh rà soát.' },
  { id: 'data', title: 'Phân tích số liệu hiệu quả', desc: 'Tính tỷ lệ, chênh lệch, phát hiện số liệu mâu thuẫn, vẽ biểu đồ.' },
  { id: 'evidence', title: 'Quản lý minh chứng', desc: 'Lập danh mục MC01…, đối chiếu nhận định ↔ minh chứng.' },
  { id: 'council', title: 'Phản biện như hội đồng', desc: 'Câu lệnh phản biện 8 vai trò trong hội đồng chấm.' },
  { id: 'rubric', title: 'Chấm điểm theo tiêu chí', desc: 'Đối chiếu với phiếu chấm tải lên; không tự cho điểm tối đa.' },
];

export const TITLE_LOCKS: { id: string; label: string }[] = [
  { id: 'keepExact', label: 'Giữ nguyên chính xác tên sáng kiến' },
  { id: 'lockThroughout', label: 'Khóa tên trong toàn bộ quá trình viết' },
  { id: 'noScopeExpand', label: 'Không mở rộng phạm vi ngoài tên' },
  { id: 'noTargetChange', label: 'Không thay đổi đối tượng nghiên cứu/áp dụng' },
  { id: 'stickToTitle', label: 'Mọi nội dung phải bám sát tên' },
  { id: 'originality', label: 'Bảo đảm tính nguyên bản' },
  { id: 'noCopy', label: 'Không sao chép tài liệu khác' },
  { id: 'noFabrication', label: 'Không bịa số liệu, minh chứng' },
];

export const DOC_GROUPS = {
  A: { label: 'Nhóm A – Biểu mẫu', types: ['Mẫu báo cáo SKKN', 'Mẫu đơn đề nghị công nhận', 'Mẫu mô tả sáng kiến', 'Mẫu báo cáo hiệu quả áp dụng', 'Mẫu báo cáo phạm vi ảnh hưởng', 'Phiếu chấm / tiêu chí đánh giá', 'Biểu mẫu khác'] },
  B: { label: 'Nhóm B – Hướng dẫn', types: ['Công văn hướng dẫn', 'Quy định / Quyết định', 'Hướng dẫn trình bày', 'Thông báo của đơn vị', 'Hướng dẫn khác'] },
  C: { label: 'Nhóm C – Tài liệu của tác giả', types: ['Bản SKKN cũ / bản nháp', 'Kế hoạch bài dạy', 'Số liệu khảo sát', 'Bảng điểm / kết quả', 'Hình ảnh hoạt động', 'Sản phẩm học sinh', 'Biên bản', 'Phiếu khảo sát', 'Xác nhận áp dụng', 'Tài liệu khác của tác giả'] },
  D: { label: 'Nhóm D – Tài liệu tham khảo', types: ['Sách / giáo trình', 'Bài báo khoa học', 'Văn bản pháp lý', 'SKKN tham khảo của người khác', 'Tài liệu tham khảo khác'] },
} as const;
export type DocGroup = keyof typeof DOC_GROUPS;

export interface SkknDoc {
  id: string;
  fileId: string; // tệp gốc trong IndexedDB — không bao giờ bị ghi đè
  name: string;
  group: DocGroup;
  type: string;
  size: number;
  hash: string;
  text: string;
  pages: number;
  warnings: string[];
  addedAt: number;
}

export type SolutionStatus = 'done' | 'doing' | 'planned';
export const SOLUTION_STATUS_LABEL: Record<SolutionStatus, string> = { done: 'Đã thực hiện', doing: 'Đang thực hiện', planned: 'Dự kiến (chưa thực hiện)' };

export interface Solution {
  id: string;
  name: string;
  status: SolutionStatus;
  purpose: string;
  steps: string;
  conditions: string;
  result: string;
  evidenceCodes: string; // MC01, MC03
}

export interface Evidence {
  id: string;
  code: string; // MC01
  name: string;
  type: string;
  time: string; // thời gian tạo
  place: string;
  creator: string;
  description: string;
  supports: string; // nhận định / mục mà minh chứng chứng minh
  fileId?: string;
  confidential: boolean;
}

export const EVIDENCE_TYPES = ['Hình ảnh', 'Video', 'Phiếu khảo sát', 'Bảng điểm', 'Sản phẩm học sinh', 'Biên bản', 'Kế hoạch', 'Xác nhận của đơn vị', 'Giấy khen / quyết định', 'Khác'];

export const STYLE_TOGGLES: { id: string; label: string }[] = [
  { id: 'scientific', label: 'Văn phong khoa học, khách quan' },
  { id: 'concise', label: 'Ngắn gọn, không lan man' },
  { id: 'noCliche', label: 'Tránh sáo rỗng, khẩu hiệu' },
  { id: 'noExaggerate', label: 'Không phóng đại hiệu quả' },
  { id: 'noAbsolute', label: 'Không dùng khẳng định tuyệt đối' },
  { id: 'evidenceBased', label: 'Mỗi nhận định gắn minh chứng' },
  { id: 'dataBased', label: 'Ưu tiên số liệu cụ thể' },
  { id: 'consistentTerms', label: 'Thuật ngữ thống nhất' },
  { id: 'consistentNumbers', label: 'Số liệu thống nhất giữa các mục' },
  { id: 'logicChain', label: 'Mạch logic thực trạng → giải pháp → kết quả' },
  { id: 'practical', label: 'Gắn với thực tiễn đơn vị' },
  { id: 'specificSteps', label: 'Mô tả bước thực hiện cụ thể' },
  { id: 'noGenericTheory', label: 'Hạn chế lý thuyết chung chung' },
  { id: 'citeProperly', label: 'Trích dẫn đúng quy cách' },
  { id: 'vnStandard', label: 'Chính tả, dấu câu chuẩn tiếng Việt' },
  { id: 'adminFormat', label: 'Thể thức trình bày văn bản hành chính' },
  { id: 'tableCaption', label: 'Bảng, biểu có tên, đơn vị, nguồn' },
  { id: 'noAIMarks', label: 'Không để lại dấu vết trả lời của AI' },
  { id: 'noPlaceholderLeft', label: 'Đánh dấu rõ chỗ cần tác giả bổ sung' },
  { id: 'humble', label: 'Giọng văn khiêm tốn, cầu thị' },
];

export const PERSONS = ['Tôi', 'Chúng tôi', 'Tác giả', 'Nhóm tác giả', 'Theo biểu mẫu'] as const;

export const OUTPUT_PARTS: { id: string; label: string }[] = [
  { id: 'p1', label: 'Phần 1. Nội dung SKKN theo đúng biểu mẫu' },
  { id: 'p2', label: 'Phần 2. Danh sách thông tin còn thiếu' },
  { id: 'p3', label: 'Phần 3. Bảng đối chiếu nhận định – minh chứng' },
  { id: 'p4', label: 'Phần 4. Rủi ro trùng lặp và đề xuất' },
  { id: 'p5', label: 'Phần 5. Tự đánh giá theo tiêu chí' },
  { id: 'p6', label: 'Phần 6. Câu hỏi phản biện dự kiến' },
  { id: 'p7', label: 'Phần 7. Danh sách việc tác giả cần làm tiếp' },
];

/** 6 nhóm thông tin thông minh */
export interface InfoField {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  needs?: NeedId[]; // chỉ hiển thị khi chọn các nhu cầu này (trống = luôn hiện)
}
export const INFO_GROUPS: { id: string; label: string; fields: InfoField[] }[] = [
  { id: 'author', label: '1. Tác giả', fields: [
    { key: 'authorName', label: 'Họ và tên tác giả' },
    { key: 'coAuthors', label: 'Đồng tác giả (nếu có)' },
    { key: 'position', label: 'Chức vụ / vị trí công tác', placeholder: 'Giáo viên dạy Toán lớp 8' },
    { key: 'unit', label: 'Đơn vị công tác' },
    { key: 'level', label: 'Cấp học', placeholder: 'Tiểu học / THCS / THPT / Mầm non / GDTX' },
    { key: 'subject', label: 'Môn học / lĩnh vực phụ trách' },
    { key: 'experience', label: 'Số năm công tác (không bắt buộc)' },
  ] },
  { id: 'initiative', label: '2. Sáng kiến', fields: [
    { key: 'field', label: 'Lĩnh vực áp dụng' },
    { key: 'applyScope', label: 'Phạm vi áp dụng', placeholder: 'Lớp 8A, 8B trường THCS …' },
    { key: 'target', label: 'Đối tượng áp dụng / nghiên cứu' },
    { key: 'period', label: 'Thời gian áp dụng', placeholder: 'Từ 9/2025 đến 4/2026' },
    { key: 'firstApplyDate', label: 'Ngày áp dụng lần đầu' },
    { key: 'pageLimit', label: 'Giới hạn số trang (nếu có)' },
    { key: 'ideaDirection', label: 'Hướng ý tưởng (khi chưa có tên)', multiline: true, needs: ['ideate'] },
    { key: 'strengths', label: 'Thế mạnh / điều kiện riêng của bản thân', multiline: true, needs: ['ideate'] },
    { key: 'desiredLevel', label: 'Cấp công nhận dự kiến', placeholder: 'Cơ sở / huyện / tỉnh', needs: ['ideate', 'rubric'] },
  ] },
  { id: 'situation', label: '3. Thực trạng', fields: [
    { key: 'context', label: 'Bối cảnh thực tế', multiline: true },
    { key: 'status', label: 'Thực trạng trước khi áp dụng', multiline: true },
    { key: 'causes', label: 'Nguyên nhân', multiline: true },
    { key: 'advantages', label: 'Thuận lợi', multiline: true },
    { key: 'difficulties', label: 'Khó khăn', multiline: true },
    { key: 'surveyBefore', label: 'Khảo sát ban đầu (mô tả công cụ, thời điểm, số đối tượng)', multiline: true },
  ] },
  { id: 'solutions', label: '4. Giải pháp', fields: [
    { key: 'oldWay', label: 'Cách làm cũ / giải pháp đã biết', multiline: true },
    { key: 'newPoint', label: 'Điểm mới tác giả cho là khác biệt', multiline: true },
    { key: 'resources', label: 'Điều kiện, phương tiện cần có', multiline: true },
  ] },
  { id: 'results', label: '5. Kết quả', fields: [
    { key: 'resultsText', label: 'Kết quả đạt được (định tính)', multiline: true },
    { key: 'effectiveness', label: 'Hiệu quả kinh tế / xã hội (nếu có)', multiline: true },
    { key: 'replicability', label: 'Khả năng nhân rộng', multiline: true },
    { key: 'limitations', label: 'Hạn chế còn tồn tại', multiline: true },
    { key: 'proposals', label: 'Kiến nghị, đề xuất', multiline: true },
  ] },
  { id: 'proof', label: '6. Minh chứng & tài liệu', fields: [
    { key: 'references', label: 'Tài liệu tham khảo (mỗi dòng một tài liệu)', multiline: true },
    { key: 'legalBasis', label: 'Căn cứ pháp lý (mỗi dòng một văn bản)', multiline: true },
    { key: 'otherNotes', label: 'Ghi chú khác cho AI', multiline: true },
  ] },
];

export interface RubricCriterion {
  id: string;
  name: string;
  max: number | null;
  conditions: string;
}

export interface RoundResult {
  id: string;
  round: number; // 1..5
  label: string;
  prompt: string;
  result: string;
  createdAt: number;
}

export interface SkknProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  step: number; // 0..8
  needs: NeedId[];
  hasTitle: boolean;
  title: string; // tên do người dùng nhập — KHÔNG bao giờ tự sửa
  titleLocks: Record<string, boolean>;
  person: (typeof PERSONS)[number];
  info: Record<string, string>;
  solutions: Solution[];
  docs: SkknDoc[];
  formSections: FormSection[];
  formSourceDocId: string | null;
  formConfirmed: boolean; // người dùng đã xác nhận cấu trúc → KHÓA
  formLocks: Record<string, boolean>;
  rubric: RubricCriterion[];
  rubricConfirmed: boolean;
  evidence: Evidence[];
  tables: DataTable[];
  styles: Record<string, boolean>;
  outputParts: Record<string, boolean>;
  originality: boolean;
  exclusions: string; // cụm từ loại trừ khi kiểm tra trùng lặp (mỗi dòng)
  rounds: RoundResult[];
  draft: string; // bản SKKN hiện tại (dán từ AI hoặc tự soạn)
}

export const FORM_LOCKS: { id: string; label: string }[] = [
  { id: 'keepHeadings', label: 'Giữ nguyên tên đề mục' },
  { id: 'keepOrder', label: 'Giữ nguyên thứ tự mục' },
  { id: 'keepNumbering', label: 'Giữ nguyên cách đánh số' },
  { id: 'noAddRemove', label: 'Không thêm, bớt, gộp mục' },
  { id: 'noGeneric', label: 'Không dùng cấu trúc chung khi đã có biểu mẫu' },
  { id: 'guidanceNotContent', label: 'Không nhầm hướng dẫn với nội dung' },
  { id: 'noSampleContent', label: 'Không dùng nội dung SKKN mẫu' },
];

const allOn = (list: { id: string }[]) => Object.fromEntries(list.map((x) => [x.id, true]));

export function createSkknProject(name = 'Sáng kiến mới'): SkknProject {
  const now = Date.now();
  return {
    id: uid('sk_'),
    name,
    createdAt: now,
    updatedAt: now,
    step: 0,
    needs: [],
    hasTitle: true,
    title: '',
    titleLocks: allOn(TITLE_LOCKS),
    person: 'Tôi',
    info: {},
    solutions: [],
    docs: [],
    formSections: [],
    formSourceDocId: null,
    formConfirmed: false,
    formLocks: allOn(FORM_LOCKS),
    rubric: [],
    rubricConfirmed: false,
    evidence: [],
    tables: [],
    styles: allOn(STYLE_TOGGLES),
    outputParts: allOn(OUTPUT_PARTS),
    originality: true,
    exclusions: '',
    rounds: [],
    draft: '',
  };
}

export function createSolution(n: number): Solution {
  return { id: uid('sol_'), name: `Giải pháp ${n}`, status: 'done', purpose: '', steps: '', conditions: '', result: '', evidenceCodes: '' };
}

export function nextEvidenceCode(list: Evidence[]): string {
  const max = list.reduce((m, e) => Math.max(m, Number(e.code.replace(/\D/g, '')) || 0), 0);
  return `MC${String(max + 1).padStart(2, '0')}`;
}

export function createEvidence(list: Evidence[]): Evidence {
  return { id: uid('ev_'), code: nextEvidenceCode(list), name: '', type: 'Hình ảnh', time: '', place: '', creator: '', description: '', supports: '', confidential: false };
}

export function createDataTable(): DataTable {
  return {
    id: uid('tb_'), name: 'Bảng kết quả', kind: 'beforeAfter', unit: 'học sinh', beforeLabel: 'Trước áp dụng', afterLabel: 'Sau áp dụng',
    totalBefore: null, totalAfter: null, valuesArePercent: false, rows: [], source: '', note: '',
  };
}

export const STEPS = ['Chọn nhu cầu', 'Tên sáng kiến', 'Tài liệu', 'Cấu trúc biểu mẫu', 'Thông tin', 'Số liệu & minh chứng', 'Tạo câu lệnh', 'Phản biện & chấm', 'Xuất hồ sơ'];

export const ROUNDS = [
  { round: 1, label: 'Vòng 1 – Phân tích' },
  { round: 2, label: 'Vòng 2 – Xây dựng' },
  { round: 3, label: 'Vòng 3 – Kiểm chứng' },
  { round: 4, label: 'Vòng 4 – Phản biện' },
  { round: 5, label: 'Vòng 5 – Hoàn thiện' },
];

/** Các trường cần hiện theo nhu cầu đã chọn */
export function visibleFields(needs: NeedId[], fields: InfoField[]): InfoField[] {
  return fields.filter((f) => !f.needs || f.needs.some((n) => needs.includes(n)));
}
