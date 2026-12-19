/**
 * SKKN – chế độ đơn giản: 3 bước, vài ô nhập, dùng chung dữ liệu với chế độ đầy đủ.
 * Chỉ tạo câu lệnh cục bộ; không bịa dữ liệu, không tự đổi tên sáng kiến.
 */
import { detectSchool, detectSubject } from '../engine/suggest';
import { createSolution, type NeedId, type SkknProject, type SolutionStatus } from './model';
import { coreMetaPrompt, councilPrompt, ideationPrompt, QUICK_ACTIONS, titleOnlySupportPrompt } from './prompts';

export type SimpleTask = 'ideate' | 'write' | 'upgrade' | 'council';

export const SIMPLE_TASKS: { id: SimpleTask; need: NeedId; title: string; desc: string }[] = [
  { id: 'ideate', need: 'ideate', title: 'Gợi ý tên sáng kiến', desc: 'Chưa có tên — AI đề xuất 10 tên phù hợp với bạn.' },
  { id: 'write', need: 'writeByTitle', title: 'Viết SKKN từ tên đã có', desc: 'Có tên rồi — AI viết bài bám sát tên.' },
  { id: 'upgrade', need: 'upgrade', title: 'Sửa, nâng cấp bài đã viết', desc: 'Dán bài cũ — AI sửa cho chặt chẽ, thuyết phục hơn.' },
  { id: 'council', need: 'council', title: 'Nhờ AI chấm, phản biện', desc: 'Dán bài — AI góp ý như hội đồng chấm.' },
];

export const SIMPLE_LEVELS = ['Mầm non', 'Tiểu học', 'THCS', 'THPT', 'GDTX'];

export const SIMPLE_STATUS: { value: SolutionStatus; label: string }[] = [
  { value: 'done', label: 'Đã áp dụng thực tế' },
  { value: 'doing', label: 'Đang áp dụng' },
  { value: 'planned', label: 'Mới dự kiến, chưa làm' },
];

export function simpleTaskOf(p: SkknProject): SimpleTask {
  const t = SIMPLE_TASKS.find((x) => p.needs.includes(x.need));
  return t?.id ?? 'write';
}

export function setSimpleTask(p: SkknProject, task: SimpleTask): SkknProject {
  const need = SIMPLE_TASKS.find((x) => x.id === task)!.need;
  return { ...p, needs: [need], hasTitle: task !== 'ideate' };
}

/** Văn bản "mỗi dòng một giải pháp" — lấy từ dữ liệu đã lưu, hoặc dựng từ danh sách giải pháp. */
export function solutionsRaw(p: SkknProject): string {
  return p.info.simpleSolutions ?? p.solutions.map((s) => s.name).join('\n');
}

export function simpleStatus(p: SkknProject): SolutionStatus {
  return p.solutions[0]?.status ?? ((p.info.simpleStatus as SolutionStatus) || 'done');
}

/**
 * Cập nhật giải pháp từ ô "mỗi dòng một giải pháp".
 * Giữ nguyên chi tiết (các bước, minh chứng…) của giải pháp trùng tên đã nhập ở chế độ đầy đủ.
 */
export function applySimpleSolutions(p: SkknProject, raw: string, status: SolutionStatus): SkknProject {
  const names = raw.split('\n').map((x) => x.replace(/^\s*(\d+[.)]|[-•*+])\s*/, '').trim()).filter(Boolean);
  const solutions = names.map((name, k) => {
    const old = p.solutions.find((s) => s.name.trim().toLowerCase() === name.toLowerCase());
    const base = old ?? { ...createSolution(k + 1), name };
    // Giải pháp dự kiến không được mang kết quả
    return { ...base, name, status, result: status === 'planned' ? '' : base.result };
  });
  return { ...p, solutions, info: { ...p.info, simpleSolutions: raw, simpleStatus: status } };
}

/** Gợi ý cấp học, môn và vị trí công tác lấy từ chính tên sáng kiến / thông tin người dùng nhập. */
export function simpleSuggestions(p: SkknProject): { level?: string; subject?: string; position?: string } {
  const src = `${p.title} ${p.info.applyScope ?? ''} ${p.info.ideaDirection ?? ''}`;
  const sc = detectSchool(src);
  const level = sc.level && SIMPLE_LEVELS.includes(sc.level) ? sc.level : undefined;
  const lv = p.info.level || level;
  const subject = detectSubject(src, sc.level ?? (lv as never));
  const sj = p.info.subject || subject;
  const position = lv || sj ? `Giáo viên${sj ? ` dạy ${sj}` : ''}` : undefined;
  return { level, subject, position };
}

/** Dự án dùng để tạo câu lệnh: điền gợi ý vào các ô cơ bản còn trống (không đổi dữ liệu đã lưu). */
export function effectiveSimple(p: SkknProject): SkknProject {
  const g = simpleSuggestions(p);
  const info = { ...p.info };
  for (const k of ['level', 'subject', 'position'] as const) if (!info[k]?.trim() && g[k]) info[k] = g[k]!;
  return { ...p, info };
}

const quick = (id: string) => QUICK_ACTIONS.find((x) => x.id === id)!;

export function simplePrompt(p0: SkknProject): { label: string; text: string } {
  const p = effectiveSimple(p0);
  switch (simpleTaskOf(p)) {
    case 'ideate':
      return { label: 'Gợi ý 10 tên sáng kiến', text: ideationPrompt(p, 10) };
    case 'upgrade':
      return { label: 'Nâng cấp bài SKKN đã viết', text: quick('upgradeContent').build(p) };
    case 'council':
      return { label: 'Phản biện như hội đồng chấm', text: councilPrompt(p) };
    default: {
      // Chưa có giải pháp và kết quả → chỉ hỗ trợ lập đề cương, không viết như đã làm xong
      const hasContent = p.solutions.length > 0 || !!p.info.resultsText?.trim();
      return hasContent
        ? { label: 'Viết SKKN theo tên đã có', text: coreMetaPrompt(p, `Viết hoàn chỉnh nội dung SKKN bám sát tên "${p.title.trim()}". Mục nào thiếu dữ liệu thật thì để chỗ [CẦN BỔ SUNG: …], không tự bịa.`) }
        : { label: 'Lập đề cương từ tên (chưa có giải pháp)', text: titleOnlySupportPrompt(p) };
    }
  }
}

/** Những điều cần làm trước khi gửi — ngắn gọn, dễ hiểu. */
export function simpleTodo(p0: SkknProject): { text: string; required: boolean }[] {
  const p = effectiveSimple(p0);
  const task = simpleTaskOf(p);
  const out: { text: string; required: boolean }[] = [];
  if (task !== 'ideate' && !p.title.trim()) out.push({ text: 'Nhập tên sáng kiến.', required: true });
  if ((task === 'upgrade' || task === 'council') && !p.draft.trim()) out.push({ text: 'Tải tệp Word/PDF hoặc dán bài SKKN cần sửa / cần chấm.', required: true });
  if (!p.info.level?.trim()) out.push({ text: 'Chọn cấp học.', required: false });
  if (task === 'write' && !p.solutions.length) out.push({ text: 'Ghi các giải pháp bạn đã làm để AI viết được toàn bài (chưa có thì AI chỉ lập đề cương).', required: false });
  if (task === 'write' && p.solutions.length && simpleStatus(p) !== 'planned' && !p.info.resultsText?.trim()) out.push({ text: 'Ghi kết quả thật nếu có (AI sẽ để chỗ trống, không tự bịa số liệu).', required: false });
  return out;
}
