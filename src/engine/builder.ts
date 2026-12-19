import type { BuildInput, BuildResult, Domain, Level, MissingField, PromptSections } from '../types';
import { DOMAINS, STYLE_OPTIONS } from './domains';
import { classify, extract } from './classify';
import { detectConflicts } from './conflicts';
import { clean, dedupeLines, normalize } from '../lib/text';

/** Các phần được dùng theo cấp độ — không kéo dài prompt một cách máy móc */
const LEVEL_SECTIONS: Record<Level, (keyof PromptSections)[]> = {
  basic: ['role', 'context', 'task', 'input', 'constraints', 'output'],
  advanced: ['role', 'context', 'goal', 'task', 'input', 'audience', 'constraints', 'avoid', 'quality', 'output', 'missingInfo'],
  expert: ['role', 'context', 'goal', 'task', 'input', 'audience', 'scope', 'method', 'constraints', 'avoid', 'quality', 'output', 'verification', 'selfReview', 'missingInfo'],
};

/** Phần không phù hợp với từng loại nhiệm vụ sẽ bị lược bỏ */
const DOMAIN_SKIP: Partial<Record<Domain, (keyof PromptSections)[]>> = {
  image: ['audience', 'method', 'scope'],
  image_edit: ['audience', 'method', 'scope'],
  image_to_video: ['audience', 'scope'],
  code: ['audience'],
};

export const SECTION_TITLES: Record<keyof PromptSections, string> = {
  role: 'VAI TRÒ',
  context: 'BỐI CẢNH',
  goal: 'MỤC TIÊU',
  task: 'NHIỆM VỤ',
  input: 'DỮ LIỆU ĐẦU VÀO',
  audience: 'ĐỐI TƯỢNG SỬ DỤNG',
  scope: 'PHẠM VI THỰC HIỆN',
  method: 'PHƯƠNG PHÁP THỰC HIỆN',
  constraints: 'RÀNG BUỘC',
  avoid: 'ĐIỀU CẦN TRÁNH',
  quality: 'TIÊU CHÍ CHẤT LƯỢNG',
  output: 'ĐỊNH DẠNG ĐẦU RA',
  verification: 'YÊU CẦU KIỂM CHỨNG',
  selfReview: 'TỰ RÀ SOÁT TRƯỚC KHI TRẢ LỜI',
  missingInfo: 'KHI THIẾU THÔNG TIN',
};

const ORDER: (keyof PromptSections)[] = ['role', 'context', 'goal', 'task', 'input', 'audience', 'scope', 'method', 'constraints', 'avoid', 'quality', 'output', 'verification', 'selfReview', 'missingInfo'];

export function findMissing(domain: Domain, text: string): MissingField[] {
  const n = normalize(text);
  return DOMAINS[domain].requirements
    .filter((r) => !r.detect.some((re) => re.test(n)))
    .map((r) => ({ key: r.key, label: r.label, question: r.question }));
}

function splitList(s?: string): string[] {
  if (!s) return [];
  return s
    .split(/\n|;/)
    .map((x) => x.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);
}

/** Biến ý tưởng thô thành câu nhiệm vụ rõ ràng */
function taskFromIdea(idea: string): string {
  const t = clean(idea);
  if (!t) return '[Mô tả nhiệm vụ cụ thể]';
  const n = normalize(t);
  const imperative = /^(hay|viet|soan|tao|lap|xay dung|phan tich|tom tat|danh gia|thiet ke|de xuat|giai thich|liet ke|ra soat|tham dinh|so sanh|tong hop|dich|chuyen|sua|kiem tra|lam|ve)\b/.test(n);
  const body = t.replace(/[.\s]+$/, '');
  return imperative ? `${body.charAt(0).toUpperCase()}${body.slice(1)}.` : `Hãy thực hiện yêu cầu sau: ${body}.`;
}

export function buildSections(input: BuildInput): { sections: PromptSections; domain: Domain; missing: MissingField[]; removed: number; result: Omit<BuildResult, 'prompt' | 'sections' | 'missing' | 'removedDuplicates' | 'conflicts'> } {
  const classification = input.domain ? { ...classify(input.idea), domain: input.domain } : classify(input.idea);
  const domain = classification.domain;
  const profile = DOMAINS[domain];
  const extracted = extract(input.idea);
  const f = input.fields ?? {};
  const details = (input.details ?? []).filter((d) => clean(d.value));
  const allText = [input.idea, ...details.map((d) => `${d.label}: ${d.value}`), ...Object.values(f)].join('\n');
  const missing = findMissing(domain, allText);

  const s: PromptSections = {};
  s.role = clean(f.role) || profile.roles[input.level];
  if (clean(f.context)) s.context = clean(f.context);
  s.goal = clean(f.goal) || undefined;
  s.task = clean(f.task) || taskFromIdea(input.idea);

  const inputLines: string[] = [];
  for (const d of details) inputLines.push(`- ${d.label}: ${clean(d.value)}`);
  if (clean(f.input)) inputLines.push(clean(f.input));
  if (inputLines.length) s.input = inputLines.join('\n');

  const audience = clean(f.audience) || extracted.audience || (extracted.grade ? `Học sinh ${extracted.grade.toLowerCase()}` : '');
  if (audience) s.audience = audience;
  if (clean(f.scope)) s.scope = clean(f.scope);
  s.method = profile.method.map((m, i) => `${i + 1}. ${m}.`).join('\n');

  const styleInstr = STYLE_OPTIONS.filter((o) => input.styles.includes(o.id)).map((o) => o.instruction);
  const constraints = [
    ...splitList(f.constraints),
    ...(input.extraConstraints ?? []),
    ...styleInstr,
  ];
  if (extracted.length && !constraints.some((c) => normalize(c).includes(normalize(extracted.length!)))) constraints.push(`Độ dài: ${extracted.length}.`);
  if (input.language === 'en' || extracted.language === 'Tiếng Anh') constraints.push('Ngôn ngữ đầu ra: tiếng Anh.');
  else constraints.push('Ngôn ngữ đầu ra: tiếng Việt chuẩn, đúng chính tả.');

  const avoid = [...splitList(f.avoid), ...profile.avoid];
  const quality = [...profile.quality];

  // Loại bỏ trùng lặp trong và giữa các danh sách
  const d1 = dedupeLines(constraints);
  const avoidFiltered = avoid.filter((a) => !d1.lines.some((c) => normalize(c) === normalize(a)));
  const d2 = dedupeLines(avoidFiltered);
  const d3 = dedupeLines(quality);
  const removed = d1.removed + d2.removed + d3.removed + (avoid.length - avoidFiltered.length);
  s.constraints = d1.lines;
  s.avoid = d2.lines;
  s.quality = d3.lines;

  s.output = clean(f.output) || clean(input.outputFormat) || (extracted.format ? `${profile.output} Trình bày dạng ${extracted.format}.` : profile.output);
  s.verification = clean(f.verification) || profile.verification;
  s.selfReview = 'Trước khi trả lời, hãy tự kiểm tra: (1) đã đáp ứng đủ mọi yêu cầu chưa; (2) có thông tin nào bịa đặt hoặc chưa chắc chắn không; (3) định dạng đã đúng yêu cầu chưa. Sửa lại nếu phát hiện sai sót, chỉ trả về bản cuối.';
  if (missing.length) {
    const list = missing.map((m) => m.label.toLowerCase()).join(', ');
    s.missingInfo =
      input.missingStrategy === 'assume'
        ? `Các thông tin sau chưa được cung cấp: ${list}. Hãy đưa ra giả định hợp lý, ghi rõ mỗi giả định bằng nhãn [GIẢ ĐỊNH] để tôi kiểm tra lại.`
        : `Các thông tin sau chưa được cung cấp: ${list}. Nếu thông tin nào ảnh hưởng trực tiếp đến chất lượng kết quả, hãy hỏi tôi tối đa 3 câu ngắn trước khi thực hiện; với thông tin không quan trọng, tự giả định hợp lý và ghi rõ [GIẢ ĐỊNH].`;
  } else {
    s.missingInfo = 'Nếu phát hiện thông tin mơ hồ hoặc mâu thuẫn, hãy nêu rõ và đưa ra cách hiểu hợp lý nhất, ghi chú [GIẢ ĐỊNH].';
  }

  // Lọc theo cấp độ và loại nhiệm vụ
  const allowed = new Set(LEVEL_SECTIONS[input.level]);
  for (const k of DOMAIN_SKIP[domain] ?? []) allowed.delete(k);
  // Luôn giữ phần người dùng chủ động nhập
  for (const k of Object.keys(f) as (keyof PromptSections)[]) if (clean(f[k] as string)) allowed.add(k);
  const filtered: PromptSections = {};
  for (const k of ORDER) {
    if (!allowed.has(k)) continue;
    const v = s[k];
    if (v === undefined || (Array.isArray(v) && v.length === 0) || v === '') continue;
    (filtered as Record<string, unknown>)[k] = v;
  }

  return { sections: filtered, domain, missing, removed, result: { classification, extracted } };
}

export function renderSections(sections: PromptSections): string {
  const parts: string[] = [];
  for (const k of ORDER) {
    const v = sections[k];
    if (!v || (Array.isArray(v) && !v.length)) continue;
    const body = Array.isArray(v) ? v.map((x) => `- ${x.replace(/^[-*•]\s*/, '')}`).join('\n') : v;
    parts.push(`## ${SECTION_TITLES[k]}\n${body}`);
  }
  return parts.join('\n\n');
}

/** Hàm chính: tạo "Prompt dùng ngay" */
export function buildPrompt(input: BuildInput): BuildResult {
  const { sections, missing, removed, result } = buildSections(input);
  const prompt = renderSections(sections);
  const conflicts = detectConflicts([input.idea, ...(input.extraConstraints ?? []), ...Object.values(input.fields ?? {}), ...(input.details ?? []).map((d) => d.value)].join('\n'), input.styles);
  return { ...result, sections, prompt, missing, conflicts, removedDuplicates: removed };
}
