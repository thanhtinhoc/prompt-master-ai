import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { SkknIssue } from '../../skkn/checks';
import type { SkknProject } from '../../skkn/model';
import {
  coreMetaPrompt, councilPrompt, ideationPrompt, QUICK_ACTIONS, referencesCheckPrompt, roundPrompt, rubricScoringPrompt,
  splitStages, titleAnalysisPrompt, titleOnlySupportPrompt, webSimilarityPrompt,
} from '../../skkn/prompts';
import { cx } from '../../ui/kit';

export type Up = (fn: (p: SkknProject) => SkknProject) => void;
export interface StepProps {
  p: SkknProject;
  up: Up;
  usePrompt: (key: string) => void;
}

export interface PageOpts {
  ideaCount: number;
  webExcerpt: string;
}

/** Câu lệnh đang hiển thị ở khung bên phải — luôn tạo lại từ dữ liệu mới nhất */
export function resolvePrompt(key: string, p: SkknProject, o: PageOpts): { label: string; text: string } {
  if (key.startsWith('q:')) {
    const a = QUICK_ACTIONS.find((x) => x.id === key.slice(2));
    if (a) return { label: a.label, text: a.build(p) };
  }
  if (key.startsWith('r:')) {
    const n = Number(key.slice(2));
    return { label: `Câu lệnh vòng ${n}`, text: roundPrompt(p, n) };
  }
  if (key.startsWith('s:')) {
    const st = splitStages(p);
    const k = Math.min(Number(key.slice(2)), st.length - 1);
    return { label: `Giai đoạn ${k + 1}/${st.length}`, text: st[k] };
  }
  switch (key) {
    case 'ideation': return { label: `Gợi ý ${o.ideaCount} tên sáng kiến`, text: ideationPrompt(p, o.ideaCount) };
    case 'titleAnalysis': return { label: 'Phân tích tên sáng kiến (12 điểm)', text: titleAnalysisPrompt(p) };
    case 'titleOnly': return { label: 'Hỗ trợ khi chỉ có tên sáng kiến', text: titleOnlySupportPrompt(p) };
    case 'council': return { label: 'Phản biện hội đồng 8 vai trò', text: councilPrompt(p) };
    case 'rubric': return { label: 'Chấm điểm theo phiếu chấm', text: rubricScoringPrompt(p) };
    case 'refs': return { label: 'Kiểm tra tài liệu tham khảo', text: referencesCheckPrompt(p) };
    case 'web': return { label: 'Rà soát tương đồng trên web (đã ẩn thông tin cá nhân)', text: webSimilarityPrompt(p, o.webExcerpt || p.draft || '[DÁN CÁC ĐOẠN CẦN RÀ SOÁT]') };
    default: return { label: 'Câu lệnh tổng hợp SKKN (mục 18)', text: coreMetaPrompt(p) };
  }
}

const ICON = { error: XCircle, warning: AlertTriangle, info: Info } as const;
const TONE = { error: 'text-err', warning: 'text-warn', info: 'text-primary' } as const;

export function IssueList({ issues, empty }: { issues: SkknIssue[]; empty?: string }) {
  if (!issues.length) return empty ? <p className="flex items-center gap-1.5 text-xs text-ok"><CheckCircle2 size={14} /> {empty}</p> : null;
  return (
    <ul className="space-y-1.5">
      {issues.map((i) => {
        const I = ICON[i.severity];
        return (
          <li key={i.code} className="flex gap-2 text-xs">
            <I size={14} className={cx('mt-0.5 shrink-0', TONE[i.severity])} />
            <span><span className="text-fg">{i.message}</span>{i.hint && <span className="block text-muted">{i.hint}</span>}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** So sánh dòng (LCS) cho bản trước / sau */
export function lineDiff(a: string, b: string): { type: 'same' | 'add' | 'del'; text: string }[] {
  const A = a.replace(/\r/g, '').split('\n');
  const B = b.replace(/\r/g, '').split('\n');
  if (A.length * B.length > 4_000_000) {
    return [...A.map((t) => ({ type: 'del' as const, text: t })), ...B.map((t) => ({ type: 'add' as const, text: t }))];
  }
  const n = A.length;
  const m = B.length;
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { type: 'same' | 'add' | 'del'; text: string }[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { out.push({ type: 'same', text: A[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ type: 'del', text: A[i++] });
    else out.push({ type: 'add', text: B[j++] });
  }
  while (i < n) out.push({ type: 'del', text: A[i++] });
  while (j < m) out.push({ type: 'add', text: B[j++] });
  return out;
}

export function fmtSize(n: number) {
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}
