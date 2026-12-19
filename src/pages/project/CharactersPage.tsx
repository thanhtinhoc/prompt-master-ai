import { useMemo, useState } from 'react';
import { Copy, FileDown, Lock, LockOpen, Plus, ScanFace, Trash2, UserRound, Users, Boxes, CopyPlus } from 'lucide-react';
import { ATTRS, GROUP_LABELS, type AttrGroup } from '../../consistency/attributes';
import { characterBibleText, charName, createCharacter, createEntity, describeCharacter, ENTITY_LABEL, referenceSheetPrompt } from '../../consistency/character';
import { buildImageAnalysisMeta } from '../../engine/meta';
import { exportText } from '../../lib/exporters';
import { uid } from '../../lib/text';
import type { Character, Entity, EntityKind, RefImage } from '../../types';
import { confirmDialog } from '../../ui/confirm';
import { Badge, Button, Card, Field, Grid, IconButton, Notice, PageHeader, Select, Tabs, TextArea, TextInput, Toggle, cx } from '../../ui/kit';
import { PlatformBar } from '../../ui/PromptPanel';
import { RefImages } from '../../ui/RefImages';
import { copyOnly } from '../../ui/share';
import { toast } from '../../ui/toast';
import { NoProject, ProjectBar } from './ProjectBar';
import { useProject } from './useProject';

const REF_KIND: Record<RefImage['kind'], string> = { front: 'Chính diện', side: 'Góc nghiêng', full: 'Toàn thân', other: 'Khác' };

function RefEditor({ refs, onChange }: { refs: RefImage[]; onChange: (r: RefImage[]) => void }) {
  const [kind, setKind] = useState<RefImage['kind']>('front');
  const labels = Object.fromEntries(refs.map((r) => [r.fileId, REF_KIND[r.kind]]));
  return (
    <div className="space-y-2">
      <Field label="Loại ảnh khi thêm mới"><Select value={kind} onChange={setKind} options={(Object.keys(REF_KIND) as RefImage['kind'][]).map((k) => ({ value: k, label: REF_KIND[k] }))} /></Field>
      <RefImages
        ids={refs.map((r) => r.fileId)}
        labels={labels}
        onChange={(ids) => onChange([...refs.filter((r) => ids.includes(r.fileId)), ...ids.filter((id) => !refs.some((r) => r.fileId === id)).map((fileId) => ({ id: uid('ri_'), fileId, kind }))])}
      />
    </div>
  );
}

export default function CharactersPage() {
  const { project, update, all, select, loading } = useProject();
  const [sel, setSel] = useState<string>('');
  const [tab, setTab] = useState<'chars' | 'entities'>('chars');
  const [entityKind, setEntityKind] = useState<EntityKind>('location');
  const ch = project?.characters.find((c) => c.id === sel) ?? project?.characters[0];
  const styleText = useMemo(() => (project ? project.entities.filter((e) => e.kind === 'style' || e.kind === 'palette').map((e) => `${e.name}: ${e.description}`).join('; ') : ''), [project]);
  if (loading) return null;
  if (!project) return (<><PageHeader icon={<Users size={20} />} title="Quản lý nhân vật" /><NoProject select={select} /></>);

  const setChar = (c: Character) => update((p) => ({ ...p, characters: p.characters.map((x) => (x.id === c.id ? c : x)) }));
  const addChar = () => {
    const c = createCharacter(project);
    update((p) => ({ ...p, characters: [...p.characters, c] }));
    setSel(c.id);
  };
  const dupChar = (c: Character) => {
    const n = createCharacter(project, { ...c.attrs, name: `${c.attrs.name ?? ''} (bản sao)` });
    update((p) => ({ ...p, characters: [...p.characters, { ...n, locks: { ...c.locks } }] }));
    setSel(n.id);
  };
  const delChar = async (c: Character) => {
    const used = project.scenes.filter((s) => s.cast.some((x) => x.characterId === c.id)).length;
    if (!(await confirmDialog(`Xóa nhân vật ${c.code} – ${charName(c)}?${used ? `\nNhân vật đang xuất hiện trong ${used} cảnh và sẽ bị gỡ khỏi các cảnh đó.` : ''}`, { confirmLabel: 'Xóa nhân vật' }))) return;
    update((p) => ({ ...p, characters: p.characters.filter((x) => x.id !== c.id), scenes: p.scenes.map((s) => ({ ...s, cast: s.cast.filter((x) => x.characterId !== c.id), dialogue: s.dialogue.filter((d) => d.characterId !== c.id), overrides: s.overrides.filter((o) => o.characterId !== c.id) })) }));
    setSel('');
  };
  const setEntity = (e: Entity) => update((p) => ({ ...p, entities: p.entities.map((x) => (x.id === e.id ? e : x)) }));
  const delEntity = async (e: Entity) => {
    if (!(await confirmDialog(`Xóa ${ENTITY_LABEL[e.kind].toLowerCase()} ${e.code} – ${e.name}?`, { confirmLabel: 'Xóa' }))) return;
    update((p) => ({ ...p, entities: p.entities.filter((x) => x.id !== e.id), styleEntityId: p.styleEntityId === e.id ? undefined : p.styleEntityId, scenes: p.scenes.map((s) => ({ ...s, locationId: s.locationId === e.id ? undefined : s.locationId, propIds: s.propIds.filter((x) => x !== e.id) })) }));
  };
  const groups = [...new Set(ATTRS.map((a) => a.group))] as AttrGroup[];
  const bibleAll = project.characters.map(characterBibleText).join('\n\n');

  return (
    <>
      <PageHeader icon={<Users size={20} />} title="Quản lý nhân vật" description="Hồ sơ nhân vật (Character Bible) và hồ sơ bối cảnh, đạo cụ, phong cách. Thuộc tính đã khóa được chèn NGUYÊN VĂN vào mọi câu lệnh phân cảnh." actions={<Button size="sm" icon={<FileDown size={14} />} onClick={() => exportText('docx', bibleAll, `Ho so nhan vat - ${project.name}`).then(() => toast('Đã xuất hồ sơ nhân vật (DOCX).'))}>Xuất hồ sơ nhân vật</Button>} />
      <ProjectBar project={project} all={all} select={select} />
      <Tabs className="mb-4 max-w-md" tabs={[{ id: 'chars', label: `Nhân vật (${project.characters.length})` }, { id: 'entities', label: `Bối cảnh, đạo cụ, phong cách (${project.entities.length})` }]} value={tab} onChange={setTab} />
      {tab === 'chars' ? (
        <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="space-y-2">
            {project.characters.map((c) => (
              <button key={c.id} type="button" onClick={() => setSel(c.id)} className={cx('flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm', c.id === ch?.id ? 'border-primary bg-primary/10' : 'border-line bg-panel hover:border-primary/50')}>
                <UserRound size={16} className="text-primary" />
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{charName(c)}</span><span className="text-[11px] text-muted">{c.code} • {Object.values(c.locks).filter(Boolean).length} thuộc tính khóa</span></span>
              </button>
            ))}
            <Button className="w-full" icon={<Plus size={15} />} onClick={addChar}>Thêm nhân vật</Button>
            <Notice tone="info">Mã nhân vật (NV01, NV02…) được dùng trong phân cảnh và lời thoại.</Notice>
          </div>
          {ch ? (
            <div className="space-y-4">
              <Card title={<span className="flex items-center gap-2"><Badge tone="primary">{ch.code}</Badge> {charName(ch)}</span>} actions={<div className="flex gap-1"><IconButton label="Nhân bản nhân vật" onClick={() => dupChar(ch)}><CopyPlus size={15} /></IconButton><IconButton label="Xóa nhân vật" onClick={() => delChar(ch)}><Trash2 size={15} /></IconButton></div>}>
                <div className="space-y-4">
                  {groups.map((g) => (
                    <div key={g}>
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{GROUP_LABELS[g]}</div>
                      <Grid>
                        {ATTRS.filter((a) => a.group === g).map((a) => (
                          <Field key={a.key} label={<span className="flex items-center justify-between gap-2"><span>{a.label}</span><button type="button" className={cx('inline-flex items-center gap-1 text-[10px]', ch.locks[a.key] ? 'text-primary' : 'text-muted')} onClick={() => setChar({ ...ch, locks: { ...ch.locks, [a.key]: !ch.locks[a.key] } })} aria-pressed={!!ch.locks[a.key]} title={ch.locks[a.key] ? 'Đang khóa — giữ cố định mọi cảnh' : 'Không khóa'}>{ch.locks[a.key] ? <Lock size={11} /> : <LockOpen size={11} />}{ch.locks[a.key] ? 'Khóa' : 'Mở'}</button></span>}>
                            {a.multiline ? <TextArea rows={2} value={ch.attrs[a.key] ?? ''} onChange={(v) => setChar({ ...ch, attrs: { ...ch.attrs, [a.key]: v } })} placeholder={a.placeholder} /> : <TextInput value={ch.attrs[a.key] ?? ''} onChange={(v) => setChar({ ...ch, attrs: { ...ch.attrs, [a.key]: v } })} placeholder={a.placeholder} />}
                          </Field>
                        ))}
                      </Grid>
                    </div>
                  ))}
                </div>
              </Card>
              <Card title="Ảnh tham chiếu & mã nhất quán" icon={<ScanFace size={16} />}>
                <RefEditor refs={ch.refImages} onChange={(refImages) => setChar({ ...ch, refImages })} />
                <Grid className="mt-3">
                  <Field label="Seed đã dùng"><TextInput value={ch.consistency.seed ?? ''} onChange={(seed) => setChar({ ...ch, consistency: { ...ch.consistency, seed } })} /></Field>
                  <Field label="Mã tham chiếu / Character ID trên nền tảng"><TextInput value={ch.consistency.referenceId ?? ''} onChange={(referenceId) => setChar({ ...ch, consistency: { ...ch.consistency, referenceId } })} /></Field>
                </Grid>
                <Field label="Ghi chú theo nền tảng" className="mt-3"><TextArea rows={2} value={ch.consistency.platformNotes ?? ''} onChange={(platformNotes) => setChar({ ...ch, consistency: { ...ch.consistency, platformNotes } })} placeholder="Ví dụ: Midjourney V7 dùng --oref với ảnh chính diện…" /></Field>
                <p className="mt-2 text-[11px] text-muted">Seed, ảnh tham chiếu và mô tả cố định giúp tăng độ nhất quán nhưng không nền tảng nào bảo đảm giống tuyệt đối 100%.</p>
              </Card>
              <Card title="Câu lệnh nhân vật" icon={<Copy size={16} />}>
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 text-xs font-medium">Mô tả cố định (chèn vào mọi cảnh)</div>
                    <pre className="prompt-view max-h-40 overflow-auto rounded-lg bg-panel2 p-2 text-xs">{describeCharacter(ch, { lang: project.promptLanguage, includeVoice: true })}</pre>
                    <Button size="sm" className="mt-2" icon={<Copy size={13} />} onClick={() => copyOnly(describeCharacter(ch, { lang: project.promptLanguage, includeVoice: true }))}>Sao chép mô tả</Button>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-medium">Prompt bảng tham chiếu nhân vật (Character Reference Sheet)</div>
                    <PlatformBar text={referenceSheetPrompt(ch, styleText)} compact />
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-medium">Prompt trích hồ sơ nhân vật từ ảnh (đính kèm ảnh khi gửi)</div>
                    <PlatformBar text={buildImageAnalysisMeta('character', `Mã nhân vật: ${ch.code}`)} compact />
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            <Notice title="Chưa có nhân vật">Nhấn "Thêm nhân vật" để tạo hồ sơ đầu tiên.</Notice>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Loại hồ sơ"><Select value={entityKind} onChange={setEntityKind} options={(Object.keys(ENTITY_LABEL) as EntityKind[]).map((k) => ({ value: k, label: ENTITY_LABEL[k] }))} /></Field>
            <Button icon={<Plus size={15} />} onClick={() => update((p) => ({ ...p, entities: [...p.entities, createEntity(p, entityKind, `${ENTITY_LABEL[entityKind]} mới`)] }))}>Thêm {ENTITY_LABEL[entityKind].toLowerCase()}</Button>
          </div>
          {project.entities.length === 0 && <Notice>Chưa có hồ sơ bối cảnh, đạo cụ, phương tiện, phong cách, bảng màu, ánh sáng hay giọng đọc.</Notice>}
          <div className="grid gap-3 md:grid-cols-2">
            {project.entities.map((e) => (
              <Card key={e.id} title={<span className="flex items-center gap-2"><Badge tone="accent">{e.code}</Badge>{ENTITY_LABEL[e.kind]}</span>} icon={<Boxes size={15} />} actions={<IconButton label="Xóa" onClick={() => delEntity(e)}><Trash2 size={15} /></IconButton>}>
                <div className="space-y-2">
                  <Field label="Tên"><TextInput value={e.name} onChange={(name) => setEntity({ ...e, name })} /></Field>
                  <Field label="Mô tả cố định"><TextArea rows={3} value={e.description} onChange={(description) => setEntity({ ...e, description })} /></Field>
                  <Toggle checked={e.locked} onChange={(locked) => setEntity({ ...e, locked })} label="Khóa mô tả (chèn nguyên văn vào mọi cảnh sử dụng)" />
                  {e.kind === 'style' && <Toggle checked={project.styleEntityId === e.id} onChange={(on) => update((p) => ({ ...p, styleEntityId: on ? e.id : undefined }))} label="Phong cách chính của dự án" />}
                  <RefEditor refs={e.refImages} onChange={(refImages) => setEntity({ ...e, refImages })} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
