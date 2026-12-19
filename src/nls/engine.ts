import { clean, normalize } from '../lib/text';
import {
  INTEGRATION_LABEL, LEVEL_MISSING_MESSAGE, tiersForGrade,
  type AiRequirement, type AtmItem, type IntegrationInput, type IntegrationKind, type KnowledgeBase, type NlsIndicator, type PlanRow,
} from './model';

/** Bộ lọc & rà soát tích hợp — chạy cục bộ trên kho tri thức người dùng đã xác nhận. */

const STOP = new Set('va cua cac nhung mot duoc cho voi trong khi de co la thi ve tu theo nay do o tren duoi hoc sinh giao vien bai hoat dong biet thuc hien su dung cach nhu cung da se dang nhieu it moi'.split(' '));

function terms(s: string): string[] {
  return normalize(s).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w));
}
function bigrams(ws: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < ws.length - 1; i++) out.push(`${ws[i]} ${ws[i + 1]}`);
  return out;
}

const NEEDS_DEVICE = /(may tinh|thiet bi so|phan mem|ung dung|tai khoan|thao tac|ban phim|chuot|may tinh bang|dien thoai)/;
const NEEDS_INTERNET = /(internet|truc tuyen|tim kiem tren mang|trang web|website|email|thu dien tu|mang xa hoi)/;

export interface Candidate<T> {
  item: T;
  score: number;
  matched: string[];
  flags: string[]; // cảnh báo điều kiện / mở rộng
  usable: boolean; // dùng được trong điều kiện thực tế
}

export interface FilterResult {
  steps: { label: string; detail: string }[];
  nls: Candidate<NlsIndicator>[];
  ai: Candidate<AiRequirement>[];
  atm: Candidate<AtmItem>[];
  messages: string[];
  undetermined: IntegrationKind[];
}

export const NO_MATCH_MESSAGE = 'Chưa xác định được nội dung tích hợp phù hợp';

function scoreAgainst(lessonTerms: Set<string>, lessonBigrams: Set<string>, text: string) {
  const ws = terms(text);
  const uni = [...new Set(ws.filter((w) => lessonTerms.has(w)))];
  const bi = [...new Set(bigrams(ws).filter((b) => lessonBigrams.has(b)))];
  return { score: uni.length + bi.length * 2, matched: [...bi, ...uni.filter((u) => !bi.some((b) => b.includes(u)))] };
}

export function filterForLesson(kb: KnowledgeBase, input: IntegrationInput, opts: { onlyVerified?: boolean; minScore?: number } = {}): FilterResult {
  const onlyVerified = opts.onlyVerified ?? true;
  const minScore = opts.minScore ?? 3;
  const steps: FilterResult['steps'] = [];
  const messages: string[] = [];
  const obsoleteDocs = new Set(kb.docs.filter((d) => d.status === 'obsolete').map((d) => d.id));
  const lesson = `${input.lessonName}\n${input.requirements}\n${input.content}`;
  const lt = terms(lesson);
  const lessonTerms = new Set(lt);
  const lessonBigrams = new Set(bigrams(lt));
  const c = input.conditions;
  const studentDevices = c.devices === 'perStudent' || c.devices === 'shared' || c.computerLab;
  const kinds: IntegrationKind[] = input.proposeBest ? ['nls', 'ai', 'atm'] : (Object.keys(input.kinds) as IntegrationKind[]).filter((k) => input.kinds[k]);

  steps.push({ label: '1. Xác định cấp học, khối lớp', detail: `${input.level}${input.grade ? `, lớp ${input.grade}` : ' — CHƯA chọn khối lớp'}` });
  const tiers = input.grade ? tiersForGrade(kb, input.level, input.grade) : [];
  const usableKb = <T extends { level: string; verified: boolean; source: { docId: string } }>(xs: T[]) => xs.filter((x) => x.level === input.level && (!onlyVerified || x.verified) && !obsoleteDocs.has(x.source.docId));
  const pools = { nls: usableKb(kb.nls), ai: usableKb(kb.ai), atm: usableKb(kb.atm) };
  steps.push({ label: '2. Kiểm tra kho tri thức đã xác minh', detail: `NLS: ${pools.nls.length} • AI: ${pools.ai.length} • ATM: ${pools.atm.length}${onlyVerified ? ' (chỉ mục đã đối chiếu)' : ''}` });
  steps.push({ label: '3. Xác định bậc theo khối', detail: tiers.length ? `Lớp ${input.grade} → ${tiers.join(', ')} (theo bảng ánh xạ trong kho)` : 'Chưa xác định được bậc (thiếu khối lớp hoặc chưa có ánh xạ)' });
  steps.push({ label: '4. Loại tích hợp được bật', detail: kinds.map((k) => INTEGRATION_LABEL[k]).join(', ') || 'Không có' });
  steps.push({ label: '5. Loại mục từ tài liệu hết hiệu lực', detail: `${obsoleteDocs.size} tài liệu bị đánh dấu hết hiệu lực` });
  steps.push({ label: '6. So khớp nội dung bài với yêu cầu (không chỉ dựa vào một từ khóa)', detail: `Ngưỡng tối thiểu ${minScore} điểm trùng khớp có nghĩa` });
  steps.push({ label: '7. Xét điều kiện thiết bị, Internet', detail: `Thiết bị: ${c.devices}; Internet: ${c.internet}; phòng máy: ${c.computerLab ? 'có' : 'không'}` });
  steps.push({ label: '8. Kiểm tra hoạt động là của học sinh', detail: 'Giáo viên phải mô tả nhiệm vụ, sản phẩm, cách đánh giá của học sinh khi xác nhận' });
  steps.push({ label: '9. Gắn nhãn nội dung mở rộng', detail: 'Yêu cầu mở rộng không được coi là bắt buộc' });
  steps.push({ label: '10. Xếp hạng và chờ giáo viên xác nhận', detail: 'Kết quả chỉ là gợi ý' });

  const conditionFlags = (text: string) => {
    const n = normalize(text);
    const flags: string[] = [];
    let usable = true;
    if (NEEDS_DEVICE.test(n) && !studentDevices) { flags.push('Cần học sinh thao tác thiết bị — điều kiện hiện tại không đáp ứng'); usable = false; }
    if (NEEDS_INTERNET.test(n) && c.internet === 'none') { flags.push('Cần Internet — lớp học không có Internet'); usable = false; }
    if (/tai khoan|dang ky|dang nhap/.test(n) && c.noPersonalAiAccounts) flags.push('Không dùng tài khoản cá nhân của học sinh');
    return { flags, usable };
  };

  const result: FilterResult = { steps, nls: [], ai: [], atm: [], messages, undetermined: [] };

  if (kinds.includes('nls')) {
    if (!pools.nls.length) messages.push(`Năng lực số: ${LEVEL_MISSING_MESSAGE}`);
    else if (!input.grade) messages.push('Năng lực số: hãy chọn khối lớp để lọc đúng bậc.');
    else if (!tiers.length) messages.push(`Năng lực số: chưa có ánh xạ bậc cho lớp ${input.grade} của ${input.level}.`);
    else {
      for (const x of pools.nls.filter((x) => tiers.includes(x.tier))) {
        const s = scoreAgainst(lessonTerms, lessonBigrams, `${x.text} ${x.behavior} ${x.componentName}`);
        if (s.score < minScore) continue;
        const cf = conditionFlags(`${x.text} ${x.behavior}`);
        result.nls.push({ item: x, ...s, ...cf });
      }
    }
  }
  if (kinds.includes('ai')) {
    if (!pools.ai.length) messages.push(`Giáo dục AI: ${LEVEL_MISSING_MESSAGE}`);
    else {
      const pool = pools.ai.filter((x) => !input.grade || x.grade === null || x.grade === input.grade);
      if (pool.some((x) => x.grade === null)) messages.push('Một số yêu cầu AI trong kho chưa gắn khối lớp — hãy cập nhật để lọc chính xác.');
      for (const x of pool) {
        const s = scoreAgainst(lessonTerms, lessonBigrams, `${x.text} ${x.topicName}`);
        if (s.score < minScore) continue;
        const cf = conditionFlags(x.text);
        if (x.extension) cf.flags.push('Nội dung MỞ RỘNG — không bắt buộc');
        result.ai.push({ item: x, ...s, ...cf });
      }
    }
  }
  if (kinds.includes('atm')) {
    if (!pools.atm.length) messages.push(`An toàn mạng: ${LEVEL_MISSING_MESSAGE}`);
    else for (const x of pools.atm) {
      const s = scoreAgainst(lessonTerms, lessonBigrams, `${x.topic} ${x.title} ${x.content}`);
      if (s.score < minScore) continue;
      result.atm.push({ item: x, ...s, ...conditionFlags(x.content) });
    }
  }
  const sort = <T>(xs: Candidate<T>[]) => xs.sort((a, b) => Number(b.usable) - Number(a.usable) || b.score - a.score);
  sort(result.nls); sort(result.ai); sort(result.atm);
  for (const k of kinds) if (!result[k].length) { result.undetermined.push(k); messages.push(`${INTEGRATION_LABEL[k]}: ${NO_MATCH_MESSAGE}.`); }
  return result;
}

/* ───────────────────────── Rà soát hồ sơ đã tích hợp ───────────────────────── */

export const REVIEW_CLASSES = [
  'Phù hợp', 'Mã không tồn tại trong kho', 'Sai khối lớp / bậc', 'Nhầm hệ thống mã',
  'Hoạt động của giáo viên, không phải học sinh', 'Học sinh thụ động, chưa thể hiện năng lực',
  'Thiếu nhiệm vụ / sản phẩm / đánh giá', 'Cần xác minh thêm',
] as const;
export type ReviewClass = (typeof REVIEW_CLASSES)[number];

export interface ReviewRow {
  line: number;
  code: string;
  system: 'NLS' | 'AI' | 'ATM?';
  context: string;
  classes: ReviewClass[];
  notes: string[];
  kbText: string;
}

export interface ReviewReport {
  rows: ReviewRow[];
  totalCodes: number;
  uniqueCodes: number;
  byClass: Record<string, number>;
  general: string[];
}

const NLS_ANY = /\b(\d{1,2}\.\d{1,2}\.[A-Z]{1,3}\d{1,2}[a-z])\b/g;
const AI_ANY = /\b(\d{1,2}\.[A-Z]\d{1,2}\.(?:MR)?\d{1,2})\b/g;
const ATM_FAKE = /\b(ATM[\s.-]?\d+[a-z]?)\b/gi;
const TEACHER = /(giao vien|gv)\s+(trinh chieu|su dung|dung|chieu|mo|gioi thieu|minh hoa|thiet ke|soan)/;
const STUDENT_ACTIVE = /(hoc sinh|hs|cac em|nhom)\s+(\S+\s+){0,3}(thuc hien|su dung|tao|tim|thuc hanh|thao tac|trao doi|danh gia|nhan biet|lua chon|trinh bay|chia se|kiem tra|phan loai|xu ly|giai thich|ve tranh|ve hinh|viet|go phim|luu|sap xep)\b/
const STUDENT_PASSIVE = /(hoc sinh|hs|cac em)\s+(xem|nghe|quan sat|theo doi|lang nghe)/;
const PRODUCT = /(san pham|phieu|danh gia|nhan xet|bang kiem|rubric|tieu chi|ket qua|bai lam)/;
const MANDATORY = /(bat buoc|yeu cau bat buoc)/;

export function reviewIntegration(text: string, kb: KnowledgeBase, input: Pick<IntegrationInput, 'level' | 'grade'>): ReviewReport {
  const lines = text.replace(/\r/g, '').split('\n');
  const rows: ReviewRow[] = [];
  const general: string[] = [];
  const tiers = input.grade ? tiersForGrade(kb, input.level, input.grade) : [];
  const nlsKb = kb.nls.filter((x) => x.level === input.level);
  const aiKb = kb.ai.filter((x) => x.level === input.level);
  if (!nlsKb.length && !aiKb.length) general.push(LEVEL_MISSING_MESSAGE);
  lines.forEach((raw, idx) => {
    const ctxRaw = [lines[idx - 1] ?? '', raw, lines[idx + 1] ?? ''].join(' ');
    const n = normalize(raw);
    const ctx = normalize(ctxRaw);
    const common = (row: ReviewRow) => {
      if (TEACHER.test(n) && !STUDENT_ACTIVE.test(n)) { row.classes.push('Hoạt động của giáo viên, không phải học sinh'); row.notes.push('Giáo viên dùng công nghệ không đồng nghĩa học sinh đạt năng lực.'); }
      if (STUDENT_PASSIVE.test(n) && !STUDENT_ACTIVE.test(n)) { row.classes.push('Học sinh thụ động, chưa thể hiện năng lực'); row.notes.push('Học sinh chỉ xem/nghe chưa thể hiện chỉ báo.'); }
      if (!PRODUCT.test(ctx)) { row.classes.push('Thiếu nhiệm vụ / sản phẩm / đánh giá'); row.notes.push('Cần nêu nhiệm vụ, sản phẩm và cách đánh giá của học sinh.'); }
    };
    for (const m of raw.matchAll(NLS_ANY)) {
      const code = m[1];
      const row: ReviewRow = { line: idx + 1, code, system: 'NLS', context: clean(raw).slice(0, 240), classes: [], notes: [], kbText: '' };
      const hit = nlsKb.find((x) => x.code === code);
      if (!nlsKb.length) { row.classes.push('Cần xác minh thêm'); row.notes.push('Kho chưa có dữ liệu NLS cho cấp học này.'); }
      else if (!hit) { row.classes.push('Mã không tồn tại trong kho'); row.notes.push('Không tìm thấy mã trong kho đã nhập.'); }
      else {
        row.kbText = hit.text;
        if (!hit.verified) { row.classes.push('Cần xác minh thêm'); row.notes.push('Mã có trong kho nhưng chưa được đối chiếu.'); }
        if (tiers.length && !tiers.includes(hit.tier)) { row.classes.push('Sai khối lớp / bậc'); row.notes.push(`Mã thuộc bậc ${hit.tier}, lớp ${input.grade} dùng ${tiers.join(', ')}.`); }
      }
      if (/(giao duc ai|tri tue nhan tao|\bai\b)/.test(n) && !/(nang luc so|nls)/.test(n)) { row.classes.push('Nhầm hệ thống mã'); row.notes.push('Mã có dạng năng lực số nhưng được ghi là nội dung giáo dục AI.'); }
      common(row);
      rows.push(row);
    }
    for (const m of raw.matchAll(AI_ANY)) {
      const code = m[1];
      const row: ReviewRow = { line: idx + 1, code, system: 'AI', context: clean(raw).slice(0, 240), classes: [], notes: [], kbText: '' };
      const hit = aiKb.find((x) => x.code === code);
      if (!aiKb.length) { row.classes.push('Cần xác minh thêm'); row.notes.push('Kho chưa có dữ liệu giáo dục AI cho cấp học này.'); }
      else if (!hit) { row.classes.push('Mã không tồn tại trong kho'); row.notes.push('Không tìm thấy mã trong kho đã nhập.'); }
      else {
        row.kbText = hit.text;
        if (!hit.verified) { row.classes.push('Cần xác minh thêm'); row.notes.push('Mã có trong kho nhưng chưa được đối chiếu.'); }
        if (input.grade && hit.grade !== null && hit.grade !== input.grade) { row.classes.push('Sai khối lớp / bậc'); row.notes.push(`Yêu cầu thuộc lớp ${hit.grade}, hồ sơ là lớp ${input.grade}.`); }
        if (hit.extension && MANDATORY.test(n)) { row.classes.push('Cần xác minh thêm'); row.notes.push('Yêu cầu MỞ RỘNG đang bị ghi là bắt buộc.'); }
      }
      if (/(nang luc so|\bnls\b)/.test(n) && !/(giao duc ai|tri tue nhan tao|\bai\b)/.test(n)) { row.classes.push('Nhầm hệ thống mã'); row.notes.push('Mã có dạng yêu cầu giáo dục AI nhưng được ghi là năng lực số.'); }
      common(row);
      rows.push(row);
    }
    for (const m of raw.matchAll(ATM_FAKE)) {
      rows.push({ line: idx + 1, code: m[1], system: 'ATM?', context: clean(raw).slice(0, 240), classes: ['Mã không tồn tại trong kho'], notes: ['Nội dung an toàn mạng không có hệ thống mã riêng trong kho — không tự đặt mã.'], kbText: '' });
    }
  });
  for (const r of rows) if (!r.classes.length) r.classes.push('Phù hợp');
  const byClass: Record<string, number> = {};
  for (const r of rows) for (const c of new Set(r.classes)) byClass[c] = (byClass[c] ?? 0) + 1;
  if (!rows.length) general.push('Không tìm thấy mã năng lực số hoặc mã yêu cầu giáo dục AI nào trong hồ sơ.');
  const unique = new Set(rows.map((r) => r.code));
  if (rows.length > 0 && rows.length / Math.max(1, lines.filter((l) => clean(l)).length) > 0.5) general.push('Mật độ mã rất cao so với nội dung — có nguy cơ tích hợp hình thức. Số lượng mã không phải thước đo chất lượng.');
  return { rows, totalCodes: rows.length, uniqueCodes: unique.size, byClass, general };
}

/* ───────────────────────── Thống kê (Dạng 5) ───────────────────────── */

export interface PlanStats {
  total: number;
  byKind: Record<IntegrationKind, number>;
  uniqueCodes: number;
  byLesson: { lesson: string; count: number }[];
  missingStudentTask: number;
  missingProduct: number;
  missingAssessment: number;
  unknownCodes: string[];
  notes: string[];
}

export function planStats(rows: PlanRow[], kb: KnowledgeBase): PlanStats {
  const byKind = { nls: 0, ai: 0, atm: 0 } as Record<IntegrationKind, number>;
  const lessons = new Map<string, number>();
  const known = new Set([...kb.nls, ...kb.ai].filter((x) => x.verified).map((x) => x.code));
  const unknown = new Set<string>();
  for (const r of rows) {
    byKind[r.kind]++;
    lessons.set(r.lesson || '(chưa ghi bài)', (lessons.get(r.lesson || '(chưa ghi bài)') ?? 0) + 1);
    if (r.code && r.kind !== 'atm' && !known.has(r.code)) unknown.add(r.code);
  }
  return {
    total: rows.length, byKind, uniqueCodes: new Set(rows.map((r) => r.code).filter(Boolean)).size,
    byLesson: [...lessons].map(([lesson, count]) => ({ lesson, count })),
    missingStudentTask: rows.filter((r) => !clean(r.studentTask)).length,
    missingProduct: rows.filter((r) => !clean(r.product)).length,
    missingAssessment: rows.filter((r) => !clean(r.assessment)).length,
    unknownCodes: [...unknown],
    notes: ['Số lượng mã chỉ phản ánh độ phủ, không phải thước đo chất lượng tích hợp.', 'Chất lượng thể hiện ở nhiệm vụ, sản phẩm và cách đánh giá học sinh.'],
  };
}
