import type { Level, MetaOptions, MetaOutputMode, StyleOption } from '../types';
import { LEVEL_LABEL, STYLE_OPTIONS } from '../engine/domains';
import { META_MODE_LABELS } from '../engine/meta';
import { Card, Check, Chips, Field, Select, Toggle } from '../ui/kit';
import { Settings2, Globe2 } from 'lucide-react';

export function LevelStyleCard({ level, styles, onLevel, onStyles, children, collapsed }: { level: Level; styles: StyleOption[]; onLevel: (l: Level) => void; onStyles: (s: StyleOption[]) => void; children?: React.ReactNode; collapsed?: boolean }) {
  return (
    <Card title="Mức độ và phong cách" icon={<Settings2 size={16} />} collapsible={collapsed} defaultOpen={!collapsed} subtitle={collapsed ? `Đang dùng: ${LEVEL_LABEL[level]}${styles.length ? ` · ${styles.length} phong cách` : ''}` : undefined}>
      <div className="space-y-3">
        <Field label="Mức độ chi tiết của câu lệnh">
          <Chips options={(Object.keys(LEVEL_LABEL) as Level[]).map((id) => ({ id, label: LEVEL_LABEL[id] }))} value={[level]} onChange={(v) => onLevel(v[0])} />
        </Field>
        <Field label="Phong cách (chọn nhiều)">
          <Chips multiple options={STYLE_OPTIONS.map((s) => ({ id: s.id, label: s.label }))} value={styles} onChange={onStyles} />
        </Field>
        {children}
      </div>
    </Card>
  );
}

export const DEFAULT_META: MetaOptions = { modes: ['final_only'], askQuestions: true, targetAI: '' };

export function MetaOptionsCard({ value, onChange }: { value: MetaOptions; onChange: (m: MetaOptions) => void }) {
  const toggle = (m: MetaOutputMode, on: boolean) => {
    let modes = on ? [...value.modes, m] : value.modes.filter((x) => x !== m);
    if (m === 'final_only' && on) modes = modes.filter((x) => x !== 'with_explanation');
    if (m === 'with_explanation' && on) modes = modes.filter((x) => x !== 'final_only');
    onChange({ ...value, modes: modes.length ? modes : ['final_only'] });
  };
  return (
    <Card title="Tùy chọn Prompt nhờ AI tối ưu (B)" icon={<Globe2 size={16} />} collapsible defaultOpen={false} subtitle="Áp dụng cho câu lệnh bạn tự gửi sang ChatGPT, Claude, Gemini…">
      <div className="space-y-2">
        {(Object.keys(META_MODE_LABELS) as MetaOutputMode[]).map((m) => (
          <Check key={m} checked={value.modes.includes(m)} onChange={(on) => toggle(m, on)} label={META_MODE_LABELS[m]} />
        ))}
        <Toggle checked={value.askQuestions} onChange={(v) => onChange({ ...value, askQuestions: v })} label="Cho phép AI hỏi lại khi thiếu thông tin quan trọng" />
        <Field label="AI đích (không bắt buộc)">
          <Select value={(value.targetAI ?? '') as string} onChange={(v) => onChange({ ...value, targetAI: v })} placeholder="Bất kỳ" options={['ChatGPT', 'Claude', 'Gemini']} />
        </Field>
      </div>
    </Card>
  );
}
