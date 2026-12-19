import { useMemo, type ReactNode } from 'react';
import { ClipboardList, ListChecks, Sparkles, UserCog } from 'lucide-react';
import { buildPrompt } from '../../engine/builder';
import { buildMetaPrompt } from '../../engine/meta';
import { fillEmpty, suggestDomain } from '../../engine/suggest';
import { usePersistent } from '../../lib/usePersistent';
import { getSettings } from '../../store/settings';
import type { Domain, Level, MetaOptions, StyleOption } from '../../types';
import { Button, Card, ComboInput, Field, Grid, Notice, PageHeader, Select, TextArea, TextInput, Toggle } from '../../ui/kit';
import { PromptPanel } from '../../ui/PromptPanel';
import { Workspace } from '../../ui/Workspace';
import { DEFAULT_META, LevelStyleCard, MetaOptionsCard } from '../shared';

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'combo';
  options?: string[];
  placeholder?: string;
  hint?: string;
  wide?: boolean;
}
export interface ToggleDef { id: string; label: string; instruction: string; on?: boolean }

export interface DomainConfig {
  id: string;
  domain: Domain;
  title: string;
  description: string;
  icon: ReactNode;
  tasks: string[];
  roles?: string[];
  mainLabel: string;
  mainPlaceholder: string;
  fields: FieldDef[];
  toggles?: ToggleDef[];
}

interface State {
  task: string;
  role: string;
  main: string;
  values: Record<string, string>;
  toggles: Record<string, boolean>;
  level: Level;
  styles: StyleOption[];
  meta: MetaOptions;
  /** Tự dùng gợi ý tốt nhất cho mục để trống (mặc định bật) */
  auto?: boolean;
}

export function DomainPage({ cfg }: { cfg: DomainConfig }) {
  const init = (): State => ({
    task: cfg.tasks[0], role: '', main: '', values: {},
    toggles: Object.fromEntries((cfg.toggles ?? []).map((t) => [t.id, !!t.on])), level: getSettings().defaultLevel, styles: [], meta: DEFAULT_META,
  });
  const [s, set] = usePersistent<State>(`domain.${cfg.id}`, init);
  const patch = (p: Partial<State>) => set((o) => ({ ...o, ...p }));
  const idea = s.main.trim() ? `${s.task}: ${s.main.trim()}` : '';
  const auto = s.auto !== false;
  const sugg = useMemo(() => (s.main.trim() ? suggestDomain(cfg.id, s.task, s.main) : {}), [cfg.id, s.task, s.main]);
  const values = useMemo(() => (auto ? fillEmpty<Record<string, string>>(s.values, sugg) : s.values), [auto, s.values, sugg]);
  const applied = cfg.fields.filter((f) => sugg[f.key] && !(s.values[f.key] ?? '').trim());
  const setVal = (k: string, v: string) => patch({ values: { ...s.values, [k]: v } });
  const result = useMemo(() => {
    if (!idea) return null;
    return buildPrompt({
      idea,
      domain: cfg.domain,
      level: s.level,
      styles: s.styles,
      fields: s.role ? { role: `Bạn là ${s.role.replace(/^bạn là\s*/i, '')} giàu kinh nghiệm, am hiểu thực tiễn Việt Nam.` } : undefined,
      details: [{ label: 'Loại nhiệm vụ', value: s.task }, ...cfg.fields.map((f) => ({ label: f.label, value: values[f.key] ?? '' }))],
      extraConstraints: (cfg.toggles ?? []).filter((t) => s.toggles[t.id]).map((t) => t.instruction),
    });
  }, [idea, s, cfg, values]);
  const meta = useMemo(() => (idea ? buildMetaPrompt(`${idea}\n${cfg.fields.map((f) => (values[f.key] ? `${f.label}: ${values[f.key]}` : '')).filter(Boolean).join('\n')}`, result, s.meta) : ''), [idea, result, s.meta, values, cfg]);

  return (
    <>
      <PageHeader icon={cfg.icon} title={cfg.title} description={cfg.description} />
      <Workspace
        main={
          <>
            <Card title="Nhiệm vụ" icon={<ClipboardList size={16} />}>
              <div className="space-y-3">
                <Grid>
                  <Field label="Loại nhiệm vụ">
                    <Select value={s.task} onChange={(task) => patch({ task })} options={cfg.tasks} />
                  </Field>
                  {cfg.roles && (
                    <Field label="Vai trò của AI" hint="Để trống: dùng vai trò mặc định theo lĩnh vực">
                      <ComboInput value={s.role} onChange={(role) => patch({ role })} options={cfg.roles} />
                    </Field>
                  )}
                </Grid>
                <Field label={cfg.mainLabel} required>
                  <TextArea rows={4} value={s.main} onChange={(main) => patch({ main })} placeholder={cfg.mainPlaceholder} />
                </Field>
              </div>
            </Card>
            {applied.length > 0 && (
              <Notice tone="ok" title={auto ? `Đã tự chọn ${applied.length} mục tốt nhất cho bạn` : `Có ${applied.length} gợi ý cho các mục đang trống`}>
                <ul className="mt-1 space-y-0.5 text-xs">
                  {applied.map((f) => (
                    <li key={f.key}><b>{f.label}:</b> {sugg[f.key].value} <span className="text-muted">— {sugg[f.key].reason}</span></li>
                  ))}
                </ul>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Toggle checked={auto} onChange={(v) => patch({ auto: v })} label="Tự dùng gợi ý cho mục để trống" />
                  <Button variant="ghost" icon={<Sparkles size={14} />} onClick={() => patch({ values: fillEmpty<Record<string, string>>(s.values, sugg) })}>Điền gợi ý vào ô để sửa</Button>
                </div>
                <p className="mt-1 text-[11px] text-muted">Gợi ý được chọn tự động theo quy tắc (không dùng AI). Không gợi ý thông tin thực tế như tên cơ quan, căn cứ, số liệu — mục đó bạn tự điền nếu cần.</p>
              </Notice>
            )}
            <Card title="Thông tin chi tiết (không bắt buộc)" icon={<UserCog size={16} />} collapsible defaultOpen={false} subtitle={applied.length && auto ? `Đã tự chọn ${applied.length} mục — mở ra để xem hoặc sửa` : 'Mở ra nếu muốn tự điền; mục trống sẽ được đưa vào danh sách cần bổ sung'}>
              <Grid>
                {cfg.fields.map((f) => {
                  const g = sugg[f.key];
                  const empty = !(s.values[f.key] ?? '').trim();
                  const ph = g && empty ? `${auto ? 'Tự động' : 'Gợi ý'}: ${g.value}` : f.placeholder;
                  const hint = g && empty ? `Gợi ý: ${g.reason}` : f.hint;
                  const v = s.values[f.key] ?? '';
                  return (
                    <Field key={f.key} label={f.label} hint={hint} className={f.wide || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                      {f.type === 'textarea' ? (
                        <TextArea rows={3} value={v} onChange={(x) => setVal(f.key, x)} placeholder={ph} />
                      ) : f.type === 'select' ? (
                        <Select value={v} onChange={(x) => setVal(f.key, x)} options={f.options ?? []} placeholder={g && empty ? `— ${auto ? 'Tự động' : 'Gợi ý'}: ${g.value} —` : '— Chọn —'} />
                      ) : f.type === 'combo' ? (
                        <ComboInput value={v} onChange={(x) => setVal(f.key, x)} options={f.options ?? []} placeholder={ph} />
                      ) : (
                        <TextInput value={v} onChange={(x) => setVal(f.key, x)} placeholder={ph} />
                      )}
                    </Field>
                  );
                })}
              </Grid>
            </Card>
            {cfg.toggles && (
              <Card title="Tùy chọn yêu cầu" icon={<ListChecks size={16} />} collapsible defaultOpen={false} subtitle={`Đã bật sẵn ${(cfg.toggles ?? []).filter((t) => s.toggles[t.id]).length} tùy chọn nên dùng`}>
                <div className="grid gap-1 sm:grid-cols-2">
                  {cfg.toggles.map((t) => (
                    <Toggle key={t.id} checked={!!s.toggles[t.id]} onChange={(v) => patch({ toggles: { ...s.toggles, [t.id]: v } })} label={t.label} />
                  ))}
                </div>
              </Card>
            )}
            <LevelStyleCard collapsed level={s.level} styles={s.styles} onLevel={(level) => patch({ level })} onStyles={(styles) => patch({ styles })} />
            <MetaOptionsCard value={s.meta} onChange={(meta) => patch({ meta })} />
            <div className="flex justify-end"><Button variant="ghost" onClick={() => set(init())}>Làm mới</Button></div>
          </>
        }
        side={<PromptPanel title={`${cfg.title} – ${s.main.slice(0, 40)}`} source={cfg.id} ready={result?.prompt ?? ''} meta={meta} missing={result?.missing ?? []} conflicts={result?.conflicts ?? []} />}
      />
    </>
  );
}
