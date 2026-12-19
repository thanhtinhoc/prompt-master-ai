import { useMemo, type ReactNode } from 'react';
import { ClipboardList, ListChecks, UserCog } from 'lucide-react';
import { buildPrompt } from '../../engine/builder';
import { buildMetaPrompt } from '../../engine/meta';
import { usePersistent } from '../../lib/usePersistent';
import { getSettings } from '../../store/settings';
import type { Domain, Level, MetaOptions, StyleOption } from '../../types';
import { Button, Card, ComboInput, Field, Grid, PageHeader, Select, TextArea, TextInput, Toggle } from '../../ui/kit';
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
}

export function DomainPage({ cfg }: { cfg: DomainConfig }) {
  const init = (): State => ({
    task: cfg.tasks[0], role: '', main: '', values: {},
    toggles: Object.fromEntries((cfg.toggles ?? []).map((t) => [t.id, !!t.on])), level: getSettings().defaultLevel, styles: [], meta: DEFAULT_META,
  });
  const [s, set] = usePersistent<State>(`domain.${cfg.id}`, init);
  const patch = (p: Partial<State>) => set((o) => ({ ...o, ...p }));
  const idea = s.main.trim() ? `${s.task}: ${s.main.trim()}` : '';
  const result = useMemo(() => {
    if (!idea) return null;
    return buildPrompt({
      idea,
      domain: cfg.domain,
      level: s.level,
      styles: s.styles,
      fields: s.role ? { role: `Bạn là ${s.role.replace(/^bạn là\s*/i, '')} giàu kinh nghiệm, am hiểu thực tiễn Việt Nam.` } : undefined,
      details: [{ label: 'Loại nhiệm vụ', value: s.task }, ...cfg.fields.map((f) => ({ label: f.label, value: s.values[f.key] ?? '' }))],
      extraConstraints: (cfg.toggles ?? []).filter((t) => s.toggles[t.id]).map((t) => t.instruction),
    });
  }, [idea, s, cfg]);
  const meta = useMemo(() => (idea ? buildMetaPrompt(`${idea}\n${cfg.fields.map((f) => (s.values[f.key] ? `${f.label}: ${s.values[f.key]}` : '')).filter(Boolean).join('\n')}`, result, s.meta) : ''), [idea, result, s.meta, s.values, cfg]);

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
            <Card title="Thông tin chi tiết" icon={<UserCog size={16} />} subtitle="Điền những mục bạn biết; mục trống sẽ được đưa vào danh sách cần bổ sung">
              <Grid>
                {cfg.fields.map((f) => (
                  <Field key={f.key} label={f.label} hint={f.hint} className={f.wide || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    {f.type === 'textarea' ? (
                      <TextArea rows={3} value={s.values[f.key] ?? ''} onChange={(v) => patch({ values: { ...s.values, [f.key]: v } })} placeholder={f.placeholder} />
                    ) : f.type === 'select' ? (
                      <Select value={s.values[f.key] ?? ''} onChange={(v) => patch({ values: { ...s.values, [f.key]: v } })} options={f.options ?? []} placeholder="— Chọn —" />
                    ) : f.type === 'combo' ? (
                      <ComboInput value={s.values[f.key] ?? ''} onChange={(v) => patch({ values: { ...s.values, [f.key]: v } })} options={f.options ?? []} placeholder={f.placeholder} />
                    ) : (
                      <TextInput value={s.values[f.key] ?? ''} onChange={(v) => patch({ values: { ...s.values, [f.key]: v } })} placeholder={f.placeholder} />
                    )}
                  </Field>
                ))}
              </Grid>
            </Card>
            {cfg.toggles && (
              <Card title="Tùy chọn yêu cầu" icon={<ListChecks size={16} />}>
                <div className="grid gap-1 sm:grid-cols-2">
                  {cfg.toggles.map((t) => (
                    <Toggle key={t.id} checked={!!s.toggles[t.id]} onChange={(v) => patch({ toggles: { ...s.toggles, [t.id]: v } })} label={t.label} />
                  ))}
                </div>
              </Card>
            )}
            <LevelStyleCard level={s.level} styles={s.styles} onLevel={(level) => patch({ level })} onStyles={(styles) => patch({ styles })} />
            <MetaOptionsCard value={s.meta} onChange={(meta) => patch({ meta })} />
            <div className="flex justify-end"><Button variant="ghost" onClick={() => set(init())}>Làm mới</Button></div>
          </>
        }
        side={<PromptPanel title={`${cfg.title} – ${s.main.slice(0, 40)}`} source={cfg.id} ready={result?.prompt ?? ''} meta={meta} missing={result?.missing ?? []} conflicts={result?.conflicts ?? []} />}
      />
    </>
  );
}
