import { useEffect, useMemo, useState } from 'react';
import { CopyPlus, Download, Heart, Library, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { BUILTIN_TEMPLATES, TEMPLATE_CATEGORIES, extractFields, fillTemplate } from '../data/templates';
import { exportJson } from '../lib/exporters';
import { fuzzyIncludes, uid } from '../lib/text';
import { addHistory, deleteTemplate, kvGet, kvSet, listCustomTemplates, saveTemplate } from '../store/db';
import type { PromptTemplate } from '../types';
import { confirmDialog } from '../ui/confirm';
import { FileButton } from '../ui/FileButton';
import { Badge, Button, Card, EmptyState, Field, Grid, IconButton, Modal, Notice, PageHeader, Select, TextArea, TextInput, cx } from '../ui/kit';
import { PlatformBar, ExportMenu } from '../ui/PromptPanel';
import { toast } from '../ui/toast';

const EMPTY: PromptTemplate = { id: '', name: '', description: '', category: 'Cá nhân', keywords: [], content: '', fields: [], example: '', platforms: ['ChatGPT', 'Claude', 'Gemini'], custom: true };

export function validateTemplates(data: unknown): { ok: true; items: PromptTemplate[] } | { ok: false; error: string } {
  const arr = Array.isArray(data) ? data : (data as { templates?: unknown })?.templates;
  if (!Array.isArray(arr)) return { ok: false, error: 'Tệp cần là mảng mẫu hoặc đối tượng có trường "templates".' };
  const items: PromptTemplate[] = [];
  for (const [i, t] of arr.entries()) {
    const x = t as Partial<PromptTemplate>;
    if (!x || typeof x.name !== 'string' || !x.name.trim()) return { ok: false, error: `Mẫu thứ ${i + 1}: thiếu "name".` };
    if (typeof x.content !== 'string' || !x.content.trim()) return { ok: false, error: `Mẫu "${x.name}": thiếu "content".` };
    items.push({ ...EMPTY, ...x, id: uid('tpl_c_'), custom: true, keywords: Array.isArray(x.keywords) ? x.keywords.map(String) : [], platforms: Array.isArray(x.platforms) ? x.platforms.map(String) : EMPTY.platforms, fields: extractFields(x.content) } as PromptTemplate);
  }
  return { ok: true, items };
}

export default function LibraryPage() {
  const [custom, setCustom] = useState<PromptTemplate[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [only, setOnly] = useState<'' | 'fav' | 'custom'>('');
  const [selId, setSelId] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [edit, setEdit] = useState<PromptTemplate | null>(null);
  const reload = () => listCustomTemplates().then(setCustom);
  useEffect(() => {
    reload();
    kvGet<string[]>('tpl.favs').then((f) => setFavs(f ?? []));
  }, []);
  const all = useMemo(() => [...custom, ...BUILTIN_TEMPLATES], [custom]);
  const cats = useMemo(() => [...new Set([...TEMPLATE_CATEGORIES, ...custom.map((c) => c.category)])], [custom]);
  const list = useMemo(() => all.filter((t) => (!cat || t.category === cat) && (only !== 'fav' || favs.includes(t.id)) && (only !== 'custom' || t.custom) && (!q.trim() || fuzzyIncludes(`${t.name} ${t.description} ${t.category} ${t.keywords.join(' ')} ${t.content}`, q))), [all, cat, only, favs, q]);
  const sel = all.find((t) => t.id === selId);
  const filled = sel ? fillTemplate(sel.content, values) : '';
  const toggleFav = async (id: string) => {
    const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
    setFavs(next);
    await kvSet('tpl.favs', next);
  };
  const saveEdit = async () => {
    if (!edit) return;
    if (!edit.name.trim() || !edit.content.trim()) return toast('Cần nhập tên và nội dung mẫu.', 'warn');
    const t = { ...edit, id: edit.id || uid('tpl_c_'), custom: true, fields: extractFields(edit.content) };
    await saveTemplate(t);
    await reload();
    setSelId(t.id);
    setEdit(null);
    toast('Đã lưu mẫu cá nhân.');
  };
  const del = async (t: PromptTemplate) => {
    if (!(await confirmDialog(`Xóa mẫu "${t.name}"?`, { confirmLabel: 'Xóa mẫu' }))) return;
    await deleteTemplate(t.id);
    await reload();
    setSelId('');
  };
  const importFile = async (files: File[]) => {
    try {
      const v = validateTemplates(JSON.parse(await files[0].text()));
      if (!v.ok) return toast(v.error, 'err', 7000);
      for (const t of v.items) await saveTemplate(t);
      await reload();
      toast(`Đã nhập ${v.items.length} mẫu.`);
    } catch (e) {
      toast(`JSON không hợp lệ: ${(e as Error).message}`, 'err', 7000);
    }
  };

  return (
    <>
      <PageHeader
        icon={<Library size={20} />}
        title="Thư viện Prompt"
        description={`${BUILTIN_TEMPLATES.length} mẫu có sẵn và ${custom.length} mẫu cá nhân. Tìm kiếm không phân biệt dấu.`}
        actions={
          <>
            <Button variant="primary" icon={<Plus size={15} />} onClick={() => setEdit({ ...EMPTY })}>Mẫu mới</Button>
            <FileButton accept=".json,application/json" icon={<Upload size={15} />} onFiles={importFile}>Nhập JSON</FileButton>
            <Button icon={<Download size={15} />} onClick={() => (custom.length ? exportJson({ app: 'prompt-master-ai', kind: 'templates', templates: custom }, 'Mau prompt ca nhan') : toast('Chưa có mẫu cá nhân để xuất.', 'warn'))}>Xuất JSON</Button>
          </>
        }
      />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_220px_180px]">
        <label className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm mẫu (ví dụ: giao an, cong van, anh chan dung)…" aria-label="Tìm mẫu" />
        </label>
        <Select value={cat} onChange={setCat} placeholder="Tất cả danh mục" options={cats} />
        <Select value={only} onChange={setOnly} options={[{ value: '', label: 'Tất cả mẫu' }, { value: 'fav', label: 'Mẫu yêu thích' }, { value: 'custom', label: 'Mẫu cá nhân' }]} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(380px,520px)]">
        <div>
          <div className="mb-2 text-xs text-muted">{list.length} mẫu</div>
          {list.length === 0 ? <EmptyState title="Không tìm thấy mẫu phù hợp">Thử từ khóa khác hoặc bỏ bộ lọc.</EmptyState> : (
            <div className="grid gap-2 md:grid-cols-2">
              {list.map((t) => (
                <button key={t.id} type="button" onClick={() => { setSelId(t.id); setValues({}); }} className={cx('rounded-xl border bg-panel p-3 text-left transition hover:border-primary/60', t.id === selId ? 'border-primary' : 'border-line')}>
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{t.name}</div>
                      <div className="mt-0.5 line-clamp-2 text-xs text-muted">{t.description}</div>
                    </div>
                    {favs.includes(t.id) && <Heart size={14} className="shrink-0 fill-err text-err" />}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1"><Badge tone={t.custom ? 'accent' : 'neutral'}>{t.category}</Badge>{t.fields.length > 0 && <Badge>{t.fields.length} trường</Badge>}</div>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="xl:sticky xl:top-[72px] xl:max-h-[calc(100vh-88px)] xl:overflow-y-auto">
          {!sel ? <Notice>Chọn một mẫu để điền thông tin và sử dụng.</Notice> : (
            <Card title={sel.name} subtitle={`${sel.category} • Dùng tốt với: ${sel.platforms.join(', ')}`} actions={
              <div className="flex">
                <IconButton label={favs.includes(sel.id) ? 'Bỏ yêu thích' : 'Yêu thích'} onClick={() => toggleFav(sel.id)}><Heart size={15} className={favs.includes(sel.id) ? 'fill-err text-err' : ''} /></IconButton>
                <IconButton label="Nhân bản thành mẫu cá nhân" onClick={() => setEdit({ ...sel, id: '', name: `${sel.name} (bản sao)`, custom: true, category: sel.custom ? sel.category : 'Cá nhân' })}><CopyPlus size={15} /></IconButton>
                {sel.custom && <IconButton label="Sửa mẫu" onClick={() => setEdit({ ...sel })}><Pencil size={15} /></IconButton>}
                {sel.custom && <IconButton label="Xóa mẫu" onClick={() => del(sel)}><Trash2 size={15} /></IconButton>}
              </div>
            }>
              <p className="mb-3 text-sm text-muted">{sel.description}</p>
              {sel.fields.length > 0 && (
                <div className="mb-3 space-y-2">
                  {sel.fields.map((f) => (
                    <Field key={f.key} label={f.label}><TextArea rows={f.label.length > 30 || /nội dung|văn bản|dữ liệu/i.test(f.label) ? 3 : 1} value={values[f.key] ?? ''} onChange={(v) => setValues({ ...values, [f.key]: v })} /></Field>
                  ))}
                </div>
              )}
              {sel.example && <p className="mb-3 text-[11px] text-muted">Ví dụ sử dụng: {sel.example}</p>}
              <pre className="prompt-view mb-3 max-h-80 overflow-auto rounded-lg bg-panel2 p-3">{filled}</pre>
              <PlatformBar text={filled} compact />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={async () => { await addHistory({ source: 'library', title: sel.name, kind: 'ready', content: filled }); toast('Đã lưu vào Lịch sử.'); }}>Lưu lịch sử</Button>
                <ExportMenu text={filled} title={sel.name} formats={['txt', 'md', 'docx']} />
              </div>
            </Card>
          )}
        </div>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Sửa mẫu cá nhân' : 'Tạo mẫu cá nhân'} wide footer={<><Button onClick={() => setEdit(null)}>Hủy</Button><Button variant="primary" onClick={saveEdit}>Lưu mẫu</Button></>}>
        {edit && (
          <div className="space-y-3">
            <Grid>
              <Field label="Tên mẫu" required><TextInput value={edit.name} onChange={(name) => setEdit({ ...edit, name })} /></Field>
              <Field label="Danh mục"><TextInput value={edit.category} onChange={(category) => setEdit({ ...edit, category })} /></Field>
            </Grid>
            <Field label="Mô tả"><TextInput value={edit.description} onChange={(description) => setEdit({ ...edit, description })} /></Field>
            <Field label="Từ khóa (cách nhau bởi dấu phẩy)"><TextInput value={edit.keywords.join(', ')} onChange={(v) => setEdit({ ...edit, keywords: v.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>
            <Field label="Nội dung mẫu" required hint="Trường điền thông tin viết dạng {{khoa:Nhãn}}, ví dụ {{lop:Lớp học}}"><TextArea rows={12} value={edit.content} onChange={(content) => setEdit({ ...edit, content })} /></Field>
            <Field label="Ví dụ sử dụng"><TextInput value={edit.example} onChange={(example) => setEdit({ ...edit, example })} /></Field>
            <Field label="Nền tảng phù hợp"><TextInput value={edit.platforms.join(', ')} onChange={(v) => setEdit({ ...edit, platforms: v.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>
            {extractFields(edit.content).length > 0 && <div className="flex flex-wrap gap-1">{extractFields(edit.content).map((f) => <Badge key={f.key} tone="primary">{f.label}</Badge>)}</div>}
          </div>
        )}
      </Modal>
    </>
  );
}
