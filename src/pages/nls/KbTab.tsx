import { useMemo, useState } from 'react';
import { CheckCheck, Eye, FileSearch, Plus, Trash2, Upload } from 'lucide-react';
import { ACCEPT_DOCS, detectKind, extractFile, extractXlsx, sha256 } from '../../docs/extract';
import { normalize, uid } from '../../lib/text';
import { extractAiCandidates, extractNlsCandidates, findConflicts, importRows, mergeCandidates, parseCsv, rowsFromMatrix } from '../../nls/extract';
import {
  ATM_TOPICS, KB_CATEGORIES, LEVELS, VERIFY_LABEL,
  type AiRequirement, type AtmItem, type KbDoc, type KnowledgeBase, type Level, type NlsIndicator, type VerifyStatus,
} from '../../nls/model';
import { tableExtractionPrompt } from '../../nls/prompts';
import { deleteFile, putFile } from '../../store/db';
import { confirmDialog } from '../../ui/confirm';
import { FileButton } from '../../ui/FileButton';
import { Badge, Button, Card, Check, Field, IconButton, Modal, Notice, Select, Tabs, TextArea, TextInput, Toggle } from '../../ui/kit';
import { toast } from '../../ui/toast';

type Up = (fn: (k: KnowledgeBase) => KnowledgeBase) => void;
type ItemKind = 'nls' | 'ai' | 'atm';

export function KbTab({ kb, up, onPrompt }: { kb: KnowledgeBase; up: Up; onPrompt: (label: string, text: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<KbDoc | null>(null);
  const [view, setView] = useState<ItemKind>('nls');
  const [levelF, setLevelF] = useState<Level | ''>('');
  const [q, setQ] = useState('');
  const [onlyUnverified, setOnlyUnverified] = useState(false);
  const conflicts = useMemo(() => findConflicts(kb), [kb]);

  const addFiles = async (files: File[]) => {
    setBusy(true);
    try {
      for (const file of files) {
        const kind = detectKind(file.name, file.type);
        if (kind === 'other') { toast(`Không hỗ trợ "${file.name}".`, 'warn'); continue; }
        const buf = await file.arrayBuffer();
        const hash = await sha256(buf);
        const dup = kb.docs.find((d) => d.hash === hash);
        if (dup && !(await confirmDialog(`"${file.name}" trùng nội dung (SHA-256) với tài liệu "${dup.name}" đã có trong kho. Vẫn thêm?`, { confirmLabel: 'Vẫn thêm' }))) continue;
        let ex: { text: string; pages?: string[]; warnings: string[] };
        try { ex = await extractFile(file, file.name); } catch (e) { ex = { text: '', warnings: [`Không đọc được nội dung: ${(e as Error).message}`] }; }
        const stored = await putFile(file, file.name);
        const doc: KbDoc = {
          id: uid('kb_'), fileId: stored.id, name: file.name, category: guessCategory(file.name), issuer: '', number: '', date: '', level: 'Tiểu học', grades: '', subject: '',
          scope: '', version: '', status: 'unverified', hash, text: ex.text, pages: ex.pages?.length ?? 1, size: file.size, addedAt: Date.now(), useAsBasis: false, warnings: ex.warnings,
        };
        up((k) => ({ ...k, docs: [...k.docs, doc] }));
      }
      toast('Đã lưu tài liệu vào kho tri thức trên thiết bị.');
    } finally { setBusy(false); }
  };
  const patchDoc = (id: string, x: Partial<KbDoc>) => up((k) => ({ ...k, docs: k.docs.map((d) => (d.id === id ? { ...d, ...x } : d)) }));
  const removeDoc = async (d: KbDoc) => {
    const n = kb.nls.filter((x) => x.source.docId === d.id).length + kb.ai.filter((x) => x.source.docId === d.id).length + kb.atm.filter((x) => x.source.docId === d.id).length;
    if (!(await confirmDialog(`Xóa "${d.name}" khỏi kho${n ? ` cùng ${n} mục đã trích từ tài liệu này` : ''}? Không thể hoàn tác.`, { danger: true, confirmLabel: 'Xóa' }))) return;
    await deleteFile(d.fileId);
    up((k) => ({ ...k, docs: k.docs.filter((x) => x.id !== d.id), nls: k.nls.filter((x) => x.source.docId !== d.id), ai: k.ai.filter((x) => x.source.docId !== d.id), atm: k.atm.filter((x) => x.source.docId !== d.id) }));
  };
  const extract = (d: KbDoc, kind: 'nls' | 'ai') => {
    if (!d.text.trim()) return toast('Tài liệu không có lớp văn bản để trích xuất (có thể là PDF dạng ảnh). Hãy dùng "Nhờ AI trích bảng" hoặc nhập CSV.', 'warn', 7000);
    const level = (LEVELS.includes(d.level as Level) ? d.level : 'Tiểu học') as Level;
    if (kind === 'nls') {
      const c = extractNlsCandidates(d.text, d, level);
      const r = mergeCandidates(kb.nls, c);
      up((k) => ({ ...k, nls: r.list }));
      toast(c.length ? `Tìm thấy ${c.length} ứng viên mã NLS (thêm mới ${r.added}). Tất cả ở trạng thái CHƯA XÁC MINH.` : 'Không tìm thấy dòng nào có dạng mã năng lực số (vd 1.1.CB1a).', c.length ? 'ok' : 'warn', 6000);
    } else {
      const c = extractAiCandidates(d.text, d, level);
      const r = mergeCandidates(kb.ai, c);
      up((k) => ({ ...k, ai: r.list }));
      toast(c.length ? `Tìm thấy ${c.length} ứng viên yêu cầu giáo dục AI (thêm mới ${r.added}). Tất cả ở trạng thái CHƯA XÁC MINH.` : 'Không tìm thấy dòng nào có dạng mã yêu cầu AI (vd 2.D1.1).', c.length ? 'ok' : 'warn', 6000);
    }
    setView(kind);
  };

  // Nhập bảng
  const [imp, setImp] = useState<{ kind: ItemKind; level: Level; docId: string }>({ kind: 'nls', level: 'Tiểu học', docId: '' });
  const [impErrors, setImpErrors] = useState<string[]>([]);
  const importFile = async (files: File[]) => {
    const f = files[0];
    const doc = kb.docs.find((d) => d.id === imp.docId) ?? { id: `import:${f.name}`, name: f.name };
    let rows: Record<string, unknown>[] = [];
    try {
      if (/\.json$/i.test(f.name)) {
        const data = JSON.parse(await f.text());
        rows = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
      } else if (/\.xlsx$/i.test(f.name)) {
        const sheets = await extractXlsx(await f.arrayBuffer());
        rows = sheets.flatMap((s) => rowsFromMatrix(s.rows));
      } else rows = rowsFromMatrix(parseCsv((await f.text()).replace(/^\ufeff/, '')));
    } catch (e) { return toast(`Không đọc được tệp: ${(e as Error).message}`, 'err'); }
    const r = importRows(rows, imp.kind, doc, imp.level);
    setImpErrors(r.errors);
    if (imp.kind === 'nls') up((k) => ({ ...k, nls: mergeCandidates(k.nls, r.items as NlsIndicator[]).list }));
    else if (imp.kind === 'ai') up((k) => ({ ...k, ai: mergeCandidates(k.ai, r.items as AiRequirement[]).list }));
    else up((k) => ({ ...k, atm: mergeCandidates(k.atm, r.items as AtmItem[]).list }));
    setView(imp.kind);
    toast(`Đã nhập ${r.items.length} mục (chưa xác minh). ${r.errors.length ? `${r.errors.length} dòng bị bỏ qua.` : ''}`, r.errors.length ? 'warn' : 'ok');
  };

  // Danh sách mục
  type AnyItem = NlsIndicator | AiRequirement | AtmItem;
  const list = (kb[view] as AnyItem[]).filter((x) => (!levelF || x.level === levelF) && (!onlyUnverified || !x.verified) && (!q || normalize(JSON.stringify(x)).includes(normalize(q))));
  const patchItem = (id: string, x: Partial<AnyItem>) => up((k) => ({ ...k, [view]: (k[view] as AnyItem[]).map((i) => (i.id === id ? { ...i, ...x } : i)) }));
  const removeItem = (id: string) => up((k) => ({ ...k, [view]: (k[view] as AnyItem[]).filter((i) => i.id !== id) }));
  const verifyAll = async () => {
    const ids = new Set(list.filter((x) => !x.verified).map((x) => x.id));
    if (!ids.size) return;
    if (await confirmDialog(`Xác nhận ${ids.size} mục đang hiển thị là ĐÃ ĐỐI CHIẾU với tài liệu gốc? Chỉ xác nhận khi bạn đã kiểm tra từng mã và nội dung.`, { confirmLabel: 'Tôi đã đối chiếu' })) up((k) => ({ ...k, [view]: (k[view] as AnyItem[]).map((i) => (ids.has(i.id) ? { ...i, verified: true } : i)) }));
  };
  const counts = (xs: { verified: boolean }[]) => `${xs.filter((x) => x.verified).length}/${xs.length}`;

  return (
    <div className="space-y-4">
      <Notice tone="warn" title="Ứng dụng KHÔNG kèm sẵn bộ mã chính thức">
        Mọi mã năng lực số, yêu cầu giáo dục AI, nội dung an toàn mạng chỉ có trong kho khi bạn tải tài liệu chính thức lên, trích xuất và tự đối chiếu xác nhận. Ứng dụng không tạo mã, không suy diễn nội dung từ cấu trúc mã.
      </Notice>

      <Card title={`Tài liệu trong kho (${kb.docs.length})`} actions={<FileButton size="sm" accept={ACCEPT_DOCS} multiple icon={<Upload size={14} />} onFiles={addFiles}>Tải tài liệu</FileButton>}>
        {busy && <p className="mb-2 text-xs text-muted">Đang đọc tài liệu (PDF lớn có thể mất vài chục giây)…</p>}
        {kb.docs.length === 0 && <p className="text-xs text-muted">Chưa có tài liệu. Tải khung năng lực số, tài liệu tập huấn giáo dục AI, văn bản hướng dẫn… (PDF/DOCX/XLSX/TXT).</p>}
        <ul className="space-y-2">
          {kb.docs.map((d) => (
            <li key={d.id} className="rounded-lg border border-line bg-panel2 p-2">
              <div className="flex flex-wrap items-center gap-2">
                <TextInput className="min-w-48 flex-1 font-medium" value={d.name} onChange={(name) => patchDoc(d.id, { name })} aria-label="Tên tài liệu" />
                <Select value={d.category} onChange={(category) => patchDoc(d.id, { category })} options={KB_CATEGORIES} aria-label="Nhóm tài liệu" />
                <Select value={d.status} onChange={(status: VerifyStatus) => patchDoc(d.id, { status, useAsBasis: status === 'obsolete' ? false : d.useAsBasis })} options={(Object.keys(VERIFY_LABEL) as VerifyStatus[]).map((s) => ({ value: s, label: VERIFY_LABEL[s] }))} aria-label="Trạng thái" />
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                <TextInput value={d.issuer} onChange={(issuer) => patchDoc(d.id, { issuer })} placeholder="Cơ quan ban hành" aria-label="Cơ quan ban hành" />
                <TextInput value={d.number} onChange={(number) => patchDoc(d.id, { number })} placeholder="Số hiệu" aria-label="Số hiệu" />
                <TextInput value={d.date} onChange={(date) => patchDoc(d.id, { date })} placeholder="Ngày ban hành" aria-label="Ngày ban hành" />
                <Select value={d.level} onChange={(level) => patchDoc(d.id, { level })} options={LEVELS} aria-label="Cấp học" />
                <TextInput value={d.grades} onChange={(grades) => patchDoc(d.id, { grades })} placeholder="Khối lớp (vd 1-5)" aria-label="Khối lớp" />
                <TextInput value={d.version} onChange={(version) => patchDoc(d.id, { version })} placeholder="Phiên bản" aria-label="Phiên bản" />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                <Toggle checked={d.useAsBasis} disabled={d.status === 'obsolete'} onChange={(useAsBasis) => patchDoc(d.id, { useAsBasis })} label="Dùng làm căn cứ" />
                <Select value={d.replacedBy ?? ''} onChange={(replacedBy) => patchDoc(d.id, { replacedBy: replacedBy || undefined, status: replacedBy ? 'obsolete' : d.status, useAsBasis: replacedBy ? false : d.useAsBasis })} options={kb.docs.filter((x) => x.id !== d.id).map((x) => ({ value: x.id, label: `Được thay thế bởi: ${x.name}` }))} placeholder="Không bị thay thế" aria-label="Được thay thế bởi" />
                <Badge>{d.pages} trang</Badge>
                <Badge>{d.text.length.toLocaleString('vi-VN')} ký tự</Badge>
                {d.warnings.map((w) => <Badge key={w} tone="warn">{w}</Badge>)}
                <span className="ml-auto flex flex-wrap gap-1">
                  <Button size="sm" icon={<FileSearch size={13} />} onClick={() => extract(d, 'nls')}>Trích mã NLS</Button>
                  <Button size="sm" icon={<FileSearch size={13} />} onClick={() => extract(d, 'ai')}>Trích yêu cầu AI</Button>
                  <IconButton label="Xem nội dung" onClick={() => setPreview(d)}><Eye size={15} /></IconButton>
                  <IconButton label="Xóa tài liệu" onClick={() => removeDoc(d)}><Trash2 size={15} /></IconButton>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {conflicts.length > 0 && (
        <Notice tone="err" title="Xung đột giữa các nguồn">
          <ul className="list-disc pl-4">{conflicts.map((c) => <li key={c}>{c}</li>)}</ul>
        </Notice>
      )}

      <Card title="Nhập bảng mã đã chuẩn bị (CSV / XLSX / JSON)" collapsible defaultOpen={false}>
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Loại"><Select value={imp.kind} onChange={(kind: ItemKind) => setImp({ ...imp, kind })} options={[{ value: 'nls', label: 'Năng lực số' }, { value: 'ai', label: 'Giáo dục AI' }, { value: 'atm', label: 'An toàn mạng' }]} /></Field>
          <Field label="Cấp học"><Select value={imp.level} onChange={(level: Level) => setImp({ ...imp, level })} options={LEVELS} /></Field>
          <Field label="Tài liệu nguồn" className="min-w-52 flex-1"><Select value={imp.docId} onChange={(docId) => setImp({ ...imp, docId })} options={kb.docs.map((d) => ({ value: d.id, label: d.name }))} placeholder="(ghi theo tên tệp nhập)" /></Field>
          <FileButton accept=".csv,.txt,.xlsx,.json" icon={<Upload size={14} />} onFiles={importFile}>Chọn tệp</FileButton>
        </div>
        <p className="mt-2 text-xs text-muted">Cột nhận diện: Mã, Nội dung/Yêu cầu cần đạt, Bậc, Lớp, Năng lực, Chủ đề, Mở rộng, Trang. Mã sai định dạng bị bỏ qua và báo lỗi cụ thể.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => onPrompt('Nhờ AI trích bảng mã NLS', NLS_EXTRACT(kb, 'nls'))}>Câu lệnh nhờ AI trích bảng NLS</Button>
          <Button size="sm" onClick={() => onPrompt('Nhờ AI trích yêu cầu giáo dục AI', NLS_EXTRACT(kb, 'ai'))}>Câu lệnh nhờ AI trích yêu cầu AI</Button>
        </div>
        {impErrors.length > 0 && <Notice tone="warn" title={`${impErrors.length} dòng bị bỏ qua`} className="mt-2"><ul className="max-h-40 list-disc overflow-auto pl-4">{impErrors.map((e) => <li key={e}>{e}</li>)}</ul></Notice>}
      </Card>

      <Card title="Bảng ánh xạ bậc → khối lớp" collapsible defaultOpen={false} subtitle="Mặc định Tiểu học: CB1 → lớp 1–3, CB2 → lớp 4–5. Chỉ sửa khi văn bản chính thức quy định khác.">
        <div className="space-y-2">
          {kb.tierMap.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
              <Select value={t.level} onChange={(level: Level) => up((k) => ({ ...k, tierMap: k.tierMap.map((x, j) => (j === i ? { ...x, level } : x)) }))} options={LEVELS} aria-label="Cấp học" />
              <TextInput value={t.tier} onChange={(tier) => up((k) => ({ ...k, tierMap: k.tierMap.map((x, j) => (j === i ? { ...x, tier: tier.toUpperCase() } : x)) }))} aria-label="Bậc" />
              <TextInput value={t.grades.join(', ')} onChange={(g) => up((k) => ({ ...k, tierMap: k.tierMap.map((x, j) => (j === i ? { ...x, grades: g.split(/[,\s]+/).map(Number).filter((n) => n > 0 && n <= 12) } : x)) }))} aria-label="Khối lớp" />
              <IconButton label="Xóa dòng" onClick={() => up((k) => ({ ...k, tierMap: k.tierMap.filter((_, j) => j !== i) }))}><Trash2 size={14} /></IconButton>
            </div>
          ))}
          <Button size="sm" icon={<Plus size={14} />} onClick={() => up((k) => ({ ...k, tierMap: [...k.tierMap, { level: 'THCS', tier: '', grades: [] }] }))}>Thêm ánh xạ</Button>
        </div>
      </Card>

      <Card title="Mục trong kho" actions={<Button size="sm" icon={<CheckCheck size={14} />} onClick={verifyAll}>Xác nhận các mục đang lọc</Button>}>
        <Tabs tabs={[{ id: 'nls', label: `Năng lực số (${counts(kb.nls)})` }, { id: 'ai', label: `Giáo dục AI (${counts(kb.ai)})` }, { id: 'atm', label: `An toàn mạng (${counts(kb.atm)})` }] as const} value={view} onChange={setView} />
        <div className="my-2 flex flex-wrap items-center gap-2">
          <TextInput className="min-w-48 flex-1" value={q} onChange={setQ} placeholder="Tìm mã hoặc nội dung (không cần dấu)…" aria-label="Tìm trong kho" />
          <Select value={levelF} onChange={setLevelF} options={LEVELS} placeholder="Mọi cấp học" aria-label="Lọc cấp học" />
          <Check checked={onlyUnverified} onChange={setOnlyUnverified} label="Chỉ mục chưa xác minh" />
          {view === 'atm' && <Button size="sm" icon={<Plus size={14} />} onClick={() => up((k) => ({ ...k, atm: [...k.atm, { id: uid('atm_'), topic: ATM_TOPICS[0], title: '', content: '', grades: '', level: 'Tiểu học', source: { docId: '', docName: '[nhập tay — ghi nguồn]', page: null, section: '' }, verified: false }] }))}>Thêm nội dung ATM</Button>}
        </div>
        {list.length === 0 && <p className="text-xs text-muted">Không có mục nào.</p>}
        <ul className="max-h-[60vh] space-y-1.5 overflow-auto">
          {list.slice(0, 300).map((x) => (
            <li key={x.id} className="rounded-lg border border-line bg-panel2 p-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {'code' in x && <Badge tone="primary">{x.code}</Badge>}
                {'tier' in x && <Badge>{x.tier}</Badge>}
                {'grade' in x && x.grade !== null && <Badge>Lớp {x.grade}</Badge>}
                {'extension' in x && x.extension && <Badge tone="warn">Mở rộng – không bắt buộc</Badge>}
                <Badge>{x.level}</Badge>
                <span className="text-muted">{x.source.docName}{x.source.page ? `, tr. ${x.source.page}` : ''}</span>
                <span className="ml-auto flex items-center gap-1">
                  <Check checked={x.verified} onChange={(verified) => patchItem(x.id, { verified })} label="Đã đối chiếu" />
                  <IconButton label="Xóa mục" onClick={() => removeItem(x.id)}><Trash2 size={13} /></IconButton>
                </span>
              </div>
              {view === 'atm' && 'topic' in x ? (
                <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                  <Select value={x.topic} onChange={(topic) => patchItem(x.id, { topic })} options={ATM_TOPICS} aria-label="Chủ đề ATM" />
                  <TextInput value={x.title} onChange={(title) => patchItem(x.id, { title })} placeholder="Tiêu đề nội dung" aria-label="Tiêu đề" />
                  <TextArea className="sm:col-span-2" rows={2} value={x.content} onChange={(content) => patchItem(x.id, { content })} placeholder="Nội dung (nguyên văn tài liệu)" aria-label="Nội dung" />
                  <TextInput value={x.grades} onChange={(grades) => patchItem(x.id, { grades })} placeholder="Khối lớp" aria-label="Khối lớp" />
                  <TextInput value={x.source.docName} onChange={(docName) => patchItem(x.id, { source: { ...x.source, docName } })} placeholder="Nguồn" aria-label="Nguồn" />
                </div>
              ) : (
                <TextArea className="mt-1.5" rows={2} value={'text' in x ? x.text : ''} onChange={(text) => patchItem(x.id, { text } as Partial<AnyItem>)} aria-label="Nội dung nguyên văn" />
              )}
            </li>
          ))}
        </ul>
        {list.length > 300 && <p className="mt-2 text-xs text-muted">Đang hiển thị 300/{list.length} mục — dùng ô tìm kiếm để thu hẹp.</p>}
      </Card>

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.name ?? ''} wide>
        <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap rounded-lg bg-panel2 p-3 text-xs">{preview?.text || '(Không có lớp văn bản.)'}</pre>
      </Modal>
    </div>
  );
}

function guessCategory(name: string): string {
  const n = normalize(name);
  if (/nang luc so/.test(n)) return 'Khung năng lực số';
  if (/(giao duc ai|tri tue nhan tao|\bai\b)/.test(n)) return /tap huan/.test(n) ? 'Tài liệu tập huấn giáo dục AI' : 'Khung / tài liệu giáo dục AI';
  if (/(an toan|atm|an ninh mang)/.test(n)) return 'Tài liệu an toàn thông tin, an toàn mạng';
  if (/tin hoc/.test(n)) return 'Sách giáo khoa / sách giáo viên';
  if (/(quyet dinh|thong tu)/.test(n)) return 'Quyết định / Thông tư';
  if (/cong van/.test(n)) return 'Công văn hướng dẫn';
  return 'Tài liệu khác';
}

const NLS_EXTRACT = (kb: KnowledgeBase, kind: 'nls' | 'ai') =>
  tableExtractionPrompt(kind, kb.docs.find((d) => (kind === 'nls' ? /năng lực số/i : /AI/).test(d.category))?.name ?? '[TÊN TÀI LIỆU]', '');
