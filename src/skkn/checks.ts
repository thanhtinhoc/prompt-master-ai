import { calcTable, checkNarrative } from '../analysis/stats';
import { checkStructureCompliance, type ComplianceIssue } from '../docs/structure';
import { clean, normalize, uid } from '../lib/text';
import type { RubricCriterion, SkknProject } from './model';

/** Các kiểm tra cục bộ của SKKN PRO — chỉ dựa trên dữ liệu người dùng nhập, không gọi dịch vụ ngoài. */

export type Severity = 'error' | 'warning' | 'info';
export interface SkknIssue {
  code: string;
  severity: Severity;
  message: string;
  hint?: string;
}

const has = (s?: string) => !!clean(s);

const writingNeeds = ['writeByTitle', 'writeByForm', 'upgrade', 'convertForm', 'shorten'];

export function missingInfo(p: SkknProject): SkknIssue[] {
  const out: SkknIssue[] = [];
  const i = p.info;
  const needWriting = p.needs.some((n) => writingNeeds.includes(n));
  if (p.hasTitle && !has(p.title) && p.needs.some((n) => n !== 'ideate')) out.push({ code: 'title', severity: 'error', message: 'Chưa nhập tên sáng kiến.', hint: 'Nhập chính xác tên đã chốt, hoặc chọn "Chưa có tên sáng kiến" để được gợi ý.' });
  if (!p.hasTitle && !p.needs.includes('ideate')) out.push({ code: 'need-ideate', severity: 'info', message: 'Bạn chưa có tên — nên chọn nhu cầu "Chưa có tên sáng kiến".' });
  const basic: [string, string][] = [['position', 'Vị trí công tác'], ['level', 'Cấp học'], ['subject', 'Môn học / lĩnh vực']];
  for (const [k, l] of basic) if (!has(i[k])) out.push({ code: `info-${k}`, severity: 'warning', message: `Thiếu: ${l}.` });
  if (needWriting) {
    const w: [string, string][] = [['applyScope', 'Phạm vi áp dụng'], ['target', 'Đối tượng áp dụng'], ['period', 'Thời gian áp dụng'], ['status', 'Thực trạng trước khi áp dụng']];
    for (const [k, l] of w) if (!has(i[k])) out.push({ code: `info-${k}`, severity: 'warning', message: `Thiếu: ${l}.`, hint: 'AI sẽ chỉ để chỗ trống [CẦN BỔ SUNG], không tự bịa.' });
    if (p.solutions.length === 0) out.push({ code: 'solutions', severity: 'error', message: 'Chưa có giải pháp nào.', hint: 'Thêm ít nhất một giải pháp với các bước thực hiện cụ thể.' });
    for (const s of p.solutions) if (!has(s.steps)) out.push({ code: `sol-steps:${s.id}`, severity: 'warning', message: `${s.name || 'Giải pháp'}: chưa mô tả các bước thực hiện.` });
    const hasData = p.tables.some((t) => t.rows.some((r) => r.before !== null || r.after !== null));
    if (!hasData && !has(i.resultsText)) out.push({ code: 'results', severity: 'warning', message: 'Chưa có số liệu hay mô tả kết quả.', hint: 'Không có số liệu thật thì chỉ nên tạo bảng trống, phiếu khảo sát và kế hoạch thu thập.' });
  }
  if (p.needs.includes('writeByForm') && !p.formConfirmed) out.push({ code: 'form', severity: 'warning', message: 'Chưa xác nhận cấu trúc biểu mẫu.', hint: 'Tải biểu mẫu (nhóm A), kiểm tra cấu trúc nhận diện được rồi bấm "Xác nhận & khóa".' });
  if (p.needs.includes('rubric') && !p.rubricConfirmed) out.push({ code: 'rubric', severity: 'warning', message: 'Chưa có / chưa xác nhận phiếu chấm.', hint: 'Không có phiếu chấm thì chỉ dùng tiêu chí tham khảo, ghi rõ là tham khảo.' });
  if (p.needs.includes('evidence') && p.evidence.length === 0) out.push({ code: 'evidence', severity: 'warning', message: 'Chưa có minh chứng nào trong danh mục.' });
  return out;
}

function grades(s: string): Set<string> {
  return new Set([...normalize(s).matchAll(/lop\s*(\d{1,2})/g)].map((m) => m[1]));
}

export function detectConflicts(p: SkknProject): SkknIssue[] {
  const out: SkknIssue[] = [];
  for (const s of p.solutions) {
    if (s.status === 'planned' && has(s.result)) out.push({ code: `planned-result:${s.id}`, severity: 'error', message: `"${s.name}" đang ở trạng thái DỰ KIẾN nhưng lại có kết quả.`, hint: 'Giải pháp chưa thực hiện không thể có kết quả. Đổi trạng thái hoặc xóa kết quả.' });
  }
  if (p.solutions.length > 0 && p.solutions.every((s) => s.status === 'planned') && (has(p.info.resultsText) || p.tables.some((t) => t.rows.some((r) => r.after !== null)))) {
    out.push({ code: 'all-planned', severity: 'error', message: 'Tất cả giải pháp đều là dự kiến nhưng đã có kết quả "sau áp dụng".', hint: 'Kiểm tra lại trạng thái giải pháp.' });
  }
  if (has(p.title)) {
    const tg = grades(p.title);
    const sg = grades(`${p.info.applyScope ?? ''} ${p.info.target ?? ''}`);
    if (tg.size && sg.size && ![...tg].some((g) => sg.has(g))) out.push({ code: 'title-scope', severity: 'warning', message: `Tên sáng kiến nói đến lớp ${[...tg].join(', ')} nhưng phạm vi/đối tượng là lớp ${[...sg].join(', ')}.`, hint: 'Không tự đổi tên. Kiểm tra lại phạm vi hoặc cân nhắc điều chỉnh tên (do bạn quyết định).' });
  }
  for (const t of p.tables) {
    const c = calcTable(t);
    for (const iss of c.issues) if (iss.level !== 'info') out.push({ code: `table:${t.id}:${iss.message.slice(0, 30)}`, severity: iss.level === 'error' ? 'error' : 'warning', message: `[${t.name}] ${iss.message}` });
    if (has(t.note)) for (const m of checkNarrative(t.note, t, c.rows)) out.push({ code: `narr:${t.id}:${m.slice(0, 20)}`, severity: 'warning', message: `[${t.name}] ${m}` });
  }
  return out;
}

const DATE_RE = /(?:(\d{1,2})\s*[/.-]\s*)?(\d{1,2})\s*[/.-]\s*(\d{4})|(?:tháng\s*(\d{1,2})\s*(?:năm|\/)\s*)(\d{4})|\b(20\d{2})\b/gi;
function toMonths(s: string): number[] {
  const out: number[] = [];
  for (const m of s.matchAll(DATE_RE)) {
    if (m[3]) out.push(Number(m[3]) * 12 + Number(m[2]) - 1);
    else if (m[5]) out.push(Number(m[5]) * 12 + Number(m[4]) - 1);
    else if (m[6]) out.push(Number(m[6]) * 12);
  }
  return out;
}

export function checkEvidence(p: SkknProject): SkknIssue[] {
  const out: SkknIssue[] = [];
  const codes = new Map<string, number>();
  for (const e of p.evidence) codes.set(e.code.toUpperCase(), (codes.get(e.code.toUpperCase()) ?? 0) + 1);
  for (const [c, n] of codes) if (n > 1) out.push({ code: `ev-dup:${c}`, severity: 'error', message: `Mã minh chứng ${c} bị trùng (${n} lần).` });
  const names = new Map<string, string>();
  for (const e of p.evidence) {
    const k = normalize(e.name);
    if (k && names.has(k)) out.push({ code: `ev-dupname:${e.code}`, severity: 'warning', message: `${e.code} trùng tên với ${names.get(k)} — có thể là minh chứng lặp.` });
    else if (k) names.set(k, e.code);
    if (!has(e.name)) out.push({ code: `ev-noname:${e.code}`, severity: 'warning', message: `${e.code} chưa có tên minh chứng.` });
    if (!has(e.supports)) out.push({ code: `ev-nosupport:${e.code}`, severity: 'info', message: `${e.code} chưa ghi rõ chứng minh cho nhận định nào.` });
  }
  const referenced = new Set<string>();
  const refText = [...p.solutions.map((s) => s.evidenceCodes), p.draft].join(' ');
  for (const m of refText.toUpperCase().matchAll(/MC\s?0*(\d{1,3})/g)) referenced.add(`MC${m[1].padStart(2, '0')}`);
  for (const r of referenced) if (!codes.has(r)) out.push({ code: `ev-missing:${r}`, severity: 'error', message: `Có viện dẫn ${r} nhưng danh mục không có minh chứng này.` });
  for (const e of p.evidence) if (!referenced.has(e.code.toUpperCase()) && !has(e.supports)) out.push({ code: `ev-unused:${e.code}`, severity: 'info', message: `${e.code} chưa được sử dụng ở giải pháp/nội dung nào.` });
  for (const s of p.solutions) {
    if (s.status !== 'planned' && has(s.result) && !has(s.evidenceCodes)) out.push({ code: `sol-noev:${s.id}`, severity: 'warning', message: `"${s.name}" có kết quả nhưng chưa gắn minh chứng.` });
    if (s.status === 'planned' && has(s.evidenceCodes)) out.push({ code: `sol-planned-ev:${s.id}`, severity: 'warning', message: `"${s.name}" là dự kiến nhưng gắn minh chứng — kiểm tra lại (minh chứng kết quả không thể có trước khi thực hiện).` });
  }
  const period = toMonths(p.info.period ?? '');
  if (period.length >= 2) {
    const [from, to] = [Math.min(...period), Math.max(...period) + 11];
    for (const e of p.evidence) {
      const t = toMonths(e.time);
      if (t.length && t.every((x) => x < from - 0 || x > to)) out.push({ code: `ev-period:${e.code}`, severity: 'warning', message: `${e.code} có thời gian "${e.time}" nằm ngoài thời gian áp dụng (${p.info.period}).` });
    }
  }
  return out;
}

export interface ClaimRow { claim: string; codes: string[]; status: 'ok' | 'missing' | 'unknown-code' }
/** Bảng đối chiếu nhận định ↔ minh chứng từ bản thảo */
export function claimEvidenceTable(p: SkknProject, text = p.draft): ClaimRow[] {
  const known = new Set(p.evidence.map((e) => e.code.toUpperCase()));
  const rows: ClaimRow[] = [];
  const sentences = text.replace(/\r/g, '').split(/(?<=[.!?…])\s+|\n+/).map(clean).filter(Boolean);
  const CLAIM = /(tăng|giảm|đạt|cải thiện|nâng cao|tiến bộ|hiệu quả|\d+([.,]\d+)?\s*%|học sinh .* (biết|có thể|chủ động))/i;
  for (const s of sentences) {
    if (!CLAIM.test(s) || s.length < 25 || /^#/.test(s)) continue;
    const codes = [...s.toUpperCase().matchAll(/MC\s?0*(\d{1,3})/g)].map((m) => `MC${m[1].padStart(2, '0')}`);
    rows.push({ claim: s.slice(0, 220), codes, status: codes.length === 0 ? 'missing' : codes.every((c) => known.has(c)) ? 'ok' : 'unknown-code' });
  }
  return rows;
}

const ABSOLUTE = [
  /hoàn toàn mới/i, /chưa (từng )?có ai/i, /duy nhất/i, /đầu tiên (trên|tại|ở) (cả nước|việt nam|thế giới)/i, /tuyệt đối/i,
  /\b100\s*%\s*(học sinh|hs)?\s*(đều )?(tiến bộ|đạt|thành thạo|yêu thích)/i, /chắc chắn (sẽ )?(đạt|được công nhận)/i, /bảo đảm (đạt|được công nhận)/i,
];
const FAKE_CHECK = [/turnitin/i, /(tỷ lệ|tỉ lệ) (trùng lặp|đạo văn)\s*(là|:)?\s*\d/i, /100\s*%\s*nguyên bản/i, /không (hề )?(có )?đạo văn/i, /đã kiểm tra (trên )?internet/i];

/** Số "có nghĩa" trong văn bản (bỏ năm, số thứ tự mục) */
function numbersIn(text: string): Set<string> {
  const out = new Set<string>();
  for (const m of text.matchAll(/(?<![\w.,/])(\d{1,6}(?:[.,]\d{1,2})?)\s*(%|học sinh|hs|em|lớp|giờ|phút|đồng|triệu|bài|phiếu)/gi)) out.add(m[1].replace(',', '.'));
  return out;
}

/** Kiểm tra kết quả AI dán về: đổi tên, sai cấu trúc, số liệu lạ, khẳng định tuyệt đối, tự nhận "đã kiểm tra đạo văn" */
export function checkAiResult(text: string, p: SkknProject): { issues: SkknIssue[]; structure: ComplianceIssue[] } {
  const issues: SkknIssue[] = [];
  if (has(p.title) && p.titleLocks.keepExact) {
    const nt = normalize(p.title);
    if (!normalize(text).includes(nt)) {
      issues.push({ code: 'title-missing', severity: 'error', message: 'Không tìm thấy nguyên văn tên sáng kiến trong kết quả — có thể AI đã đổi tên.', hint: `Tên đã khóa: "${p.title}". Yêu cầu AI giữ nguyên chính xác.` });
    }
    const m = text.match(/tên (sáng kiến|đề tài)\s*[:：]\s*["“]?([^\n"”]+)/i);
    if (m && normalize(m[2]).replace(/[.\s]+$/, '') !== nt.replace(/[.\s]+$/, '')) issues.push({ code: 'title-changed', severity: 'error', message: `Kết quả ghi tên sáng kiến khác tên đã khóa: "${clean(m[2])}".` });
  }
  for (const re of ABSOLUTE) {
    const m = text.match(re);
    if (m) issues.push({ code: `abs:${re.source.slice(0, 12)}`, severity: 'warning', message: `Có khẳng định tuyệt đối/khó kiểm chứng: "${m[0]}".`, hint: 'Thay bằng cách diễn đạt có giới hạn, gắn số liệu và minh chứng.' });
  }
  for (const re of FAKE_CHECK) {
    const m = text.match(re);
    if (m) issues.push({ code: `fakecheck:${re.source.slice(0, 12)}`, severity: 'error', message: `Kết quả có nội dung về kiểm tra đạo văn/trùng lặp không thể xác minh: "${m[0]}".`, hint: 'Không đưa kết luận "không đạo văn", "Turnitin", tỷ lệ trùng lặp vào hồ sơ nếu không có kết quả kiểm tra thật.' });
  }
  // Số liệu không có trong dữ liệu đầu vào
  const source = [JSON.stringify(p.info), ...p.solutions.map((s) => `${s.result} ${s.steps}`), ...p.docs.map((d) => d.text)].join('\n');
  const known = numbersIn(source);
  for (const t of p.tables) {
    const c = calcTable(t);
    for (const v of [t.totalBefore, t.totalAfter, c.sumBefore, c.sumAfter]) if (v !== null && v !== undefined) known.add(String(v));
    for (const r of c.rows) for (const v of [r.row.before, r.row.after, r.pBefore, r.pAfter, r.absDiff, r.ppDiff, r.relChange]) if (v !== null && v !== undefined) {
      known.add(String(v));
      known.add(String(Math.round(v)));
      known.add(String(Math.abs(v)));
      known.add(v.toFixed(1).replace(/\.0$/, ''));
    }
  }
  const unknown = [...numbersIn(text)].filter((n) => !known.has(n) && !known.has(String(Number(n))));
  if (unknown.length) issues.push({ code: 'unknown-numbers', severity: 'warning', message: `Kết quả có ${unknown.length} số liệu không có trong dữ liệu bạn cung cấp: ${unknown.slice(0, 8).join(', ')}${unknown.length > 8 ? '…' : ''}.`, hint: 'Có thể AI tự tạo số liệu. Đối chiếu lại; xóa hoặc thay bằng số liệu thật.' });
  const codes = new Set(p.evidence.map((e) => e.code.toUpperCase()));
  const used = [...new Set([...text.toUpperCase().matchAll(/MC\s?0*(\d{1,3})/g)].map((m) => `MC${m[1].padStart(2, '0')}`))];
  const fake = used.filter((c) => !codes.has(c));
  if (fake.length) issues.push({ code: 'unknown-evidence', severity: 'error', message: `Kết quả viện dẫn minh chứng không có trong danh mục: ${fake.join(', ')}.` });
  for (const s of p.solutions.filter((x) => x.status === 'planned' && x.name)) {
    const idx = normalize(text).indexOf(normalize(s.name));
    if (idx >= 0) {
      const around = normalize(text).slice(idx, idx + 600);
      if (/(da thuc hien|da ap dung|ket qua cho thay|sau khi ap dung)/.test(around) && !/(du kien|se thuc hien|ke hoach)/.test(around)) issues.push({ code: `planned-done:${s.id}`, severity: 'error', message: `"${s.name}" là giải pháp DỰ KIẾN nhưng kết quả mô tả như đã thực hiện.` });
    }
  }
  const placeholders = (text.match(/\[CẦN (BỔ SUNG|XÁC MINH)[^\]]*\]/g) ?? []).length;
  if (placeholders) issues.push({ code: 'placeholders', severity: 'info', message: `Còn ${placeholders} chỗ đánh dấu [CẦN BỔ SUNG]/[CẦN XÁC MINH] — tác giả cần điền trước khi nộp.` });
  const structure = p.formConfirmed && p.formSections.length ? checkStructureCompliance(text, p.formSections) : [];
  return { issues, structure };
}

/** Nhận diện tiêu chí chấm từ văn bản phiếu chấm (các dòng có "... điểm") */
export function detectRubric(text: string): { criteria: RubricCriterion[]; total: number | null; thresholds: string[]; notes: string[] } {
  const criteria: RubricCriterion[] = [];
  const thresholds: string[] = [];
  const notes: string[] = [];
  let total: number | null = null;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = clean(raw.replace(/\t+/g, ' | '));
    if (!line) continue;
    if (/(tổng( cộng| điểm)?)\s*[:|]?\s*(\d+([.,]\d+)?)\s*điểm/i.test(line) && !/tiêu chí/i.test(line)) {
      total = Number(line.match(/(\d+([.,]\d+)?)\s*điểm/i)![1].replace(',', '.'));
      continue;
    }
    if (/(xếp loại|đạt (yêu cầu|loại)|từ \d+ điểm|trở lên|dưới \d+ điểm)/i.test(line)) {
      thresholds.push(line);
      continue;
    }
    const m = line.match(/^(?:[-•*]|\d+(?:\.\d+)*[.)]?|[a-zđ][.)])?\s*(.{4,160}?)\s*[:|(–-]*\s*(?:tối đa|max)?\s*[:|]?\s*(\d+([.,]\d+)?)\s*điểm\)?\s*(.*)$/i);
    if (m && !/^tổng/i.test(m[1])) {
      criteria.push({ id: uid('rc_'), name: clean(m[1]).replace(/[:|–-]+$/, '').trim(), max: Number(m[2].replace(',', '.')), conditions: clean(m[4]) });
      continue;
    }
    if (/(không (được )?chấm|loại|không xét|minh chứng|điều kiện)/i.test(line) && line.length < 220) notes.push(line);
  }
  return { criteria, total, thresholds, notes };
}

export function rubricTotal(r: RubricCriterion[]): number {
  return r.reduce((s, c) => s + (c.max ?? 0), 0);
}
