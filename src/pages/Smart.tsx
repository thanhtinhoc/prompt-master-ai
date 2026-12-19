import { useMemo } from 'react';
import { Lightbulb, ScanSearch } from 'lucide-react';
import { buildPrompt } from '../engine/builder';
import { classify, domainLabel, extract } from '../engine/classify';
import { DOMAIN_LIST } from '../engine/domains';
import { buildMetaPrompt } from '../engine/meta';
import { usePersistent } from '../lib/usePersistent';
import type { Domain, Level, MetaOptions, StyleOption } from '../types';
import { Badge, Button, Card, Field, Grid, PageHeader, Select, TextArea, TextInput, Toggle } from '../ui/kit';
import { PromptPanel } from '../ui/PromptPanel';
import { Workspace } from '../ui/Workspace';
import { DEFAULT_META, LevelStyleCard, MetaOptionsCard } from './shared';
import { getSettings } from '../store/settings';

interface State {
  idea: string;
  domain: Domain | '';
  level: Level;
  styles: StyleOption[];
  answers: Record<string, string>;
  assume: boolean;
  outputFormat: string;
  constraints: string;
  meta: MetaOptions;
}

const EXAMPLES = [
  'Viết bài phát biểu khai mạc hội nghị tổng kết năm học cho hiệu trưởng, khoảng 600 từ, trang trọng',
  'Tạo ảnh chân dung cô giáo mặc áo dài đứng trong lớp học, ánh sáng buổi sáng, tỉ lệ 3:4',
  'Soạn kế hoạch bài dạy Toán lớp 5 bài Phân số thập phân theo công văn 5512, 35 phút',
  'Viết hàm Python đọc file Excel và thống kê điểm trung bình theo lớp',
];

export default function Smart() {
  const [s, set] = usePersistent<State>('smart', () => ({ idea: '', domain: '', level: getSettings().defaultLevel, styles: [], answers: {}, assume: false, outputFormat: '', constraints: '', meta: DEFAULT_META }));
  const patch = (p: Partial<State>) => set((o) => ({ ...o, ...p }));
  const cls = useMemo(() => (s.idea.trim() ? classify(s.idea) : null), [s.idea]);
  const ex = useMemo(() => extract(s.idea), [s.idea]);
  const result = useMemo(() => {
    if (!s.idea.trim()) return null;
    return buildPrompt({
      idea: s.idea,
      domain: s.domain || undefined,
      level: s.level,
      styles: s.styles,
      details: Object.entries(s.answers).filter(([, v]) => v.trim()).map(([k, v]) => ({ label: k, value: v })),
      missingStrategy: s.assume ? 'assume' : 'ask',
      outputFormat: s.outputFormat || undefined,
      extraConstraints: s.constraints.split('\n').map((x) => x.trim()).filter(Boolean),
    });
  }, [s]);
  const meta = useMemo(() => (s.idea.trim() ? buildMetaPrompt(s.idea, result, s.meta) : ''), [s.idea, result, s.meta]);
  const domainUsed = s.domain || cls?.domain;

  return (
    <>
      <PageHeader icon={<Lightbulb size={20} />} title="Tạo Prompt thông minh" description="Nhập ý tưởng bằng ngôn ngữ tự nhiên. Ứng dụng tự nhận diện lĩnh vực, chuẩn hóa, kiểm tra thiếu thông tin và tạo hai loại câu lệnh — hoàn toàn trên thiết bị của bạn." />
      <Workspace
        main={
          <>
            <Card title="1. Ý tưởng của bạn" icon={<Lightbulb size={16} />}>
              <TextArea rows={6} value={s.idea} onChange={(idea) => patch({ idea })} placeholder="Ví dụ: Viết email mời phụ huynh họp cuối kỳ, lịch sự, ngắn gọn…" aria-label="Ý tưởng" />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {EXAMPLES.map((e) => (
                  <button key={e} type="button" onClick={() => patch({ idea: e, answers: {} })} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:border-primary/60 hover:text-fg">
                    {e.slice(0, 48)}…
                  </button>
                ))}
              </div>
            </Card>
            <Card title="2. Phân tích cục bộ" icon={<ScanSearch size={16} />} subtitle="Phân loại bằng quy tắc và từ khóa — không gửi dữ liệu ra ngoài">
              {!cls ? (
                <p className="text-sm text-muted">Nhập ý tưởng để xem kết quả phân tích.</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted">Lĩnh vực nhận diện:</span>
                    <Badge tone="primary">{domainLabel(cls.domain)}</Badge>
                    <span className="text-xs text-muted">độ tin cậy {Math.round(cls.confidence * 100)}%</span>
                    {cls.secondary.map((d) => <Badge key={d}>{domainLabel(d)}</Badge>)}
                  </div>
                  <Field label="Điều chỉnh lĩnh vực nếu nhận diện chưa đúng">
                    <Select value={s.domain} onChange={(d) => patch({ domain: d })} placeholder={`Tự động (${domainLabel(cls.domain)})`} options={DOMAIN_LIST.map((d) => ({ value: d.id, label: d.label }))} />
                  </Field>
                  {Object.entries(ex).filter(([, v]) => v).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {Object.entries(ex).filter(([, v]) => v).map(([k, v]) => <Badge key={k}>{({ audience: 'Đối tượng', grade: 'Lớp', length: 'Độ dài', duration: 'Thời lượng', aspectRatio: 'Tỉ lệ', format: 'Định dạng', language: 'Ngôn ngữ', subject: 'Môn', quantity: 'Số lượng' } as Record<string, string>)[k] ?? k}: {v}</Badge>)}
                    </div>
                  )}
                  {cls.matched.length > 0 && <p className="text-[11px] text-muted">Từ khóa khớp: {cls.matched.slice(0, 10).join(', ')}</p>}
                </div>
              )}
            </Card>
            {result && result.missing.length > 0 && (
              <Card title={`3. Bổ sung thông tin còn thiếu (${result.missing.length})`} subtitle="Trả lời để câu lệnh chính xác hơn; có thể bỏ qua">
                <Grid>
                  {result.missing.map((m) => (
                    <Field key={m.key} label={m.label} hint={m.question}>
                      <TextInput value={s.answers[m.label] ?? ''} onChange={(v) => patch({ answers: { ...s.answers, [m.label]: v } })} />
                    </Field>
                  ))}
                </Grid>
                <div className="mt-3"><Toggle checked={s.assume} onChange={(assume) => patch({ assume })} label="Cho phép AI tự giả định hợp lý với thông tin còn thiếu (ghi rõ giả định)" hint="Tắt: AI sẽ hỏi lại trước khi thực hiện" /></div>
              </Card>
            )}
            <LevelStyleCard level={s.level} styles={s.styles} onLevel={(level) => patch({ level })} onStyles={(styles) => patch({ styles })}>
              <Grid>
                <Field label="Định dạng đầu ra (tùy chọn)"><TextInput value={s.outputFormat} onChange={(outputFormat) => patch({ outputFormat })} placeholder="Bảng, gạch đầu dòng, JSON…" /></Field>
                <Field label="Ràng buộc thêm (mỗi dòng một ý)"><TextArea rows={2} value={s.constraints} onChange={(constraints) => patch({ constraints })} /></Field>
              </Grid>
            </LevelStyleCard>
            <MetaOptionsCard value={s.meta} onChange={(meta) => patch({ meta })} />
            <div className="flex justify-end"><Button variant="ghost" onClick={() => set({ idea: '', domain: '', level: getSettings().defaultLevel, styles: [], answers: {}, assume: false, outputFormat: '', constraints: '', meta: DEFAULT_META })}>Làm mới</Button></div>
          </>
        }
        side={<PromptPanel title={s.idea.slice(0, 60) || 'Prompt thông minh'} source="smart" ready={result?.prompt ?? ''} meta={meta} missing={[]} conflicts={result?.conflicts ?? []} scoreProfile={domainUsed === 'image' || domainUsed === 'image_edit' ? 'image' : domainUsed === 'video' || domainUsed === 'image_to_video' ? 'video' : 'general'} />}
      />
    </>
  );
}
