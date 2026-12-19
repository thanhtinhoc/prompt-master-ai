import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Paperclip, Plus, Trash2 } from 'lucide-react';
import { barChartSvg, calcTable, fmt, TABLE_KIND_LABEL, type DataRow, type DataTable, type TableKind } from '../../analysis/stats';
import { downloadBlob } from '../../lib/exporters';
import { uid } from '../../lib/text';
import { checkEvidence, claimEvidenceTable } from '../../skkn/checks';
import {
  createDataTable, createEvidence, createSolution, EVIDENCE_TYPES, INFO_GROUPS, SOLUTION_STATUS_LABEL, visibleFields,
  type Evidence, type Solution, type SolutionStatus,
} from '../../skkn/model';
import { useSettings } from '../../store/settings';
import { deleteFile, putFile } from '../../store/db';
import { confirmDialog } from '../../ui/confirm';
import { FileButton } from '../../ui/FileButton';
import { Badge, Button, Card, Check, ComboInput, Field, IconButton, Notice, Select, TextArea, TextInput, Toggle } from '../../ui/kit';
import { toast } from '../../ui/toast';
import { IssueList, type StepProps } from './common';

/* ============ Bước 5: Thông tin ============ */
export function InfoStep({ p, up }: StepProps) {
  const setInfo = (k: string, val: string) => up((o) => ({ ...o, info: { ...o.info, [k]: val } }));
  const patchSol = (id: string, patch: Partial<Solution>) => up((o) => ({ ...o, solutions: o.solutions.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const moveSol = (i: number, d: -1 | 1) => up((o) => {
    const l = [...o.solutions];
    const j = i + d;
    if (j < 0 || j >= l.length) return o;
    [l[i], l[j]] = [l[j], l[i]];
    return { ...o, solutions: l };
  });
  return (
    <>
      <Notice tone="info">Chỉ nhập thông tin thật. Ô để trống sẽ được đánh dấu [CẦN BỔ SUNG] trong câu lệnh — AI được yêu cầu không tự bịa.</Notice>
      {INFO_GROUPS.map((g) => {
        if (g.id === 'solutions') return (
          <Card key={g.id} title={g.label} collapsible>
            <div className="space-y-3">
              {visibleFields(p.needs, g.fields).map((f) => (
                <Field key={f.key} label={f.label}><TextArea rows={2} value={p.info[f.key] ?? ''} onChange={(x) => setInfo(f.key, x)} placeholder={f.placeholder} aria-label={f.label} /></Field>
              ))}
              {p.solutions.map((s, i) => (
                <div key={s.id} className="rounded-xl border border-line bg-panel2 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <TextInput className="min-w-48 flex-1 font-medium" value={s.name} onChange={(name) => patchSol(s.id, { name })} aria-label="Tên giải pháp" />
                    <Select value={s.status} onChange={(status: SolutionStatus) => patchSol(s.id, { status })} options={(Object.keys(SOLUTION_STATUS_LABEL) as SolutionStatus[]).map((k) => ({ value: k, label: SOLUTION_STATUS_LABEL[k] }))} aria-label="Trạng thái" />
                    <IconButton label="Lên" onClick={() => moveSol(i, -1)}><ArrowUp size={14} /></IconButton>
                    <IconButton label="Xuống" onClick={() => moveSol(i, 1)}><ArrowDown size={14} /></IconButton>
                    <IconButton label="Xóa giải pháp" onClick={async () => { if (await confirmDialog(`Xóa "${s.name}"?`, { danger: true, confirmLabel: 'Xóa' })) up((o) => ({ ...o, solutions: o.solutions.filter((x) => x.id !== s.id) })); }}><Trash2 size={14} /></IconButton>
                  </div>
                  {s.status === 'planned' && <p className="mt-1 text-[11px] text-warn">Giải pháp dự kiến: câu lệnh sẽ yêu cầu AI viết là "dự kiến", không mô tả như đã thực hiện, không có kết quả.</p>}
                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    <Field label="Mục tiêu"><TextArea rows={2} value={s.purpose} onChange={(purpose) => patchSol(s.id, { purpose })} /></Field>
                    <Field label="Các bước thực hiện"><TextArea rows={2} value={s.steps} onChange={(steps) => patchSol(s.id, { steps })} /></Field>
                    <Field label="Điều kiện thực hiện"><TextArea rows={2} value={s.conditions} onChange={(conditions) => patchSol(s.id, { conditions })} /></Field>
                    <Field label="Kết quả thật (nếu có)"><TextArea rows={2} value={s.result} onChange={(result) => patchSol(s.id, { result })} placeholder={s.status === 'planned' ? 'Giải pháp dự kiến không có kết quả' : ''} /></Field>
                    <Field label="Mã minh chứng (VD: MC01, MC03)"><TextInput value={s.evidenceCodes} onChange={(evidenceCodes) => patchSol(s.id, { evidenceCodes })} /></Field>
                  </div>
                </div>
              ))}
              <Button size="sm" icon={<Plus size={14} />} onClick={() => up((o) => ({ ...o, solutions: [...o.solutions, createSolution(o.solutions.length + 1)] }))}>Thêm giải pháp</Button>
            </div>
          </Card>
        );
        const fields = visibleFields(p.needs, g.fields);
        return (
          <Card key={g.id} title={g.label} collapsible defaultOpen={g.id !== 'proof'}>
            <div className="grid gap-3 md:grid-cols-2">
              {fields.map((f) => (
                <Field key={f.key} label={f.label} className={f.multiline ? 'md:col-span-2' : ''}>
                  {f.multiline
                    ? <TextArea rows={3} value={p.info[f.key] ?? ''} onChange={(x) => setInfo(f.key, x)} placeholder={f.placeholder} aria-label={f.label} />
                    : <TextInput value={p.info[f.key] ?? ''} onChange={(x) => setInfo(f.key, x)} placeholder={f.placeholder} aria-label={f.label} />}
                </Field>
              ))}
            </div>
          </Card>
        );
      })}
    </>
  );
}

/* ============ Bước 6: Số liệu & minh chứng ============ */
function parseNum(s: string): number | null {
  const t = s.trim().replace(/\s/g, '').replace(/%$/, '');
  if (!t) return null;
  const n = Number(t.includes(',') && !t.includes('.') ? t.replace(',', '.') : t.replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

function TableEditor({ t, onChange, onRemove }: { t: DataTable; onChange: (t: DataTable) => void; onRemove: () => void }) {
  const settings = useSettings();
  const [paste, setPaste] = useState('');
  const calc = useMemo(() => calcTable(t), [t]);
  const svg = useMemo(() => (t.rows.length ? barChartSvg(t, calc, { dark: settings.theme !== 'light' }) : ''), [t, calc, settings.theme]);
  const patch = (x: Partial<DataTable>) => onChange({ ...t, ...x });
  const patchRow = (id: string, x: Partial<DataRow>) => patch({ rows: t.rows.map((r) => (r.id === id ? { ...r, ...x } : r)) });
  const importPaste = () => {
    const rows: DataRow[] = [];
    for (const line of paste.replace(/\r/g, '').split('\n')) {
      const cells = line.split(/\t|;|\|/).map((c) => c.trim());
      if (cells.length < 2 || !cells[0]) continue;
      const b = parseNum(cells[1] ?? '');
      const a = parseNum(cells[2] ?? '');
      if (b === null && a === null) continue;
      rows.push({ id: uid('r_'), label: cells[0], before: b, after: a });
    }
    if (!rows.length) return toast('Không đọc được dòng nào. Mỗi dòng: Nội dung<Tab>Trước<Tab>Sau.', 'warn');
    patch({ rows: [...t.rows, ...rows] });
    setPaste('');
    toast(`Đã thêm ${rows.length} dòng.`);
  };
  return (
    <Card title={<TextInput value={t.name} onChange={(name) => patch({ name })} aria-label="Tên bảng" />} actions={<IconButton label="Xóa bảng" onClick={onRemove}><Trash2 size={15} /></IconButton>}>
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-3">
          <Field label="Loại bảng"><Select value={t.kind} onChange={(kind: TableKind) => patch({ kind })} options={(Object.keys(TABLE_KIND_LABEL) as TableKind[]).map((k) => ({ value: k, label: TABLE_KIND_LABEL[k] }))} /></Field>
          <Field label="Đơn vị"><ComboInput value={t.unit} onChange={(unit) => patch({ unit })} options={['học sinh', '%', 'điểm', 'giờ', 'phút', 'đồng', 'bài', 'lượt']} /></Field>
          <Field label="Nguồn số liệu"><TextInput value={t.source} onChange={(source) => patch({ source })} placeholder="VD: Khảo sát ngày 15/9/2025, MC03" /></Field>
          <Field label="Nhãn cột 1"><TextInput value={t.beforeLabel} onChange={(beforeLabel) => patch({ beforeLabel })} /></Field>
          <Field label="Nhãn cột 2"><TextInput value={t.afterLabel} onChange={(afterLabel) => patch({ afterLabel })} /></Field>
          <div className="flex items-end"><Toggle checked={t.valuesArePercent} onChange={(valuesArePercent) => patch({ valuesArePercent })} label="Giá trị đã là %" /></div>
          {!t.valuesArePercent && <>
            <Field label={`Tổng số đối tượng – ${t.beforeLabel}`}><TextInput type="number" value={t.totalBefore ?? ''} onChange={(x) => patch({ totalBefore: parseNum(x) })} /></Field>
            <Field label={`Tổng số đối tượng – ${t.afterLabel}`}><TextInput type="number" value={t.totalAfter ?? ''} onChange={(x) => patch({ totalAfter: parseNum(x) })} /></Field>
          </>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead className="text-muted">
              <tr className="border-b border-line text-left">
                <th className="py-1.5 pr-2">Nội dung</th><th className="pr-2">{t.beforeLabel}</th><th className="pr-2">{t.afterLabel}</th>
                <th className="pr-2">% trước</th><th className="pr-2">% sau</th><th className="pr-2">Chênh lệch</th><th className="pr-2">Điểm %</th><th className="pr-2">Tương đối</th><th />
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((r) => (
                <tr key={r.row.id} className="border-b border-line/60">
                  <td className="py-1 pr-2"><TextInput value={r.row.label} onChange={(label) => patchRow(r.row.id, { label })} aria-label="Nội dung" /></td>
                  <td className="pr-2"><TextInput className="w-20" value={r.row.before ?? ''} onChange={(x) => patchRow(r.row.id, { before: parseNum(x) })} aria-label="Giá trị trước" /></td>
                  <td className="pr-2"><TextInput className="w-20" value={r.row.after ?? ''} onChange={(x) => patchRow(r.row.id, { after: parseNum(x) })} aria-label="Giá trị sau" /></td>
                  <td className="pr-2 tabular-nums">{fmt(r.pBefore, '%')}</td>
                  <td className="pr-2 tabular-nums">{fmt(r.pAfter, '%')}</td>
                  <td className="pr-2 tabular-nums">{fmt(r.absDiff)}</td>
                  <td className="pr-2 tabular-nums">{fmt(r.ppDiff)}</td>
                  <td className="pr-2 tabular-nums">{fmt(r.relChange, '%')}</td>
                  <td><IconButton label="Xóa dòng" onClick={() => patch({ rows: t.rows.filter((x) => x.id !== r.row.id) })}><Trash2 size={13} /></IconButton></td>
                </tr>
              ))}
              {calc.rows.length > 0 && (
                <tr className="font-medium"><td className="py-1.5">Tổng</td><td className="tabular-nums">{fmt(calc.sumBefore)}</td><td className="tabular-nums">{fmt(calc.sumAfter)}</td><td colSpan={6} /></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" icon={<Plus size={14} />} onClick={() => patch({ rows: [...t.rows, { id: uid('r_'), label: '', before: null, after: null }] })}>Thêm dòng</Button>
        </div>
        <Field label="Dán nhiều dòng từ Excel (Nội dung ⇥ Trước ⇥ Sau)">
          <div className="flex gap-2"><TextArea rows={2} value={paste} onChange={setPaste} aria-label="Dán số liệu" /><Button size="sm" onClick={importPaste}>Thêm</Button></div>
        </Field>
        <Field label="Nhận xét của tác giả (ứng dụng đối chiếu với số liệu)"><TextArea rows={2} value={t.note} onChange={(note) => patch({ note })} placeholder="VD: Tỷ lệ học sinh đạt mức tốt tăng từ … lên …" /></Field>
        {calc.issues.length > 0 && <IssueList issues={calc.issues.map((i, k) => ({ code: `${k}`, severity: i.level, message: i.message }))} />}
        {svg && (
          <div>
            <div className="overflow-x-auto rounded-lg border border-line bg-panel2 p-2" dangerouslySetInnerHTML={{ __html: svg }} />
            <Button size="sm" className="mt-2" icon={<Download size={14} />} onClick={() => downloadBlob(new Blob([barChartSvg(t, calc)], { type: 'image/svg+xml' }), `${t.name || 'bieu-do'}.svg`)}>Tải biểu đồ (SVG)</Button>
          </div>
        )}
      </div>
    </Card>
  );
}

export function DataStep({ p, up, usePrompt }: StepProps) {
  const evIssues = useMemo(() => checkEvidence(p), [p]);
  const claims = useMemo(() => claimEvidenceTable(p), [p]);
  const patchEv = (id: string, x: Partial<Evidence>) => up((o) => ({ ...o, evidence: o.evidence.map((e) => (e.id === id ? { ...e, ...x } : e)) }));
  const attach = async (e: Evidence, f: File) => {
    const stored = await putFile(f, f.name);
    if (e.fileId) await deleteFile(e.fileId);
    patchEv(e.id, { fileId: stored.id, name: e.name || f.name });
    toast('Đã lưu tệp minh chứng trên thiết bị.');
  };
  return (
    <>
      <Card title="Bảng số liệu" subtitle="Ứng dụng tự tính tổng, tỷ lệ %, chênh lệch tuyệt đối, chênh lệch điểm %, thay đổi tương đối (không chia cho 0).">
        {p.tables.length === 0 && (
          <Notice tone="warn" title="Chưa có số liệu thật">Không nhập số liệu minh họa vào hồ sơ chính thức. Nếu chưa có, hãy tạo phiếu khảo sát và bảng trống để thu thập.
            <div className="mt-2"><Button size="sm" onClick={() => usePrompt('q:survey')}>Câu lệnh tạo phiếu khảo sát + bảng trống</Button></div>
          </Notice>
        )}
        <Button size="sm" className="mt-2" icon={<Plus size={14} />} onClick={() => up((o) => ({ ...o, tables: [...o.tables, createDataTable()] }))}>Thêm bảng số liệu</Button>
      </Card>
      {p.tables.map((t) => (
        <TableEditor key={t.id} t={t} onChange={(nt) => up((o) => ({ ...o, tables: o.tables.map((x) => (x.id === t.id ? nt : x)) }))} onRemove={async () => { if (await confirmDialog(`Xóa bảng "${t.name}"?`, { danger: true, confirmLabel: 'Xóa' })) up((o) => ({ ...o, tables: o.tables.filter((x) => x.id !== t.id) })); }} />
      ))}

      <Card title={`Danh mục minh chứng (${p.evidence.length})`} actions={<Button size="sm" icon={<Plus size={14} />} onClick={() => up((o) => ({ ...o, evidence: [...o.evidence, createEvidence(o.evidence)] }))}>Thêm minh chứng</Button>}>
        <div className="space-y-2">
          {p.evidence.map((e) => (
            <div key={e.id} className="rounded-lg border border-line bg-panel2 p-2">
              <div className="grid gap-2 sm:grid-cols-[90px_1fr_160px_auto]">
                <TextInput value={e.code} onChange={(code) => patchEv(e.id, { code: code.toUpperCase() })} aria-label="Mã minh chứng" />
                <TextInput value={e.name} onChange={(name) => patchEv(e.id, { name })} placeholder="Tên minh chứng" aria-label="Tên minh chứng" />
                <Select value={e.type} onChange={(type) => patchEv(e.id, { type })} options={EVIDENCE_TYPES} aria-label="Loại minh chứng" />
                <span className="flex items-center">
                  <FileButton size="sm" variant="ghost" accept="image/*,.pdf,.docx,.xlsx,.txt,video/*" icon={<Paperclip size={13} />} onFiles={(f) => attach(e, f[0])}>{e.fileId ? 'Đổi tệp' : 'Đính kèm'}</FileButton>
                  <IconButton label="Xóa minh chứng" onClick={async () => { if (await confirmDialog(`Xóa minh chứng ${e.code}?`, { danger: true, confirmLabel: 'Xóa' })) { if (e.fileId) await deleteFile(e.fileId); up((o) => ({ ...o, evidence: o.evidence.filter((x) => x.id !== e.id) })); } }}><Trash2 size={14} /></IconButton>
                </span>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <TextInput value={e.time} onChange={(time) => patchEv(e.id, { time })} placeholder="Thời gian (VD: 10/2025)" aria-label="Thời gian" />
                <TextInput value={e.place} onChange={(place) => patchEv(e.id, { place })} placeholder="Địa điểm" aria-label="Địa điểm" />
                <TextInput value={e.creator} onChange={(creator) => patchEv(e.id, { creator })} placeholder="Người thực hiện" aria-label="Người thực hiện" />
                <TextInput className="sm:col-span-2" value={e.description} onChange={(description) => patchEv(e.id, { description })} placeholder="Mô tả ngắn" aria-label="Mô tả" />
                <TextInput value={e.supports} onChange={(supports) => patchEv(e.id, { supports })} placeholder="Chứng minh cho nhận định/mục nào" aria-label="Chứng minh cho" />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Check checked={e.confidential} onChange={(confidential) => patchEv(e.id, { confidential })} label="Có thông tin cá nhân học sinh (cần che trước khi nộp)" />
                {e.fileId && <Badge tone="ok">Đã đính kèm tệp</Badge>}
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Kiểm tra minh chứng">
        <IssueList issues={evIssues} empty="Không phát hiện vấn đề về minh chứng." />
      </Card>
      <Card title="Bảng đối chiếu nhận định ↔ minh chứng (từ bản thảo)" collapsible>
        {claims.length === 0 ? <p className="text-xs text-muted">Chưa có bản thảo hoặc chưa có nhận định về hiệu quả. Dán bản thảo ở bước "Tạo câu lệnh".</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-muted"><tr className="border-b border-line"><th className="py-1.5 pr-2">Nhận định</th><th className="pr-2">Minh chứng</th><th>Tình trạng</th></tr></thead>
              <tbody>
                {claims.map((c, i) => (
                  <tr key={i} className="border-b border-line/60 align-top">
                    <td className="py-1.5 pr-2">{c.claim}</td>
                    <td className="pr-2">{c.codes.join(', ') || '—'}</td>
                    <td><Badge tone={c.status === 'ok' ? 'ok' : c.status === 'missing' ? 'warn' : 'err'}>{c.status === 'ok' ? 'Có minh chứng' : c.status === 'missing' ? 'Thiếu minh chứng' : 'Mã không có trong danh mục'}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

