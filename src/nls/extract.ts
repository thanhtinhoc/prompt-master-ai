import { clean, normalize, uid } from '../lib/text';
import type { AiRequirement, AtmItem, KbDoc, KnowledgeBase, Level, NlsIndicator, SourceRef } from './model';

/**
 * Trích xuất ỨNG VIÊN mã từ văn bản tài liệu do người dùng tải lên.
 * Kết quả luôn ở trạng thái verified=false — người dùng phải đối chiếu từng mục với tài liệu gốc.
 * Không suy diễn nội dung từ cấu trúc mã; nội dung lấy nguyên văn các dòng đi kèm mã.
 */

export const NLS_CODE_RE = /^\s*(\d{1,2})\.(\d{1,2})\.([A-Z]{1,3}\d{1,2})([a-z])\b[.:)]?\s*(.*)$/;
export const AI_CODE_RE = /^\s*(\d{1,2})\.([A-Z]\d{1,2})\.(MR)?(\d{1,2})\b[.:)]?\s*(.*)$/;
const PAGE_RE = /^\[Trang (\d+)\]$/;
const DOMAIN_RE = /^\s*(\d{1,2})\.\s+([A-ZÀ-Ỹ Đ][^.]{3,120})$/;
const COMPONENT_RE = /^\s*(\d{1,2})\.(\d{1,2})\.?\s+([A-ZÀ-ỸĐ][^\n]{3,160})$/;
const GRADE_RE = /^\s*(?:lớp|khối)\s+(\d{1,2})\b/i;
const AI_TOPIC_RE = /^\s*(?:chủ đề\s+)?([A-Z])(\d{1,2})?[.:]\s+(.{3,120})$/;
const AI_COMP_RE = /\b(NL[a-d])\b/;

interface Ctx { page: number | null; section: string }

function ref(doc: Pick<KbDoc, 'id' | 'name'>, c: Ctx): SourceRef {
  return { docId: doc.id, docName: doc.name, page: c.page, section: c.section };
}

const isBoundary = (l: string) => NLS_CODE_RE.test(l) || AI_CODE_RE.test(l) || PAGE_RE.test(l.trim()) || DOMAIN_RE.test(l) || COMPONENT_RE.test(l) || GRADE_RE.test(l);

export function extractNlsCandidates(text: string, doc: Pick<KbDoc, 'id' | 'name'>, level: Level): NlsIndicator[] {
  const lines = text.replace(/\r/g, '').split('\n');
  const out: NlsIndicator[] = [];
  const ctx: Ctx = { page: null, section: '' };
  let domain = { code: '', name: '' };
  let comp = { code: '', name: '' };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const pm = l.trim().match(PAGE_RE);
    if (pm) { ctx.page = Number(pm[1]); continue; }
    const m = l.match(NLS_CODE_RE);
    if (m) {
      let body = clean(m[5]);
      let j = i + 1;
      while (j < lines.length && !isBoundary(lines[j]) && body.length < 600 && clean(lines[j])) body = clean(`${body} ${lines[j]}`), j++;
      i = j - 1;
      const code = `${m[1]}.${m[2]}.${m[3]}${m[4]}`;
      out.push({
        id: uid('nls_'), level, tier: m[3], domainCode: m[1], domainName: domain.code === m[1] ? domain.name : '',
        componentCode: `${m[1]}.${m[2]}`, componentName: comp.code === `${m[1]}.${m[2]}` ? comp.name : '',
        code, text: body, behavior: '', source: ref(doc, { ...ctx, section: comp.name || domain.name }), verified: false,
      });
      continue;
    }
    const cm = l.match(COMPONENT_RE);
    if (cm) { comp = { code: `${cm[1]}.${cm[2]}`, name: clean(cm[3]) }; continue; }
    const dm = l.match(DOMAIN_RE);
    if (dm) { domain = { code: dm[1], name: clean(dm[2]) }; }
  }
  return out;
}

export function extractAiCandidates(text: string, doc: Pick<KbDoc, 'id' | 'name'>, level: Level): AiRequirement[] {
  const lines = text.replace(/\r/g, '').split('\n');
  const out: AiRequirement[] = [];
  const ctx: Ctx = { page: null, section: '' };
  let grade: number | null = null;
  let competency = '';
  const topics = new Map<string, string>();
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const pm = l.trim().match(PAGE_RE);
    if (pm) { ctx.page = Number(pm[1]); continue; }
    const gm = l.match(GRADE_RE);
    if (gm) { grade = Number(gm[1]); continue; }
    const m = l.match(AI_CODE_RE);
    if (m) {
      let body = clean(m[5]);
      let j = i + 1;
      while (j < lines.length && !isBoundary(lines[j]) && body.length < 600 && clean(lines[j])) body = clean(`${body} ${lines[j]}`), j++;
      i = j - 1;
      const comp = body.match(AI_COMP_RE)?.[1] ?? competency;
      out.push({
        id: uid('ai_'), level, grade, competency: comp, topicCode: m[2], topicName: topics.get(m[2]) ?? topics.get(m[2][0]) ?? '',
        code: `${m[1]}.${m[2]}.${m[3] ?? ''}${m[4]}`, text: body, extension: !!m[3],
        source: ref(doc, { ...ctx, section: grade ? `Lớp ${grade}` : '' }), verified: false,
      });
      continue;
    }
    const cm = l.match(AI_COMP_RE);
    if (cm && l.length < 160) competency = cm[1];
    const tm = l.match(AI_TOPIC_RE);
    if (tm && l.length < 140) topics.set(`${tm[1]}${tm[2] ?? ''}`, clean(tm[3]));
  }
  return out;
}

/** Nhập bảng do người dùng chuẩn bị (CSV/XLSX/JSON) — tiêu đề cột linh hoạt */
const ALIASES: Record<string, string[]> = {
  code: ['ma', 'ma chi bao', 'ma yeu cau', 'ma chi so', 'code'],
  text: ['noi dung', 'chi bao', 'yeu cau can dat', 'mo ta', 'text', 'yeu cau'],
  tier: ['bac', 'muc', 'cap do', 'tier'],
  domainName: ['mien', 'mien nang luc', 'linh vuc'],
  componentName: ['thanh phan', 'nang luc thanh phan'],
  behavior: ['bieu hien', 'hanh vi'],
  grade: ['lop', 'khoi', 'khoi lop', 'grade'],
  competency: ['nang luc', 'nl', 'competency'],
  topicName: ['chu de', 'mach noi dung', 'topic'],
  extension: ['mo rong', 'extension', 'loai'],
  page: ['trang', 'page'],
  topic: ['chu de atm'],
  title: ['tieu de', 'ten'],
  content: ['noi dung atm'],
};
function pick(row: Record<string, unknown>, key: string): string {
  const keys = Object.keys(row);
  for (const a of ALIASES[key] ?? [key]) {
    const k = keys.find((x) => normalize(x) === a);
    if (k !== undefined && row[k] !== null && row[k] !== undefined) return clean(String(row[k]));
  }
  return '';
}

export function rowsFromMatrix(rows: (string | number | null)[][]): Record<string, string>[] {
  const [head, ...rest] = rows;
  if (!head) return [];
  return rest.filter((r) => r.some((c) => c !== null && c !== '')).map((r) => Object.fromEntries(head.map((h, i) => [String(h ?? `Cột ${i + 1}`), r[i] === null || r[i] === undefined ? '' : String(r[i])])));
}

export function parseCsv(text: string): (string | null)[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  const sep = (text.split('\n')[0].match(/;/g)?.length ?? 0) > (text.split('\n')[0].match(/,/g)?.length ?? 0) ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); out.push(row); row = []; cell = ''; } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}

export function importRows(rows: Record<string, unknown>[], kind: 'nls' | 'ai' | 'atm', doc: Pick<KbDoc, 'id' | 'name'>, level: Level): { items: (NlsIndicator | AiRequirement | AtmItem)[]; errors: string[] } {
  const items: (NlsIndicator | AiRequirement | AtmItem)[] = [];
  const errors: string[] = [];
  rows.forEach((r, i) => {
    const src = { docId: doc.id, docName: doc.name, page: Number(pick(r, 'page')) || null, section: '' };
    if (kind === 'atm') {
      const title = pick(r, 'title') || pick(r, 'text');
      if (!title) return void errors.push(`Dòng ${i + 2}: thiếu tiêu đề/nội dung.`);
      items.push({ id: uid('atm_'), topic: pick(r, 'topic') || pick(r, 'topicName'), title, content: pick(r, 'content') || pick(r, 'text'), grades: pick(r, 'grade'), level, source: src, verified: false });
      return;
    }
    const code = pick(r, 'code');
    const text = pick(r, 'text');
    if (!code || !text) return void errors.push(`Dòng ${i + 2}: thiếu ${!code ? 'mã' : 'nội dung'}.`);
    if (kind === 'nls') {
      const m = code.match(/^(\d{1,2})\.(\d{1,2})\.([A-Z]{1,3}\d{1,2})[a-z]$/);
      if (!m) return void errors.push(`Dòng ${i + 2}: mã "${code}" không đúng dạng mã năng lực số (vd 1.1.CB1a) — bỏ qua.`);
      items.push({ id: uid('nls_'), level, tier: pick(r, 'tier') || m[3], domainCode: m[1], domainName: pick(r, 'domainName'), componentCode: `${m[1]}.${m[2]}`, componentName: pick(r, 'componentName'), code, text, behavior: pick(r, 'behavior'), source: src, verified: false });
    } else {
      const m = code.match(/^(\d{1,2})\.([A-Z]\d{1,2})\.(MR)?(\d{1,2})$/);
      if (!m) return void errors.push(`Dòng ${i + 2}: mã "${code}" không đúng dạng yêu cầu giáo dục AI (vd 2.D1.1, 2.D1.MR1) — bỏ qua.`);
      const ext = pick(r, 'extension');
      items.push({ id: uid('ai_'), level, grade: Number(pick(r, 'grade')) || null, competency: pick(r, 'competency'), topicCode: m[2], topicName: pick(r, 'topicName'), code, text, extension: ext ? /^(1|x|có|co|mở rộng|mo rong|true)$/i.test(ext) : !!m[3], source: src, verified: false });
    }
  });
  return { items, errors };
}

/** Cảnh báo khi cùng mã có nội dung khác nhau giữa các nguồn */
export function findConflicts(kb: KnowledgeBase): string[] {
  const out: string[] = [];
  const check = (list: { code: string; text: string; level: Level; source: SourceRef }[], label: string) => {
    const by = new Map<string, typeof list>();
    for (const x of list) by.set(`${x.level}|${x.code}`, [...(by.get(`${x.level}|${x.code}`) ?? []), x]);
    for (const [k, xs] of by) {
      const texts = new Set(xs.map((x) => normalize(x.text)));
      if (texts.size > 1) out.push(`${label} ${k.split('|')[1]} (${k.split('|')[0]}) có ${texts.size} nội dung khác nhau giữa các nguồn: ${[...new Set(xs.map((x) => x.source.docName))].join('; ')}. Cần xác định nguồn có hiệu lực.`);
    }
  };
  check(kb.nls, 'Mã NLS');
  check(kb.ai, 'Mã AI');
  return out;
}

/** Hợp nhất ứng viên vào kho, bỏ trùng tuyệt đối (cùng mã, cùng nội dung, cùng nguồn) */
export function mergeCandidates<T extends { code?: string; text?: string; title?: string; source: SourceRef }>(existing: T[], incoming: T[]): { list: T[]; added: number; skipped: number } {
  const key = (x: T) => `${x.code ?? x.title}|${normalize(x.text ?? '')}|${x.source.docId}`;
  const seen = new Set(existing.map(key));
  const list = [...existing];
  let added = 0;
  for (const x of incoming) if (!seen.has(key(x))) { list.push(x); seen.add(key(x)); added++; }
  return { list, added, skipped: incoming.length - added };
}
