import { useMemo } from 'react';
import { Gauge, Plus } from 'lucide-react';
import { detectProfile, scorePrompt } from '../engine/scorer';
import { buildCritiqueMetaPrompt } from '../engine/meta';
import { usePersistent } from '../lib/usePersistent';
import type { ScoreResult } from '../types';
import { Badge, Button, Card, Field, Notice, PageHeader, Progress, Select, TextArea, cx } from '../ui/kit';
import { PlatformBar } from '../ui/PromptPanel';
import { Workspace } from '../ui/Workspace';

const PROFILE: Record<ScoreResult['profile'], string> = { general: 'Prompt chung (văn bản)', image: 'Prompt hình ảnh', video: 'Prompt video' };

export default function AnalyzePage() {
  const [s, set] = usePersistent<{ text: string; profile: ScoreResult['profile'] | '' }>('analyze', { text: '', profile: '' });
  const profile = s.profile || (s.text.trim() ? detectProfile(s.text) : 'general');
  const r = useMemo(() => (s.text.trim() ? scorePrompt(s.text, profile) : null), [s.text, profile]);
  const passed = r ? r.total >= 70 : false;
  const add = (snippet: string) => set((o) => ({ ...o, text: `${o.text.trimEnd()}\n\n${snippet}` }));
  return (
    <>
      <PageHeader icon={<Gauge size={20} />} title="Phân tích và đánh giá Prompt" description="Chấm điểm 100 theo quy tắc cục bộ, điều chỉnh theo loại câu lệnh. Không cộng điểm cho độ dài." />
      <Workspace
        sideLabel="Kết quả chấm"
        main={
          <>
            <Card title="Câu lệnh cần đánh giá">
              <TextArea rows={16} value={s.text} onChange={(text) => set((o) => ({ ...o, text }))} placeholder="Dán câu lệnh…" />
              <Field label="Loại câu lệnh" className="mt-3">
                <Select value={s.profile} onChange={(p) => set((o) => ({ ...o, profile: p }))} placeholder={`Tự nhận diện (${PROFILE[profile]})`} options={(Object.keys(PROFILE) as ScoreResult['profile'][]).map((k) => ({ value: k, label: PROFILE[k] }))} />
              </Field>
            </Card>
            {r && (
              <Card title="Nhờ AI phản biện chuyên sâu (B)" subtitle="Chấm cục bộ chỉ xét cấu trúc; AI có thể đánh giá ngữ nghĩa">
                <PlatformBar text={buildCritiqueMetaPrompt(s.text, r.total)} compact />
              </Card>
            )}
          </>
        }
        side={
          !r ? (
            <Notice>Dán câu lệnh để xem điểm.</Notice>
          ) : (
            <div className="space-y-3">
              <Card>
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-semibold tabular-nums">{r.total}<span className="text-base text-muted">/100</span></div>
                  <div className="flex-1 space-y-2">
                    <Badge tone={passed ? 'ok' : 'err'}>{passed ? 'ĐẠT (≥ 70 điểm)' : 'CHƯA ĐẠT (< 70 điểm)'}</Badge>
                    <Progress value={r.total} />
                    <div className="text-[11px] text-muted">{PROFILE[r.profile]} • chấm bằng quy tắc cục bộ</div>
                  </div>
                </div>
              </Card>
              {r.conflicts.map((c) => <Notice key={c.id} tone="warn" title={c.message}>{c.suggestion}</Notice>)}
              <Card title="Chi tiết tiêu chí">
                <ul className="space-y-3">
                  {r.criteria.map((c) => (
                    <li key={c.id}>
                      <div className="flex items-center gap-2 text-sm">
                        <span className={cx('h-2 w-2 rounded-full', c.passed ? 'bg-ok' : c.score > 0 ? 'bg-warn' : 'bg-err')} />
                        <span className="flex-1 font-medium">{c.label}</span>
                        <span className="tabular-nums text-muted">{c.score}/{c.max}</span>
                      </div>
                      <p className="ml-4 text-xs text-muted">{c.detail}</p>
                      {!c.passed && c.suggestion && <p className="ml-4 text-xs">Gợi ý: {c.suggestion}</p>}
                      {!c.passed && c.fixSnippet && <Button size="sm" variant="ghost" className="ml-2 mt-1" icon={<Plus size={13} />} onClick={() => add(c.fixSnippet!)}>Thêm từ mẫu</Button>}
                    </li>
                  ))}
                </ul>
              </Card>
              {r.notes.map((n) => <p key={n} className="text-[11px] text-muted">• {n}</p>)}
            </div>
          )
        }
      />
    </>
  );
}
