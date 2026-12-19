import { useMemo } from 'react';
import { Wand2 } from 'lucide-react';
import { upgradePrompt } from '../engine/upgrade';
import { scorePrompt } from '../engine/scorer';
import { buildMetaPrompt } from '../engine/meta';
import { usePersistent } from '../lib/usePersistent';
import type { Level, StyleOption } from '../types';
import { Badge, Card, PageHeader, TextArea } from '../ui/kit';
import { PromptPanel } from '../ui/PromptPanel';
import { Workspace } from '../ui/Workspace';
import { DEFAULT_META, LevelStyleCard } from './shared';

interface State { original: string; level: Level; styles: StyleOption[] }

export default function UpgradePage() {
  const [s, set] = usePersistent<State>('upgrade', { original: '', level: 'advanced', styles: [] });
  const patch = (p: Partial<State>) => set((o) => ({ ...o, ...p }));
  const res = useMemo(() => (s.original.trim() ? upgradePrompt(s.original, s.level, s.styles) : null), [s]);
  const before = useMemo(() => (s.original.trim() ? scorePrompt(s.original) : null), [s.original]);
  const after = useMemo(() => (res ? scorePrompt(res.result.prompt) : null), [res]);
  return (
    <>
      <PageHeader icon={<Wand2 size={20} />} title="Nâng cấp Prompt" description="Dán câu lệnh có sẵn. Ứng dụng giữ nguyên nội dung của bạn và bổ sung các phần còn thiếu theo cấu trúc chuyên gia." />
      <Workspace
        main={
          <>
            <Card title="Câu lệnh gốc">
              <TextArea rows={12} value={s.original} onChange={(original) => patch({ original })} placeholder="Dán câu lệnh cần nâng cấp…" />
            </Card>
            <LevelStyleCard level={s.level} styles={s.styles} onLevel={(level) => patch({ level })} onStyles={(styles) => patch({ styles })} />
            {res && before && after && (
              <Card title="So sánh trước – sau (chấm điểm cục bộ)">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span>Trước: <b className="tabular-nums">{before.total}</b>/100</span>
                  <span>→</span>
                  <span>Sau: <b className="tabular-nums text-ok">{after.total}</b>/100</span>
                </div>
                {res.addedSections.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">{res.addedSections.map((x) => <Badge key={x} tone="ok">+ {x}</Badge>)}</div>
                ) : (
                  <p className="mt-2 text-xs text-muted">Câu lệnh đã có đủ các phần chính; chỉ chuẩn hóa trình bày.</p>
                )}
                <p className="mt-2 text-[11px] text-muted">Điểm tăng vì bổ sung cấu trúc còn thiếu, không vì độ dài.</p>
              </Card>
            )}
          </>
        }
        side={<PromptPanel title="Prompt nâng cấp" source="upgrade" ready={res?.result.prompt ?? ''} meta={s.original.trim() ? buildMetaPrompt(s.original, null, DEFAULT_META) : ''} />}
      />
    </>
  );
}
