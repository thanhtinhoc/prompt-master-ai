import { Plus, Trash2, Lock } from 'lucide-react';
import { ATTRS, VARIABLE_ATTRS } from '../../consistency/attributes';
import { charName, ENTITY_LABEL, effectiveAttrs } from '../../consistency/character';
import * as D from '../../engine/imageData';
import { uid } from '../../lib/text';
import type { CastEntry, CharState, Project, Scene, SceneState } from '../../types';
import { Badge, Button, Check, ComboInput, Field, Grid, IconButton, Notice, Select, TextArea, TextInput } from '../../ui/kit';
import { RefImages } from '../../ui/RefImages';

const vi = (xs: { vi: string }[]) => xs.map((x) => x.vi);

function StateEditor({ label, state, onChange, p, scene }: { label: string; state: SceneState; onChange: (s: SceneState) => void; p: Project; scene: Scene }) {
  const setChar = (cid: string, patch: Partial<CharState>) => onChange({ ...state, characters: { ...state.characters, [cid]: { ...state.characters[cid], ...patch } } });
  return (
    <div className="rounded-lg border border-line p-3">
      <div className="mb-2 text-xs font-semibold">{label}</div>
      <Grid>
        <Field label="Thời điểm"><ComboInput value={state.time ?? ''} onChange={(time) => onChange({ ...state, time })} options={vi(D.TIMES)} /></Field>
        <Field label="Ánh sáng"><ComboInput value={state.lighting ?? ''} onChange={(lighting) => onChange({ ...state, lighting })} options={vi(D.LIGHTS)} /></Field>
      </Grid>
      {scene.cast.map((c) => {
        const ch = p.characters.find((x) => x.id === c.characterId);
        if (!ch) return null;
        const st = state.characters[c.characterId] ?? {};
        return (
          <div key={c.characterId} className="mt-3">
            <div className="mb-1 text-[11px] font-medium text-muted">{ch.code} – {charName(ch)}</div>
            <Grid cols={3}>
              <Field label="Vị trí"><TextInput value={st.position ?? ''} onChange={(position) => setChar(c.characterId, { position })} /></Field>
              <Field label="Hướng"><TextInput value={st.direction ?? ''} onChange={(direction) => setChar(c.characterId, { direction })} /></Field>
              <Field label="Đang cầm"><TextInput value={st.holding ?? ''} onChange={(holding) => setChar(c.characterId, { holding })} /></Field>
              <Field label="Trang phục"><TextInput value={st.outfit ?? ''} onChange={(outfit) => setChar(c.characterId, { outfit })} placeholder="Để trống = theo hồ sơ" /></Field>
              <Field label="Cảm xúc"><TextInput value={st.emotion ?? ''} onChange={(emotion) => setChar(c.characterId, { emotion })} /></Field>
            </Grid>
          </div>
        );
      })}
      {scene.propIds.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 text-[11px] font-medium text-muted">Trạng thái đạo cụ</div>
          <Grid>
            {scene.propIds.map((id) => {
              const e = p.entities.find((x) => x.id === id);
              return e ? <Field key={id} label={`${e.code} – ${e.name}`}><TextInput value={state.props[id] ?? ''} onChange={(v) => onChange({ ...state, props: { ...state.props, [id]: v } })} /></Field> : null;
            })}
          </Grid>
        </div>
      )}
    </div>
  );
}

export function SceneEditor({ p, scene, onChange }: { p: Project; scene: Scene; onChange: (s: Scene) => void }) {
  const set = (patch: Partial<Scene>) => onChange({ ...scene, ...patch });
  const locations = p.entities.filter((e) => e.kind === 'location');
  const props = p.entities.filter((e) => e.kind === 'prop' || e.kind === 'vehicle');
  const setCast = (cid: string, patch: Partial<CastEntry>) => set({ cast: scene.cast.map((c) => (c.characterId === cid ? { ...c, ...patch } : c)) });
  const toggleCast = (cid: string, on: boolean) => set({ cast: on ? [...scene.cast, { characterId: cid }] : scene.cast.filter((c) => c.characterId !== cid) });
  return (
    <div className="space-y-4">
      <Grid cols={3}>
        <Field label="Tiêu đề cảnh"><TextInput value={scene.title} onChange={(title) => set({ title })} /></Field>
        <Field label="Thời lượng (giây)"><TextInput type="number" min={1} value={scene.duration} onChange={(v) => set({ duration: Math.max(0, Number(v) || 0) })} /></Field>
        <Field label={`${ENTITY_LABEL.location}`}><Select value={scene.locationId ?? ''} onChange={(v) => set({ locationId: v || undefined })} placeholder="— Không chọn —" options={locations.map((e) => ({ value: e.id, label: `${e.code} – ${e.name}` }))} /></Field>
      </Grid>
      <div>
        <div className="mb-1 text-xs font-medium text-muted">Nhân vật trong cảnh</div>
        {p.characters.length === 0 ? <Notice>Chưa có nhân vật. Tạo nhân vật ở trang Quản lý nhân vật.</Notice> : (
          <div className="space-y-2">
            {p.characters.map((ch) => {
              const c = scene.cast.find((x) => x.characterId === ch.id);
              return (
                <div key={ch.id} className="rounded-lg border border-line p-2.5">
                  <Check checked={!!c} onChange={(on) => toggleCast(ch.id, on)} label={<span><Badge tone="primary">{ch.code}</Badge> {charName(ch)}</span>} />
                  {c && (
                    <Grid cols={3} className="mt-2">
                      {VARIABLE_ATTRS.map((a) => (
                        <Field key={a.key} label={a.label}><TextInput value={(c as unknown as Record<string, string>)[a.key] ?? ''} onChange={(v) => setCast(ch.id, { [a.key]: v } as Partial<CastEntry>)} /></Field>
                      ))}
                    </Grid>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      {props.length > 0 && (
        <div>
          <div className="mb-1 text-xs font-medium text-muted">Đạo cụ / phương tiện</div>
          <div className="flex flex-wrap gap-3">{props.map((e) => <Check key={e.id} checked={scene.propIds.includes(e.id)} onChange={(on) => set({ propIds: on ? [...scene.propIds, e.id] : scene.propIds.filter((x) => x !== e.id) })} label={`${e.code} – ${e.name}`} />)}</div>
        </div>
      )}
      <Field label="Hành động chính"><TextArea rows={2} value={scene.action} onChange={(action) => set({ action })} /></Field>
      <Grid cols={3}>
        <Field label="Góc máy / cỡ cảnh"><ComboInput value={scene.camera} onChange={(camera) => set({ camera })} options={[...vi(D.DISTANCES), ...vi(D.ANGLES)]} /></Field>
        <Field label="Chuyển động máy"><ComboInput value={scene.cameraMovement} onChange={(cameraMovement) => set({ cameraMovement })} options={vi(D.CAMERA_MOVES)} /></Field>
        <Field label="Chuyển sang cảnh sau"><ComboInput value={scene.transition ?? ''} onChange={(transition) => set({ transition })} options={vi(D.TRANSITIONS)} /></Field>
      </Grid>
      <div>
        <div className="mb-1 flex items-center justify-between text-xs font-medium text-muted">Lời thoại <Button size="sm" variant="ghost" icon={<Plus size={13} />} onClick={() => set({ dialogue: [...scene.dialogue, { id: uid('dl_'), characterId: scene.cast[0]?.characterId ?? '', line: '' }] })}>Thêm câu</Button></div>
        <div className="space-y-2">
          {scene.dialogue.map((d) => (
            <div key={d.id} className="flex flex-wrap items-start gap-2">
              <Select className="w-40" value={d.characterId} onChange={(characterId) => set({ dialogue: scene.dialogue.map((x) => (x.id === d.id ? { ...x, characterId } : x)) })} options={[{ value: '', label: 'Người dẫn chuyện' }, ...p.characters.map((c) => ({ value: c.id, label: `${c.code} – ${charName(c)}` }))]} />
              <TextInput className="min-w-0 flex-1" value={d.line} onChange={(line) => set({ dialogue: scene.dialogue.map((x) => (x.id === d.id ? { ...x, line } : x)) })} placeholder="Nội dung lời thoại" />
              <TextInput className="w-32" value={d.tone ?? ''} onChange={(tone) => set({ dialogue: scene.dialogue.map((x) => (x.id === d.id ? { ...x, tone } : x)) })} placeholder="Ngữ điệu" />
              <IconButton label="Xóa câu thoại" onClick={() => set({ dialogue: scene.dialogue.filter((x) => x.id !== d.id) })}><Trash2 size={14} /></IconButton>
            </div>
          ))}
        </div>
      </div>
      <Field label="Âm thanh (nhạc, tiếng động)"><TextInput value={scene.audio} onChange={(audio) => set({ audio })} /></Field>
      <div className="grid gap-3 xl:grid-cols-2">
        <StateEditor label="Trạng thái ĐẦU cảnh" state={scene.startState} onChange={(startState) => set({ startState })} p={p} scene={scene} />
        <StateEditor label="Trạng thái CUỐI cảnh" state={scene.endState} onChange={(endState) => set({ endState })} p={p} scene={scene} />
      </div>
      <div className="rounded-lg border border-warn/40 p-3">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold"><span className="flex items-center gap-1"><Lock size={12} /> Thay đổi có chủ đích thuộc tính đã khóa</span>
          <Button size="sm" variant="ghost" icon={<Plus size={13} />} disabled={!scene.cast.length} onClick={() => set({ overrides: [...scene.overrides, { id: uid('ov_'), characterId: scene.cast[0].characterId, attr: 'outfit', value: '', reason: '', confirmed: false }] })}>Thêm thay đổi</Button>
        </div>
        <p className="mb-2 text-[11px] text-muted">Ví dụ nhân vật thay trang phục ở cảnh này. Thay đổi chỉ được áp dụng khi bạn xác nhận; nếu chưa xác nhận, câu lệnh vẫn dùng mô tả gốc và hệ thống cảnh báo.</p>
        {scene.overrides.map((o) => {
          const ch = p.characters.find((c) => c.id === o.characterId);
          const orig = ch ? effectiveAttrs(ch).attrs[o.attr] : '';
          const upd = (patch: Partial<typeof o>) => set({ overrides: scene.overrides.map((x) => (x.id === o.id ? { ...x, ...patch } : x)) });
          return (
            <div key={o.id} className="mb-2 space-y-2 rounded-lg bg-panel2 p-2">
              <Grid cols={3}>
                <Field label="Nhân vật"><Select value={o.characterId} onChange={(characterId) => upd({ characterId, confirmed: false })} options={scene.cast.map((c) => { const x = p.characters.find((y) => y.id === c.characterId); return { value: c.characterId, label: x ? `${x.code} – ${charName(x)}` : c.characterId }; })} /></Field>
                <Field label="Thuộc tính"><Select value={o.attr} onChange={(attr) => upd({ attr, confirmed: false })} options={ATTRS.map((a) => ({ value: a.key, label: a.label }))} /></Field>
                <Field label="Giá trị mới"><TextInput value={o.value} onChange={(value) => upd({ value, confirmed: false })} /></Field>
              </Grid>
              {orig && <p className="text-[11px] text-muted">Giá trị gốc: {orig}</p>}
              <Field label="Lý do (có chủ đích)"><TextInput value={o.reason} onChange={(reason) => upd({ reason })} /></Field>
              <div className="flex items-center justify-between">
                <Check checked={o.confirmed} onChange={(confirmed) => upd({ confirmed })} label="Tôi xác nhận thay đổi này là có chủ đích" />
                <IconButton label="Xóa thay đổi" onClick={() => set({ overrides: scene.overrides.filter((x) => x.id !== o.id) })}><Trash2 size={14} /></IconButton>
              </div>
            </div>
          );
        })}
      </div>
      <Grid>
        <Field label="Cần tránh riêng cho cảnh"><TextInput value={scene.negative} onChange={(negative) => set({ negative })} /></Field>
        <Field label="Ghi chú"><TextInput value={scene.notes ?? ''} onChange={(notes) => set({ notes })} /></Field>
      </Grid>
      <Field label="Ảnh khung hình minh họa (tùy chọn)">
        <RefImages ids={scene.thumbnailFileId ? [scene.thumbnailFileId] : []} onChange={(ids) => set({ thumbnailFileId: ids[ids.length - 1] })} />
      </Field>
    </div>
  );
}
