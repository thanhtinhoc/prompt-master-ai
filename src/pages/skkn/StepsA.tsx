import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, FilePlus2, Lock, Plus, ScanSearch, Trash2, Unlock, Upload } from 'lucide-react';
import { ACCEPT_DOCS, detectKind, extractFile, sha256 } from '../../docs/extract';
import { compareFormWithGuideline, detectStructure, KIND_LABEL, type FormSection } from '../../docs/structure';
import { uid } from '../../lib/text';
import { checkStructureCompliance } from '../../docs/structure';
import { detectRubric, rubricTotal } from '../../skkn/checks';
import { DOC_GROUPS, FORM_LOCKS, NEEDS, PERSONS, TITLE_LOCKS, type DocGroup, type NeedId, type SkknDoc } from '../../skkn/model';
import { deleteFile, getFile, putFile } from '../../store/db';
import { confirmDialog } from '../../ui/confirm';
import { FileButton } from '../../ui/FileButton';
import { Badge, Button, Card, Check, cx, Field, IconButton, Modal, Notice, Select, TextArea, TextInput, Toggle } from '../../ui/kit';
import { toast } from '../../ui/toast';
import { fmtSize, type StepProps } from './common';

/* ============ Bước 1: Chọn nhu cầu ============ */
export function NeedsStep({ p, up }: StepProps) {
  const toggle = (id: NeedId) => up((o) => ({ ...o, needs: o.needs.includes(id) ? o.needs.filter((x) => x !== id) : [...o.needs, id], hasTitle: id === 'ideate' && !o.needs.includes('ideate') ? false : o.hasTitle }));
  return (
    <Card title="Bạn cần hỗ trợ gì? (chọn được nhiều nhu cầu)" subtitle="Các bước sau chỉ hiển thị thông tin cần thiết cho nhu cầu đã chọn.">
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {NEEDS.map((n) => {
          const on = p.needs.includes(n.id);
          return (
            <button key={n.id} type="button" aria-pressed={on} onClick={() => toggle(n.id)} className={cx('rounded-xl border p-3 text-left transition', on ? 'border-primary bg-primary/10' : 'border-line bg-panel2 hover:border-primary/50')}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className={cx('flex h-4 w-4 items-center justify-center rounded border text-[10px]', on ? 'border-primary bg-primary text-white' : 'border-line')}>{on ? '✓' : ''}</span>
                {n.title}
              </div>
              <p className="mt-1 text-xs text-muted">{n.desc}</p>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

/* ============ Bước 2: Tên sáng kiến ============ */
export function TitleStep({ p, up, usePrompt, ideaCount, setIdeaCount }: StepProps & { ideaCount: number; setIdeaCount: (n: number) => void }) {
  return (
    <>
      <Card title="Tên sáng kiến">
        <div className="space-y-3">
          <Toggle checked={p.hasTitle} onChange={(hasTitle) => up((o) => ({ ...o, hasTitle }))} label="Tôi đã có tên sáng kiến" />
          {p.hasTitle ? (
            <>
              <Field label="Tên sáng kiến (nhập chính xác tên đã chốt)" hint="Ứng dụng KHÔNG bao giờ tự sửa tên này. Mọi góp ý về tên chỉ là nhận xét để bạn tự quyết định.">
                <TextArea rows={2} value={p.title} onChange={(title) => up((o) => ({ ...o, title }))} placeholder="Ví dụ: Một số biện pháp … cho học sinh lớp … trường …" aria-label="Tên sáng kiến" />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="primary" onClick={() => usePrompt('titleAnalysis')}>Câu lệnh phân tích tên (12 điểm)</Button>
                <Button size="sm" onClick={() => usePrompt('titleOnly')}>Chỉ có tên — cần hỗ trợ xây dựng nội dung</Button>
              </div>
            </>
          ) : (
            <>
              <Notice tone="info">Nhập hướng ý tưởng, thế mạnh và vị trí công tác ở bước "Thông tin" để gợi ý sát hơn. Các tên gợi ý chỉ là đề xuất; ứng dụng không khẳng định tên nào "hoàn toàn mới".</Notice>
              <Field label={`Số tên cần gợi ý: ${ideaCount}`}>
                <input type="range" min={5} max={15} value={ideaCount} onChange={(e) => setIdeaCount(Number(e.target.value))} className="w-full accent-[var(--color-primary)]" aria-label="Số tên cần gợi ý" />
              </Field>
              <Button size="sm" variant="primary" onClick={() => usePrompt('ideation')}>Câu lệnh gợi ý tên (10 tiêu chí, chọn 3 tên tốt nhất)</Button>
            </>
          )}
        </div>
      </Card>
      <Card title="Khóa tên sáng kiến" subtitle="Mặc định bật toàn bộ. Các khóa được đưa vào mọi câu lệnh và dùng để kiểm tra kết quả AI dán về.">
        <div className="grid gap-2 sm:grid-cols-2">
          {TITLE_LOCKS.map((l) => (
            <Toggle key={l.id} checked={!!p.titleLocks[l.id]} onChange={(on) => up((o) => ({ ...o, titleLocks: { ...o.titleLocks, [l.id]: on } }))} label={l.label} />
          ))}
        </div>
      </Card>
      <Card title="Ngôi kể">
        <Select value={p.person} onChange={(person) => up((o) => ({ ...o, person }))} options={PERSONS} aria-label="Ngôi kể" />
      </Card>
    </>
  );
}

/* ============ Bước 3: Tài liệu ============ */
export function DocsStep({ p, up }: StepProps) {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<SkknDoc | null>(null);
  const [drag, setDrag] = useState<DocGroup | null>(null);

  const add = async (files: File[], group: DocGroup) => {
    setBusy(true);
    try {
      for (const file of files) {
        const kind = detectKind(file.name, file.type);
        if (kind === 'other') { toast(`Không hỗ trợ định dạng tệp "${file.name}".`, 'warn'); continue; }
        const buf = await file.arrayBuffer();
        const hash = await sha256(buf);
        const dup = p.docs.find((d) => d.hash === hash);
        if (dup && !(await confirmDialog(`Tệp "${file.name}" trùng nội dung với "${dup.name}" đã tải lên. Vẫn thêm?`, { confirmLabel: 'Vẫn thêm' }))) continue;
        let ex;
        try { ex = await extractFile(file, file.name); } catch (e) { ex = { kind, text: '', warnings: [`Không đọc được nội dung: ${(e as Error).message}`] }; }
        const stored = await putFile(file, file.name);
        const doc: SkknDoc = {
          id: uid('d_'), fileId: stored.id, name: file.name, group, type: DOC_GROUPS[group].types[0], size: file.size, hash,
          text: ex.text, pages: ('pages' in ex && ex.pages?.length) || 1, warnings: ex.warnings, addedAt: Date.now(),
        };
        up((o) => ({ ...o, docs: [...o.docs, doc] }));
      }
      toast('Đã lưu tài liệu trên thiết bị. Tệp gốc được giữ nguyên, không tải lên máy chủ nào.');
    } finally {
      setBusy(false);
    }
  };
  const patchDoc = (id: string, patch: Partial<SkknDoc>) => up((o) => ({ ...o, docs: o.docs.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));
  const move = (id: string, dir: -1 | 1) => up((o) => {
    const list = [...o.docs];
    const i = list.findIndex((d) => d.id === id);
    const same = list.map((d, k) => [d, k] as const).filter(([d]) => d.group === list[i].group).map(([, k]) => k);
    const pos = same.indexOf(i) + dir;
    if (pos < 0 || pos >= same.length) return o;
    const j = same[pos];
    [list[i], list[j]] = [list[j], list[i]];
    return { ...o, docs: list };
  });
  const remove = async (d: SkknDoc) => {
    if (!(await confirmDialog(`Xóa tài liệu "${d.name}" khỏi dự án và khỏi bộ nhớ thiết bị? Thao tác không thể hoàn tác.`, { danger: true, confirmLabel: 'Xóa' }))) return;
    await deleteFile(d.fileId);
    up((o) => ({ ...o, docs: o.docs.filter((x) => x.id !== d.id), formSourceDocId: o.formSourceDocId === d.id ? null : o.formSourceDocId }));
  };
  const download = async (d: SkknDoc) => {
    const f = await getFile(d.fileId);
    if (!f) return toast('Không tìm thấy tệp gốc trên thiết bị.', 'err');
    const url = URL.createObjectURL(f.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = d.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const mismatch = useMemo(() => {
    const form = p.docs.find((d) => d.group === 'A' && d.text.trim());
    const guide = p.docs.find((d) => d.group === 'B' && d.text.trim());
    if (!form || !guide) return null;
    return compareFormWithGuideline(p.formConfirmed ? p.formSections : detectStructure(form.text), detectStructure(guide.text));
  }, [p.docs, p.formConfirmed, p.formSections]);

  return (
    <>
      <Notice tone="info" title="Tài liệu chỉ được xử lý trên thiết bị của bạn">
        Ứng dụng đọc nội dung DOCX, PDF (có lớp chữ), XLSX, TXT ngay trong trình duyệt. Ảnh (PNG/JPG/WEBP) được lưu làm minh chứng, không nhận dạng chữ. Tệp gốc không bị sửa và không được gửi đi đâu.
      </Notice>
      {(Object.keys(DOC_GROUPS) as DocGroup[]).map((g) => {
        const docs = p.docs.filter((d) => d.group === g);
        return (
          <Card key={g} title={DOC_GROUPS[g].label} actions={<FileButton size="sm" accept={ACCEPT_DOCS} multiple icon={<Upload size={14} />} onFiles={(f) => add(f, g)}>Tải lên</FileButton>}>
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(g); }}
              onDragLeave={() => setDrag(null)}
              onDrop={(e) => { e.preventDefault(); setDrag(null); const f = Array.from(e.dataTransfer.files); if (f.length) add(f, g); }}
              className={cx('rounded-lg border border-dashed p-2 transition', drag === g ? 'border-primary bg-primary/5' : 'border-line')}
            >
              {docs.length === 0 && <p className="py-3 text-center text-xs text-muted">Kéo thả tệp vào đây hoặc bấm "Tải lên" ({ACCEPT_DOCS.replaceAll(',', ' ')})</p>}
              <ul className="space-y-2">
                {docs.map((d) => (
                  <li key={d.id} className="rounded-lg border border-line bg-panel2 p-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <TextInput className="min-w-40 flex-1" value={d.name} onChange={(name) => patchDoc(d.id, { name })} aria-label="Tên tài liệu" />
                      <Select value={d.type} onChange={(type) => patchDoc(d.id, { type })} options={[...DOC_GROUPS[d.group].types] as string[]} aria-label="Loại tài liệu" />
                      <Select value={d.group} onChange={(group) => patchDoc(d.id, { group, type: DOC_GROUPS[group].types[0] })} options={(Object.keys(DOC_GROUPS) as DocGroup[]).map((k) => ({ value: k, label: `Chuyển: ${DOC_GROUPS[k].label}` }))} aria-label="Phân loại lại" />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                      <Badge>{fmtSize(d.size)}</Badge>
                      <Badge>{d.text ? `${d.text.length.toLocaleString('vi-VN')} ký tự` : 'Không có văn bản'}</Badge>
                      {d.pages > 1 && <Badge>{d.pages} trang</Badge>}
                      {d.warnings.map((w) => <Badge key={w} tone="warn">{w}</Badge>)}
                      <span className="ml-auto flex">
                        <IconButton label="Xem trước" onClick={() => setPreview(d)}><Eye size={15} /></IconButton>
                        <IconButton label="Tải tệp gốc" onClick={() => download(d)}><FilePlus2 size={15} /></IconButton>
                        <IconButton label="Lên" onClick={() => move(d.id, -1)}><ArrowUp size={15} /></IconButton>
                        <IconButton label="Xuống" onClick={() => move(d.id, 1)}><ArrowDown size={15} /></IconButton>
                        <IconButton label="Xóa tài liệu" onClick={() => remove(d)}><Trash2 size={15} /></IconButton>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        );
      })}
      {busy && <Notice tone="info">Đang đọc tài liệu…</Notice>}
      {mismatch && (
        <Card title="Đối chiếu biểu mẫu (A) với văn bản hướng dẫn (B)">
          {mismatch.length === 0 ? <p className="text-xs text-ok">Không phát hiện mục lệch giữa biểu mẫu và hướng dẫn.</p> : (
            <>
              <ul className="list-disc space-y-1 pl-5 text-xs">{mismatch.map((m) => <li key={m}>{m}</li>)}</ul>
              <p className="mt-2 text-xs text-muted">Ứng dụng không tự sửa biểu mẫu. Hãy xác minh với đơn vị và quyết định ở bước "Cấu trúc biểu mẫu".</p>
            </>
          )}
        </Card>
      )}
      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.name ?? ''} wide>
        <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap rounded-lg bg-panel2 p-3 text-xs">{preview?.text || '(Không có nội dung văn bản — tệp ảnh hoặc PDF dạng ảnh quét.)'}</pre>
      </Modal>
    </>
  );
}

/* ============ Bước 4: Cấu trúc biểu mẫu + phiếu chấm ============ */
const KINDS = Object.keys(KIND_LABEL) as FormSection['kind'][];

export function FormStep({ p, up }: StepProps) {
  const formDocs = p.docs.filter((d) => d.group === 'A' || d.group === 'B');
  const [src, setSrc] = useState(p.formSourceDocId ?? formDocs.find((d) => d.group === 'A')?.id ?? '');
  const [rubricSrc, setRubricSrc] = useState(formDocs.find((d) => /phiếu chấm|tiêu chí/i.test(d.type))?.id ?? '');
  const [rubricPaste, setRubricPaste] = useState('');
  const [rubricInfo, setRubricInfo] = useState<{ total: number | null; thresholds: string[]; notes: string[] } | null>(null);
  const locked = p.formConfirmed;

  const detect = async () => {
    const d = p.docs.find((x) => x.id === src);
    if (!d) return toast('Hãy chọn tài liệu biểu mẫu.', 'warn');
    let sections: FormSection[] = [];
    const f = await getFile(d.fileId);
    if (f && detectKind(d.name) === 'docx') {
      const ex = await extractFile(f.blob, d.name);
      sections = detectStructure(ex.paragraphs ?? ex.text);
    } else sections = detectStructure(d.text);
    if (!sections.length) return toast('Không nhận diện được đề mục nào. Bạn có thể tự thêm mục.', 'warn');
    up((o) => ({ ...o, formSections: sections, formSourceDocId: d.id, formConfirmed: false }));
    toast(`Nhận diện ${sections.length} mục. Hãy kiểm tra, chỉnh sửa rồi bấm "Xác nhận & khóa".`);
  };
  const patchSec = (id: string, patch: Partial<FormSection>) => up((o) => ({ ...o, formSections: o.formSections.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const moveSec = (i: number, dir: -1 | 1) => up((o) => {
    const l = [...o.formSections];
    const j = i + dir;
    if (j < 0 || j >= l.length) return o;
    [l[i], l[j]] = [l[j], l[i]];
    return { ...o, formSections: l };
  });
  const unlock = async () => {
    if (await confirmDialog('Mở khóa biểu mẫu? Khi mở khóa, cấu trúc có thể bị chỉnh sửa và các câu lệnh sẽ không còn ghi "đã khóa" cho đến khi bạn xác nhận lại.', { confirmLabel: 'Mở khóa' })) up((o) => ({ ...o, formConfirmed: false }));
  };
  const detectRub = async () => {
    let text = rubricPaste;
    if (!text.trim()) {
      const d = p.docs.find((x) => x.id === rubricSrc);
      if (!d) return toast('Chọn tài liệu phiếu chấm hoặc dán nội dung phiếu chấm.', 'warn');
      text = d.text;
    }
    const r = detectRubric(text);
    if (!r.criteria.length) return toast('Không nhận diện được tiêu chí có điểm. Bạn có thể tự thêm tiêu chí.', 'warn');
    up((o) => ({ ...o, rubric: r.criteria, rubricConfirmed: false }));
    setRubricInfo(r);
  };
  const total = rubricTotal(p.rubric);
  const draftCompliance = useMemo(() => (p.draft.trim() && p.formSections.length ? checkStructureCompliance(p.draft, p.formSections) : []), [p.draft, p.formSections]);

  return (
    <>
      <Card title="Nhận diện cấu trúc biểu mẫu" actions={locked ? <Badge tone="ok"><Lock size={11} /> Đã xác nhận & khóa</Badge> : <Badge tone="warn">Chưa khóa</Badge>}>
        {formDocs.length === 0 ? (
          <Notice tone="warn" title="Chưa có biểu mẫu">Bạn chưa tải biểu mẫu (nhóm A). Câu lệnh sẽ yêu cầu AI dùng CẤU TRÚC THAM KHẢO và ghi rõ "cần đối chiếu với hướng dẫn của đơn vị". Bạn cũng có thể tự nhập cấu trúc bên dưới.</Notice>
        ) : (
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Tài liệu biểu mẫu" className="min-w-60 flex-1">
              <Select value={src} onChange={setSrc} options={formDocs.map((d) => ({ value: d.id, label: `${d.group} • ${d.name}` }))} placeholder="Chọn tài liệu" aria-label="Tài liệu biểu mẫu" />
            </Field>
            <Button icon={<ScanSearch size={15} />} onClick={detect} disabled={locked}>Nhận diện cấu trúc</Button>
          </div>
        )}
        <p className="mt-2 text-xs text-muted">Nhận diện tự động dựa trên đánh số, định dạng đậm, kiểu Heading. Phần hướng dẫn trong ngoặc / "Ghi chú:" được tách riêng — không phải nội dung cần viết.</p>
      </Card>

      <Card title={`Cấu trúc (${p.formSections.length} mục)`} actions={
        locked ? <Button size="sm" icon={<Unlock size={14} />} onClick={unlock}>Mở khóa</Button>
          : <Button size="sm" variant="primary" icon={<Lock size={14} />} disabled={!p.formSections.length} onClick={() => { up((o) => ({ ...o, formConfirmed: true })); toast('Đã xác nhận và KHÓA biểu mẫu.'); }}>Xác nhận & khóa</Button>
      }>
        {p.formSections.length === 0 && <p className="text-xs text-muted">Chưa có mục nào.</p>}
        <ol className="space-y-2">
          {p.formSections.map((s, i) => (
            <li key={s.id} className="rounded-lg border border-line bg-panel2 p-2" style={{ marginLeft: `${(s.level - 1) * 12}px` }}>
              <div className="flex flex-wrap items-center gap-2">
                <TextInput className="min-w-48 flex-1 font-medium" value={s.title} onChange={(title) => patchSec(s.id, { title })} aria-label="Tên mục" />
                <Select value={s.kind} onChange={(kind) => patchSec(s.id, { kind })} options={KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))} aria-label="Loại mục" />
                <Select value={String(s.level)} onChange={(l) => patchSec(s.id, { level: Number(l) })} options={['1', '2', '3', '4'].map((l) => ({ value: l, label: `Cấp ${l}` }))} aria-label="Cấp" />
                {!locked && (
                  <span className="flex">
                    <IconButton label="Lên" onClick={() => moveSec(i, -1)}><ArrowUp size={14} /></IconButton>
                    <IconButton label="Xuống" onClick={() => moveSec(i, 1)}><ArrowDown size={14} /></IconButton>
                    <IconButton label="Xóa mục" onClick={() => up((o) => ({ ...o, formSections: o.formSections.filter((x) => x.id !== s.id) }))}><Trash2 size={14} /></IconButton>
                  </span>
                )}
              </div>
              {(s.guidance || s.limit || !locked) && (
                <div className="mt-1.5 grid gap-2 sm:grid-cols-[1fr_200px]">
                  <TextInput value={s.guidance} onChange={(guidance) => patchSec(s.id, { guidance })} placeholder="Hướng dẫn viết (không phải nội dung)" aria-label="Hướng dẫn" />
                  <TextInput value={s.limit} onChange={(limit) => patchSec(s.id, { limit })} placeholder="Giới hạn dung lượng" aria-label="Giới hạn" />
                </div>
              )}
            </li>
          ))}
        </ol>
        {!locked && (
          <Button size="sm" className="mt-2" icon={<Plus size={14} />} onClick={() => up((o) => ({ ...o, formSections: [...o.formSections, { id: uid('fs_'), number: '', title: 'Mục mới', level: 1, guidance: '', limit: '', kind: 'section', required: true }] }))}>Thêm mục</Button>
        )}
        {locked && <p className="mt-2 text-xs text-muted">Biểu mẫu đã khóa: không thể sửa trong lúc viết. Mọi câu lệnh yêu cầu AI giữ nguyên đề mục, thứ tự, đánh số.</p>}
      </Card>

      <Card title="Khóa biểu mẫu">
        <div className="grid gap-2 sm:grid-cols-2">
          {FORM_LOCKS.map((l) => <Toggle key={l.id} checked={!!p.formLocks[l.id]} onChange={(on) => up((o) => ({ ...o, formLocks: { ...o.formLocks, [l.id]: on } }))} label={l.label} />)}
        </div>
      </Card>

      {draftCompliance.length > 0 && (
        <Card title="Bản thảo hiện tại so với biểu mẫu">
          <ul className="list-disc space-y-1 pl-5 text-xs">{draftCompliance.map((c) => <li key={c.message}>{c.message}</li>)}</ul>
        </Card>
      )}

      <Card title="Phiếu chấm / tiêu chí đánh giá" actions={p.rubricConfirmed ? <Badge tone="ok">Đã xác nhận</Badge> : p.rubric.length ? <Badge tone="warn">Chưa xác nhận</Badge> : null} collapsible>
        <div className="space-y-2">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Tài liệu phiếu chấm" className="min-w-60 flex-1">
              <Select value={rubricSrc} onChange={setRubricSrc} options={p.docs.filter((d) => d.text).map((d) => ({ value: d.id, label: `${d.group} • ${d.name}` }))} placeholder="Chọn tài liệu" aria-label="Tài liệu phiếu chấm" />
            </Field>
            <Button onClick={detectRub} icon={<ScanSearch size={15} />}>Nhận diện tiêu chí</Button>
          </div>
          <TextArea rows={3} value={rubricPaste} onChange={setRubricPaste} placeholder="Hoặc dán nội dung phiếu chấm (mỗi tiêu chí một dòng, có số điểm)…" aria-label="Dán phiếu chấm" />
          {rubricInfo && (rubricInfo.thresholds.length > 0 || rubricInfo.notes.length > 0 || rubricInfo.total !== null) && (
            <Notice tone="info">
              {rubricInfo.total !== null && <div>Tổng điểm ghi trên phiếu: {rubricInfo.total}</div>}
              {rubricInfo.thresholds.map((t) => <div key={t}>Ngưỡng: {t}</div>)}
              {rubricInfo.notes.map((t) => <div key={t}>Ghi chú: {t}</div>)}
            </Notice>
          )}
          {p.rubric.map((c) => (
            <div key={c.id} className="grid gap-2 sm:grid-cols-[1fr_90px_1fr_auto]">
              <TextInput value={c.name} onChange={(name) => up((o) => ({ ...o, rubric: o.rubric.map((x) => (x.id === c.id ? { ...x, name } : x)), rubricConfirmed: false }))} aria-label="Tiêu chí" />
              <TextInput type="number" value={c.max ?? ''} onChange={(m) => up((o) => ({ ...o, rubric: o.rubric.map((x) => (x.id === c.id ? { ...x, max: m === '' ? null : Number(m) } : x)), rubricConfirmed: false }))} placeholder="Điểm tối đa" aria-label="Điểm tối đa" />
              <TextInput value={c.conditions} onChange={(conditions) => up((o) => ({ ...o, rubric: o.rubric.map((x) => (x.id === c.id ? { ...x, conditions } : x)) }))} placeholder="Điều kiện / mức điểm" aria-label="Điều kiện" />
              <IconButton label="Xóa tiêu chí" onClick={() => up((o) => ({ ...o, rubric: o.rubric.filter((x) => x.id !== c.id) }))}><Trash2 size={14} /></IconButton>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" icon={<Plus size={14} />} onClick={() => up((o) => ({ ...o, rubric: [...o.rubric, { id: uid('rb_'), name: 'Tiêu chí mới', max: null, conditions: '' }], rubricConfirmed: false }))}>Thêm tiêu chí</Button>
            {p.rubric.length > 0 && <span className="text-xs text-muted">Tổng điểm tối đa theo các tiêu chí: {total}</span>}
            {p.rubric.length > 0 && <Check checked={p.rubricConfirmed} onChange={(rubricConfirmed) => up((o) => ({ ...o, rubricConfirmed }))} label="Tôi đã kiểm tra và xác nhận phiếu chấm" />}
          </div>
          <p className="text-xs text-muted">Ứng dụng không tự đặt điểm tối đa mặc định và không đảm bảo kết quả công nhận.</p>
        </div>
      </Card>
    </>
  );
}
