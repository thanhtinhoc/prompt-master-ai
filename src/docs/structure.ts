import type { DocPara } from './docx';
import { clean, normalize, uid } from '../lib/text';

/** Mục trong cấu trúc biểu mẫu đã nhận diện */
export interface FormSection {
  id: string;
  number: string; // "I", "1.2", "a"
  title: string; // nguyên văn tiêu đề (kể cả số thứ tự)
  level: number; // 1..4
  guidance: string; // hướng dẫn viết (không phải nội dung cần viết)
  limit: string; // giới hạn dung lượng
  kind: 'section' | 'field' | 'table' | 'signature' | 'appendix';
  required: boolean;
}

const ROMAN = /^(?:PHẦN\s+)?([IVXLC]{1,6})[.\-–)]\s+\S/;
const NUM = /^(\d{1,2}(?:\.\d{1,2}){0,3})[.)]?\s+\S/;
const ALPHA = /^([a-zđ])[.)]\s+\S/;
const PART = /^(PHẦN|CHƯƠNG|MỤC|PHỤ LỤC)\s+([IVXLC\d]+|[A-ZĐ]+)?\b/i;

const GUIDE = /^\s*[(\[]?\s*(hướng dẫn|ghi chú|lưu ý|ghi rõ|nêu rõ|nêu|trình bày|mô tả|tác giả (ghi|nêu|trình bày)|yêu cầu:|chú ý)/i;
const LIMIT = /(không quá|tối đa|tối thiểu|từ\s*\d+\s*(đến|-)\s*\d+|khoảng)\s*\d*\s*(trang|từ|chữ|dòng|đoạn)/i;
const SIGN = /(người viết|người làm đơn|tác giả sáng kiến|ký,? ghi rõ họ tên|xác nhận của|thủ trưởng đơn vị|chủ tịch hội đồng|ký tên)/i;
const FIELD = /^[^.]{2,60}:\s*(\.{3,}|…+|_{3,})?\s*$/;

export function detectHeading(text: string, p?: Partial<DocPara>): { level: number; number: string } | null {
  const t = clean(text);
  if (!t || t.length > 180) return null;
  if (p?.style && /heading|tiêu đề|title|đề mục/i.test(p.style)) {
    const m = p.style.match(/(\d)/);
    return { level: m ? Math.min(4, Number(m[1])) : 1, number: (t.match(NUM)?.[1] ?? t.match(ROMAN)?.[1] ?? '') };
  }
  if (p?.outlineLevel !== undefined && p.outlineLevel < 6) return { level: Math.min(4, p.outlineLevel + 1), number: t.match(NUM)?.[1] ?? '' };
  const pm = t.match(PART);
  if (pm && t.length < 120) return { level: 1, number: pm[2] ?? '' };
  const rm = t.match(ROMAN);
  if (rm && t.length < 150) return { level: 1, number: rm[1] };
  const nm = t.match(NUM);
  if (nm && t.length < 150 && (p?.bold !== false || t.length < 90) && !/[.;]$/.test(t.slice(-1) === ':' ? '' : t)) {
    const depth = nm[1].split('.').length;
    return { level: Math.min(4, depth + 1), number: nm[1] };
  }
  const am = t.match(ALPHA);
  if (am && t.length < 100 && p?.bold) return { level: 4, number: am[1] };
  if (p?.bold && t.length < 90 && t === t.toUpperCase() && /[A-ZÀ-Ỹ]/.test(t)) return { level: 1, number: '' };
  return null;
}

/** Nhận diện cấu trúc từ đoạn DOCX (có định dạng) hoặc từ các dòng văn bản PDF/TXT */
export function detectStructure(input: DocPara[] | string): FormSection[] {
  const paras: Partial<DocPara>[] = typeof input === 'string'
    ? input.split('\n').filter((l) => !/^\[Trang \d+\]$/.test(l.trim())).map((text) => ({ text, bold: undefined as unknown as boolean }))
    : input.filter((p, i, arr) => !p.inTable || /^\s*(\d|[IVX]+\.)/.test(p.text)
      || (p.tableIndex !== undefined && arr.findIndex((q) => q.inTable && q.tableIndex === p.tableIndex) === i));
  const out: FormSection[] = [];
  let tableSeen = new Set<number>();
  for (const p of paras) {
    const text = clean(p.text);
    if (!text) continue;
    const cur = out[out.length - 1];
    if (typeof input !== 'string' && p.inTable && p.tableIndex !== undefined && !tableSeen.has(p.tableIndex) && cur) {
      tableSeen = new Set([...tableSeen, p.tableIndex]);
      out.push({ id: uid('fs_'), number: '', title: `[Bảng thuộc mục: ${cur.title.slice(0, 60)}]`, level: Math.min(4, cur.level + 1), guidance: '', limit: '', kind: 'table', required: true });
      continue;
    }
    if (SIGN.test(text) && text.length < 120) {
      out.push({ id: uid('fs_'), number: '', title: text, level: 2, guidance: '', limit: '', kind: 'signature', required: true });
      continue;
    }
    const h = detectHeading(text, p);
    if (h && !(GUIDE.test(text) && !h.number)) {
      const limit = text.match(LIMIT)?.[0] ?? '';
      out.push({ id: uid('fs_'), number: h.number, title: text, level: h.level, guidance: '', limit, kind: /^phụ lục/i.test(text) ? 'appendix' : 'section', required: true });
      continue;
    }
    if (FIELD.test(text) && text.length < 70) {
      out.push({ id: uid('fs_'), number: '', title: text.replace(/[.…_\s]+$/, ''), level: (cur?.level ?? 1) + 1, guidance: '', limit: '', kind: 'field', required: true });
      continue;
    }
    // Hướng dẫn viết thuộc mục hiện tại (in nghiêng, trong ngoặc, hoặc bắt đầu bằng từ hướng dẫn)
    if (cur && cur.kind !== 'signature' && (GUIDE.test(text) || p.italic || /^\(.*\)$/.test(text))) {
      cur.guidance = clean(`${cur.guidance} ${text}`);
      const lim = text.match(LIMIT)?.[0];
      if (lim && !cur.limit) cur.limit = lim;
    }
  }
  return out;
}

export function structureToText(sections: FormSection[]): string {
  return sections
    .map((s) => `${'  '.repeat(Math.max(0, s.level - 1))}${s.kind === 'table' ? '' : ''}${s.title}${s.kind !== 'section' ? ` {${KIND_LABEL[s.kind]}}` : ''}${s.limit ? ` [Giới hạn: ${s.limit}]` : ''}${s.guidance ? `\n${'  '.repeat(Math.max(0, s.level))}(Hướng dẫn của biểu mẫu — KHÔNG phải nội dung cần viết: ${s.guidance})` : ''}`)
    .join('\n');
}

export const KIND_LABEL: Record<FormSection['kind'], string> = {
  section: 'Mục',
  field: 'Trường thông tin',
  table: 'Bảng biểu',
  signature: 'Khối chữ ký',
  appendix: 'Phụ lục',
};

/** Kiểm tra kết quả AI có tuân thủ cấu trúc biểu mẫu đã khóa không */
export interface ComplianceIssue {
  type: 'missing' | 'order' | 'extra' | 'renamed';
  message: string;
}

function headingKey(t: string) {
  return normalize(t).replace(/^[#*\s]+/, '').replace(/[*:.\s]+$/, '');
}

function similar(a: string, b: string) {
  const A = new Set(a.split(' '));
  const B = new Set(b.split(' '));
  const inter = [...A].filter((x) => B.has(x)).length;
  return inter / Math.max(1, Math.max(A.size, B.size));
}

export function checkStructureCompliance(resultText: string, sections: FormSection[]): ComplianceIssue[] {
  const lines = resultText.split('\n').map((l) => l.trim()).filter(Boolean);
  const issues: ComplianceIssue[] = [];
  const required = sections.filter((s) => s.kind === 'section' || s.kind === 'appendix');
  const positions: number[] = [];
  for (const s of required) {
    const key = headingKey(s.title);
    let pos = lines.findIndex((l) => headingKey(l) === key || (key.length > 8 && headingKey(l).startsWith(key)));
    if (pos < 0) {
      const near = lines.findIndex((l) => l.length < 200 && similar(headingKey(l), key) >= 0.6);
      if (near >= 0) {
        issues.push({ type: 'renamed', message: `Mục "${s.title}" có thể đã bị đổi tên thành "${lines[near].slice(0, 100)}".` });
        pos = near;
      } else issues.push({ type: 'missing', message: `Thiếu mục bắt buộc: "${s.title}".` });
    }
    positions.push(pos);
  }
  let last = -1;
  required.forEach((s, i) => {
    const p = positions[i];
    if (p < 0) return;
    if (p < last) issues.push({ type: 'order', message: `Mục "${s.title}" xuất hiện sai thứ tự so với biểu mẫu.` });
    last = Math.max(last, p);
  });
  // Đề mục lạ (dạng heading markdown hoặc số La Mã) không có trong biểu mẫu
  const known = new Set(required.map((s) => headingKey(s.title)));
  for (const l of lines) {
    const isHead = /^#{1,4}\s/.test(l) || ROMAN.test(l.replace(/^[#*\s]+/, ''));
    if (!isHead) continue;
    const k = headingKey(l);
    if (/^phan \d|^bang|^ket qua|^phu luc/.test(k) && !known.has(k)) continue;
    if (![...known].some((x) => x === k || k.startsWith(x) || similar(x, k) >= 0.6)) issues.push({ type: 'extra', message: `Đề mục không có trong biểu mẫu: "${l.slice(0, 100)}".` });
  }
  return issues;
}

/** So sánh đề mục giữa biểu mẫu và văn bản hướng dẫn để chỉ ra điểm không thống nhất */
export function compareFormWithGuideline(form: FormSection[], guideline: FormSection[]): string[] {
  const out: string[] = [];
  const f = form.filter((s) => s.kind === 'section').map((s) => ({ s, k: headingKey(s.title).replace(/^([ivxlc]+|\d+(\.\d+)*)[.)]?\s+/, '') }));
  const g = guideline.filter((s) => s.kind === 'section').map((s) => ({ s, k: headingKey(s.title).replace(/^([ivxlc]+|\d+(\.\d+)*)[.)]?\s+/, '') }));
  for (const x of g) if (!f.some((y) => similar(x.k, y.k) >= 0.6)) out.push(`Văn bản hướng dẫn có mục "${x.s.title}" nhưng biểu mẫu không có mục tương ứng.`);
  for (const y of f) if (g.length && !g.some((x) => similar(x.k, y.k) >= 0.6)) out.push(`Biểu mẫu có mục "${y.s.title}" nhưng văn bản hướng dẫn không đề cập.`);
  return out;
}
