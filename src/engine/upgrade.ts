import type { BuildResult, Level, PromptSections, StyleOption } from '../types';
import { buildPrompt, SECTION_TITLES } from './builder';
import { normalize } from '../lib/text';

const HEADING_ALIASES: Record<keyof PromptSections, string[]> = {
  role: ['vai tro', 'role', 'persona'],
  context: ['boi canh', 'context', 'hoan canh'],
  goal: ['muc tieu', 'goal', 'objective', 'muc dich'],
  task: ['nhiem vu', 'task', 'yeu cau', 'cong viec'],
  input: ['du lieu', 'du lieu dau vao', 'input', 'tai lieu', 'thong tin'],
  audience: ['doi tuong', 'audience', 'doi tuong su dung'],
  scope: ['pham vi', 'scope'],
  method: ['phuong phap', 'method', 'cach thuc', 'quy trinh'],
  constraints: ['rang buoc', 'constraints', 'yeu cau bat buoc', 'luu y'],
  avoid: ['dieu can tranh', 'tranh', 'avoid', 'khong duoc'],
  quality: ['tieu chi', 'tieu chi chat luong', 'quality'],
  output: ['dinh dang', 'dinh dang dau ra', 'output', 'dau ra', 'ket qua'],
  verification: ['kiem chung', 'yeu cau kiem chung', 'verification'],
  selfReview: ['tu ra soat', 'tu kiem tra', 'self review'],
  missingInfo: ['khi thieu thong tin', 'thieu thong tin'],
};

/** Tách prompt có đề mục thành các phần chuẩn. Phần không nhận diện được gộp vào "task". */
export function parseSections(text: string): Partial<Record<keyof PromptSections, string>> {
  const lines = text.split('\n');
  const out: Partial<Record<keyof PromptSections, string>> = {};
  let current: keyof PromptSections | null = null;
  let buf: string[] = [];
  const preface: string[] = [];
  const flush = () => {
    if (current) out[current] = [out[current], buf.join('\n').trim()].filter(Boolean).join('\n');
    buf = [];
  };
  for (const line of lines) {
    const m = line.match(/^\s*(?:#{1,4}\s*|\*\*)?\s*(?:\d+[.)]\s*)?([^:#*]{2,40}?)\s*(?:\*\*)?\s*:?\s*$/);
    const head = m ? normalize(m[1]) : '';
    const key = head ? (Object.keys(HEADING_ALIASES) as (keyof PromptSections)[]).find((k) => HEADING_ALIASES[k].includes(head) || normalize(SECTION_TITLES[k]) === head) : undefined;
    if (key && /^\s*(#|\*\*|\d+[.)]|[A-ZÀ-Ỹ\s]{4,}$)/.test(line)) {
      flush();
      current = key;
    } else if (current) buf.push(line);
    else preface.push(line);
  }
  flush();
  const pre = preface.join('\n').trim();
  if (pre) out.task = [pre, out.task].filter(Boolean).join('\n');
  return out;
}

export interface UpgradeResult {
  result: BuildResult;
  addedSections: string[];
}

export function upgradePrompt(original: string, level: Level, styles: StyleOption[]): UpgradeResult {
  const parsed = parseSections(original);
  const firstLine = (parsed.task ?? original).split('\n').find((l) => l.trim()) ?? original;
  const result = buildPrompt({
    idea: original,
    level,
    styles,
    fields: {
      ...parsed,
      task: parsed.task ?? firstLine,
    },
  });
  const existing = new Set(Object.keys(parsed));
  const addedSections = (Object.keys(result.sections) as (keyof PromptSections)[]).filter((k) => !existing.has(k)).map((k) => SECTION_TITLES[k]);
  return { result, addedSections };
}
