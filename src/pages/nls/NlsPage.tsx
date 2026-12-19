import { useMemo, useState } from 'react';
import { ClipboardCheck, Database, Download, FileText, ListChecks, Plus, ShieldCheck, Sheet, Trash2, Upload, Wand2 } from 'lucide-react';
import { extractFile } from '../../docs/extract';
import { insertIntoDocx, parseInsertBlocks } from '../../docs/docx';
import { buildDocx, downloadBlob } from '../../lib/exporters';
import { usePersistent } from '../../lib/usePersistent';
import { buildXlsx } from '../../lib/xlsx';
import { filterForLesson, planStats, REVIEW_CLASSES, reviewIntegration, type Candidate, type ReviewReport } from '../../nls/engine';
import { parseCsv } from '../../nls/extract';
import {
  createPlanRow, DEGREES, defaultInput, DOSSIER_TYPES, INTEGRATION_LABEL, LEVEL_MISSING_MESSAGE, LEVELS, levelReady, PLAN_COLUMNS, PRESERVE_OPTIONS,
  type IntegrationInput, type IntegrationKind, type Level, type PlanRow,
} from '../../nls/model';
import { integrationMetaPrompt, NLS_ACTIONS, reviewMetaPrompt, selectedFromFilter } from '../../nls/prompts';
import { useKb } from '../../nls/store';
import { deleteFile, getFile, putFile } from '../../store/db';
import { confirmDialog } from '../../ui/confirm';
import { FileButton } from '../../ui/FileButton';
import { Badge, Button, Card, cx, Field, IconButton, Notice, PageHeader, Select, Tabs, TextArea, TextInput, Toggle } from '../../ui/kit';
import { PromptPanel } from '../../ui/PromptPanel';
import { copyAndOpen } from '../../ui/share';
import { toast } from '../../ui/toast';
import { Workspace } from '../../ui/Workspace';
import { KbTab } from './KbTab';

interface Work {
  input: IntegrationInput;
  picked: string[];
  plan: PlanRow[];
  dossier: string;
  onlyVerified: boolean;
  originalFileId: string | null;
  originalName: string;
  aiResult: string;
}
const initialWork = (): Work => ({ input: defaultInput(), picked: [], plan: [], dossier: '', onlyVerified: true, originalFileId: null, originalName: '', aiResult: '' });
type Tab = 'kb' | 'integrate' | 'review' | 'plan';

export default function NlsPage() {
  const [kb, upKb, kbLoaded] = useKb();
  const [w, setW, loaded] = usePersistent<Work>('nls.work', initialWork);
  const [tab, setTab] = useState<Tab>(() => 'integrate');
  const [promptKey, setPromptKey] = useState('main');
  const [custom, setCustom] = useState<{ label: string; text: string } | null>(null);
  const [review, setReview] = useState<ReviewReport | null>(null);
  const patch = (x: Partial<Work>) => setW((o) => ({ ...o, ...x }));
  const setIn = (x: Partial<IntegrationInput>) => setW((o) => ({ ...o, input: { ...o.input, ...x } }));
  const i = w.input;

  const filter = useMemo(() => filterForLesson(kb, i, { onlyVerified: w.onlyVerified }), [kb, i, w.onlyVerified]);
  const picked = useMemo(() => new Set(w.picked), [w.picked]);
  const sel = useMemo(() => selectedFromFilter(filter, picked), [filter, picked]);
  const ready = levelReady(kb, i.level);
  const reviewSummary = review ? `Tổng mã: ${review.totalCodes}; khác nhau: ${review.uniqueCodes}. ${Object.entries(review.byClass).map(([k, n]) => `${k}: ${n}`).join('; ')}` : '';

  const prompt = useMemo(() => {
    if (promptKey === 'custom' && custom) return custom;
    if (promptKey === 'review') return { label: 'Rà soát với vai trò chuyên viên Sở GDĐT', text: reviewMetaPrompt(i, sel, kb, w.dossier, reviewSummary) };
    if (promptKey.startsWith('a:')) {
      const a = NLS_ACTIONS.find((x) => x.id === promptKey.slice(2));
      if (a) return { label: a.label, text: a.build(i, sel, kb) };
    }
    return { label: 'Câu lệnh tích hợp (mục 14)', text: integrationMetaPrompt(i, sel, kb) };
  }, [promptKey, custom, i, sel, kb, w.dossier, reviewSummary]);

  if (!loaded || !kbLoaded) return <p className="p-6 text-sm text-muted">Đang tải kho tri thức trên thiết bị…</p>;

  const usePrompt = (key: string) => { setPromptKey(key); if (window.innerWidth < 1024) toast('Câu lệnh đã sẵn sàng ở thẻ "Câu lệnh".', 'ok', 2500); };
  const togglePick = (id: string, on: boolean) => patch({ picked: on ? [...w.picked, id] : w.picked.filter((x) => x !== id) });
  const anyKind = (Object.keys(i.kinds) as IntegrationKind[]).some((k) => i.kinds[k]) || i.proposeBest;

  const addToPlan = () => {
    const rows: PlanRow[] = [];
    const base = { lesson: i.lessonName, period: i.duration };
    for (const c of filter.nls.filter((c) => picked.has(c.item.id))) rows.push(createPlanRow({ ...base, kind: 'nls', code: c.item.code, requirement: c.item.text, source: `${c.item.source.docName}${c.item.source.page ? `, tr. ${c.item.source.page}` : ''}` }));
    for (const c of filter.ai.filter((c) => picked.has(c.item.id))) rows.push(createPlanRow({ ...base, kind: 'ai', code: c.item.code, requirement: `${c.item.text}${c.item.extension ? ' (mở rộng – không bắt buộc)' : ''}`, source: `${c.item.source.docName}${c.item.source.page ? `, tr. ${c.item.source.page}` : ''}` }));
    for (const c of filter.atm.filter((c) => picked.has(c.item.id))) rows.push(createPlanRow({ ...base, kind: 'atm', code: '', requirement: `${c.item.title}: ${c.item.content}`, source: c.item.source.docName }));
    if (!rows.length) return toast('Chưa chọn mục nào để đưa vào kế hoạch.', 'warn');
    patch({ plan: [...w.plan, ...rows] });
    toast(`Đã thêm ${rows.length} dòng vào kế hoạch. Hãy bổ sung hoạt động, nhiệm vụ, sản phẩm, đánh giá của học sinh.`);
  };

  const planText = () => [
    `KẾ HOẠCH TÍCH HỢP – ${i.lessonName || i.subject || ''} (${i.level}${i.grade ? `, lớp ${i.grade}` : ''})`,
    PLAN_COLUMNS.join(' | '),
    ...w.plan.map((r, k) => [k + 1, r.lesson, r.period, r.activity, INTEGRATION_LABEL[r.kind], r.code || '—', r.requirement, r.studentTask, r.product, r.assessment, r.equipment, r.degree, r.source].join(' | ')),
  ].join('\n');
  const exportWord = async () => {
    if (!w.plan.length) return toast('Kế hoạch chưa có dòng nào. Dùng thẻ "Kế hoạch" để thêm.', 'warn');
    downloadBlob(await buildDocx(planText(), 'Kế hoạch tích hợp NLS – AI – ATM'), 'ke-hoach-tich-hop.docx');
  };
  const exportExcel = async () => {
    if (!w.plan.length) return toast('Kế hoạch chưa có dòng nào.', 'warn');
    const st = planStats(w.plan, kb);
    downloadBlob(await buildXlsx([
      { name: 'Kế hoạch tích hợp', rows: [PLAN_COLUMNS, ...w.plan.map((r, k) => [k + 1, r.lesson, r.period, r.activity, INTEGRATION_LABEL[r.kind], r.code, r.requirement, r.studentTask, r.product, r.assessment, r.equipment, r.degree, r.source])] },
      { name: 'Thống kê', rows: [['Chỉ số', 'Giá trị'], ['Tổng số hoạt động tích hợp', st.total], ['Năng lực số', st.byKind.nls], ['Giáo dục AI', st.byKind.ai], ['An toàn mạng', st.byKind.atm], ['Số mã khác nhau', st.uniqueCodes], ['Thiếu nhiệm vụ học sinh', st.missingStudentTask], ['Thiếu sản phẩm', st.missingProduct], ['Thiếu đánh giá', st.missingAssessment], ['Mã chưa có trong kho đã xác minh', st.unknownCodes.join(', ')], ...st.notes.map((n) => ['Ghi chú', n])] },
    ]), 'ke-hoach-tich-hop.xlsx');
  };

  const buttons22 = (
    <Card title="22 nút thao tác nhanh">
      <div className="flex flex-wrap gap-1.5">
        {NLS_ACTIONS.map((a) => <Button key={a.id} size="sm" className={cx(promptKey === `a:${a.id}` && 'border-primary')} onClick={() => usePrompt(`a:${a.id}`)}>{a.label}</Button>)}
        <Button size="sm" icon={<FileText size={13} />} onClick={exportWord}>Xuất Word</Button>
        <Button size="sm" icon={<Sheet size={13} />} onClick={exportExcel}>Xuất Excel</Button>
        <Button size="sm" variant="accent" onClick={() => copyAndOpen(prompt.text, 'chatgpt')}>Mở ChatGPT</Button>
        <Button size="sm" variant="accent" onClick={() => copyAndOpen(prompt.text, 'claude')}>Mở Claude</Button>
        <Button size="sm" variant="accent" onClick={() => copyAndOpen(prompt.text, 'gemini')}>Mở Gemini</Button>
      </div>
    </Card>
  );

  const renderCands = <T extends { id: string }>(title: string, list: Candidate<T>[], render: (x: T) => React.ReactNode) => (
    <div>
      <div className="mb-1 text-xs font-semibold">{title} ({list.length})</div>
      <ul className="space-y-1.5">
        {list.map((c) => (
          <li key={c.item.id} className={cx('rounded-lg border p-2 text-xs', picked.has(c.item.id) ? 'border-primary bg-primary/5' : 'border-line bg-panel2', !c.usable && 'opacity-80')}>
            <div className="flex items-start gap-2">
              <input type="checkbox" className="mt-0.5 accent-[var(--color-primary)]" checked={picked.has(c.item.id)} onChange={(e) => togglePick(c.item.id, e.target.checked)} aria-label="Chọn mục" />
              <div className="min-w-0 flex-1">
                {render(c.item)}
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge>Khớp: {c.matched.slice(0, 6).join(', ')}</Badge>
                  {c.flags.map((f) => <Badge key={f} tone={c.usable ? 'warn' : 'err'}>{f}</Badge>)}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  const integrate = (
    <>
      <Card title="Thông tin hồ sơ">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Field label="Cấp học"><Select value={i.level} onChange={(level: Level) => setIn({ level, grade: null })} options={LEVELS} /></Field>
          <Field label="Khối lớp"><Select value={i.grade ? String(i.grade) : ''} onChange={(g) => setIn({ grade: g ? Number(g) : null })} options={(i.level === 'Tiểu học' ? [1, 2, 3, 4, 5] : i.level === 'THCS' ? [6, 7, 8, 9] : [10, 11, 12]).map(String).map((g) => ({ value: g, label: `Lớp ${g}` }))} placeholder="Chọn khối" /></Field>
          <Field label="Môn học / hoạt động"><TextInput value={i.subject} onChange={(subject) => setIn({ subject })} /></Field>
          <Field label="Bộ sách"><TextInput value={i.bookSeries} onChange={(bookSeries) => setIn({ bookSeries })} /></Field>
          <Field label="Tên bài / chủ đề"><TextInput value={i.lessonName} onChange={(lessonName) => setIn({ lessonName })} /></Field>
          <Field label="Thời lượng"><TextInput value={i.duration} onChange={(duration) => setIn({ duration })} placeholder="VD: 2 tiết" /></Field>
          <Field label="Loại hồ sơ"><Select value={i.dossierType} onChange={(dossierType) => setIn({ dossierType })} options={DOSSIER_TYPES.map((d) => ({ value: d.id, label: d.title }))} /></Field>
          <Field label="Phạm vi"><Select value={i.scope} onChange={(scope: IntegrationInput['scope']) => setIn({ scope })} options={[{ value: 'lesson', label: 'Một bài' }, { value: 'multi', label: 'Nhiều bài' }, { value: 'topic', label: 'Một chủ đề' }, { value: 'semester', label: 'Một học kỳ' }, { value: 'year', label: 'Cả năm học' }]} /></Field>
        </div>
        {!ready.nls && !ready.ai && <Notice tone="warn" className="mt-3">{LEVEL_MISSING_MESSAGE}</Notice>}
      </Card>
      <Card title="Nội dung tích hợp (bật/tắt độc lập)">
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(INTEGRATION_LABEL) as IntegrationKind[]).map((k) => <Toggle key={k} checked={i.kinds[k]} disabled={i.proposeBest} onChange={(on) => setIn({ kinds: { ...i.kinds, [k]: on } })} label={INTEGRATION_LABEL[k]} />)}
          <Toggle checked={i.proposeBest} onChange={(proposeBest) => setIn({ proposeBest })} label="Đề xuất phương án phù hợp nhất (kể cả không tích hợp)" />
        </div>
      </Card>
      <Card title="Yêu cầu cần đạt và nội dung bài (hồ sơ gốc)">
        <Field label="Yêu cầu cần đạt của bài"><TextArea rows={3} value={i.requirements} onChange={(requirements) => setIn({ requirements })} /></Field>
        <Field label="Nội dung / tiến trình hoạt động (dán hồ sơ gốc)" className="mt-3">
          <TextArea rows={8} value={i.content} onChange={(content) => setIn({ content })} />
        </Field>
        <div className="mt-2">
          <FileButton size="sm" accept=".docx,.pdf,.txt" icon={<Upload size={14} />} onFiles={async (f) => {
            const ex = await extractFile(f[0], f[0].name);
            if (!ex.text.trim()) return toast('Không đọc được nội dung văn bản từ tệp.', 'warn');
            setIn({ content: ex.text });
            if (/\.docx$/i.test(f[0].name)) {
              if (w.originalFileId) await deleteFile(w.originalFileId);
              const s = await putFile(f[0], f[0].name);
              patch({ originalFileId: s.id, originalName: f[0].name, input: { ...i, content: ex.text } });
            }
            toast('Đã đọc hồ sơ gốc. Tệp gốc được giữ nguyên trên thiết bị.');
          }}>Đọc từ tệp hồ sơ</FileButton>
        </div>
      </Card>
      <Card title="Điều kiện thực tế của lớp học">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Thiết bị"><Select value={i.conditions.devices} onChange={(devices: IntegrationInput['conditions']['devices']) => setIn({ conditions: { ...i.conditions, devices } })} options={[{ value: 'perStudent', label: 'Mỗi học sinh một thiết bị' }, { value: 'shared', label: 'Dùng chung theo nhóm' }, { value: 'teacherOnly', label: 'Chỉ giáo viên có thiết bị' }, { value: 'none', label: 'Không có thiết bị số' }]} /></Field>
          <Field label="Internet"><Select value={i.conditions.internet} onChange={(internet: IntegrationInput['conditions']['internet']) => setIn({ conditions: { ...i.conditions, internet } })} options={[{ value: 'stable', label: 'Ổn định' }, { value: 'unstable', label: 'Không ổn định' }, { value: 'none', label: 'Không có' }]} /></Field>
          <Toggle checked={i.conditions.computerLab} onChange={(computerLab) => setIn({ conditions: { ...i.conditions, computerLab } })} label="Có phòng máy" />
          <Toggle checked={i.conditions.projector} onChange={(projector) => setIn({ conditions: { ...i.conditions, projector } })} label="Có máy chiếu / TV" />
          <Toggle checked={i.conditions.noPersonalAiAccounts} onChange={(noPersonalAiAccounts) => setIn({ conditions: { ...i.conditions, noPersonalAiAccounts } })} label="Học sinh không dùng tài khoản AI cá nhân" />
          <TextInput value={i.conditions.notes} onChange={(notes) => setIn({ conditions: { ...i.conditions, notes } })} placeholder="Ghi chú điều kiện khác" />
        </div>
      </Card>
      <Card title="Cách tích hợp và bảo toàn hồ sơ gốc">
        <div className="flex flex-wrap gap-2">
          {(['A', 'B'] as const).map((m) => (
            <button key={m} type="button" onClick={() => setIn({ mode: m })} className={cx('flex-1 rounded-lg border p-2 text-left text-xs', i.mode === m ? 'border-primary bg-primary/10' : 'border-line')}>
              <b>Cách {m}</b> — {m === 'A' ? 'Tích hợp trực tiếp vào hồ sơ gốc (chỉ chèn, không sửa nội dung gốc)' : 'Lập bảng tích hợp riêng, không sửa hồ sơ gốc'}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {PRESERVE_OPTIONS.map((o) => <Toggle key={o.id} checked={!!i.preserve[o.id]} onChange={(on) => setIn({ preserve: { ...i.preserve, [o.id]: on } })} label={o.label} />)}
        </div>
        <Field label="Màu nội dung bổ sung" className="mt-3"><input type="color" value={i.color} onChange={(e) => setIn({ color: e.target.value })} className="h-9 w-20 rounded border border-line bg-transparent" aria-label="Màu nội dung bổ sung" /></Field>
        {i.mode === 'A' && (
          <div className="mt-3 space-y-2 rounded-lg border border-line bg-panel2 p-3">
            <div className="text-xs font-semibold">Ghép kết quả AI vào tệp Word gốc</div>
            <p className="text-xs text-muted">{w.originalFileId ? `Tệp gốc: ${w.originalName}` : 'Tải hồ sơ gốc dạng .docx bằng nút "Đọc từ tệp hồ sơ" ở trên.'} Kết quả AI cần có các khối "### VỊ TRÍ: &lt;tên mục&gt;" (câu lệnh đã yêu cầu). Nội dung được chèn sau mục tương ứng, tô màu đã chọn; không xóa, không sửa đoạn có sẵn.</p>
            <TextArea rows={5} value={w.aiResult} onChange={(aiResult) => patch({ aiResult })} placeholder="Dán kết quả AI (Phần 3) tại đây…" aria-label="Kết quả AI cách A" />
            <Button size="sm" variant="primary" disabled={!w.originalFileId || !w.aiResult.trim()} onClick={async () => {
              const f = w.originalFileId ? await getFile(w.originalFileId) : null;
              if (!f) return toast('Không tìm thấy tệp gốc trên thiết bị.', 'err');
              const ins = parseInsertBlocks(w.aiResult);
              if (!ins.length) return toast('Không tìm thấy khối "### VỊ TRÍ:" nào trong kết quả.', 'warn');
              try {
                const r = await insertIntoDocx(await f.blob.arrayBuffer(), ins, { color: i.color.replace('#', '') });
                downloadBlob(new Blob([r.data as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `${w.originalName.replace(/\.docx$/i, '')}_tich-hop.docx`);
                toast(`Đã chèn ${r.matched.length}/${ins.length} đoạn.${r.unmatched.length ? ` Không tìm thấy vị trí: ${r.unmatched.join('; ')}` : ''}`, r.unmatched.length ? 'warn' : 'ok', 8000);
              } catch (e) { toast((e as Error).message, 'err'); }
            }}>Tạo bản Word đã tích hợp</Button>
          </div>
        )}
      </Card>
      <Card title="Kết quả lọc 10 bước (gợi ý — giáo viên chọn)" actions={<Toggle checked={w.onlyVerified} onChange={(onlyVerified) => patch({ onlyVerified })} label="Chỉ mục đã đối chiếu" />}>
        <ol className="mb-3 space-y-0.5 text-xs">
          {filter.steps.map((s) => <li key={s.label}><span className="font-medium">{s.label}:</span> <span className="text-muted">{s.detail}</span></li>)}
        </ol>
        {filter.messages.map((m) => <Notice key={m} tone="warn" className="mb-2">{m}</Notice>)}
        {!anyKind && <Notice tone="info">Hãy bật ít nhất một nội dung tích hợp.</Notice>}
        <Notice tone="info" className="mb-3">Giáo viên dùng công nghệ không đồng nghĩa học sinh đạt năng lực số; học sinh chỉ xem/nghe chưa thể hiện chỉ báo. Mỗi mục được chọn cần có nhiệm vụ, sản phẩm và cách đánh giá của học sinh.</Notice>
        <div className="space-y-3">
          {filter.nls.length > 0 && renderCands('Năng lực số', filter.nls, (x) => <><Badge tone="primary">{x.code}</Badge> <Badge>{x.tier}</Badge> <span>{x.text}</span><div className="text-muted">{x.source.docName}{x.source.page ? `, tr. ${x.source.page}` : ''}</div></>)}
          {filter.ai.length > 0 && renderCands('Giáo dục AI', filter.ai, (x) => <><Badge tone="primary">{x.code}</Badge> {x.extension && <Badge tone="warn">Mở rộng</Badge>} <span>{x.text}</span><div className="text-muted">{x.source.docName}{x.source.page ? `, tr. ${x.source.page}` : ''}</div></>)}
          {filter.atm.length > 0 && renderCands('An toàn mạng', filter.atm, (x) => <><b>{x.title}</b> — {x.content}<div className="text-muted">{x.topic} • {x.source.docName}</div></>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => patch({ picked: [...filter.nls, ...filter.ai, ...filter.atm].filter((c) => c.usable).map((c) => c.item.id) })}>Chọn tất cả mục khả thi</Button>
          <Button size="sm" onClick={() => patch({ picked: [] })}>Bỏ chọn</Button>
          <Button size="sm" icon={<Plus size={14} />} onClick={addToPlan}>Đưa mục đã chọn vào kế hoạch</Button>
          <Badge>Đã chọn: {sel.nls.length + sel.ai.length + sel.atm.length}</Badge>
        </div>
      </Card>
      {buttons22}
    </>
  );

  const reviewTab = (
    <>
      <Card title="Hồ sơ cần rà soát">
        <TextArea rows={10} value={w.dossier} onChange={(dossier) => patch({ dossier })} placeholder="Dán hồ sơ đã tích hợp (kế hoạch bài dạy, kế hoạch giáo dục…)…" aria-label="Hồ sơ cần rà soát" />
        <div className="mt-2 flex flex-wrap gap-2">
          <FileButton size="sm" accept=".docx,.pdf,.txt" icon={<Upload size={14} />} onFiles={async (f) => { const ex = await extractFile(f[0], f[0].name); patch({ dossier: ex.text }); }}>Đọc từ tệp</FileButton>
          <Button size="sm" variant="primary" icon={<ClipboardCheck size={14} />} onClick={() => { if (!w.dossier.trim()) return toast('Chưa có hồ sơ.', 'warn'); setReview(reviewIntegration(w.dossier, kb, { level: i.level, grade: i.grade })); }}>Rà soát cục bộ</Button>
          <Button size="sm" onClick={() => usePrompt('review')}>Câu lệnh "Rà soát với vai trò chuyên viên Sở GDĐT"</Button>
        </div>
        <p className="mt-2 text-xs text-muted">Rà soát cục bộ dùng cấp học/khối lớp ở thẻ "Tích hợp" ({i.level}{i.grade ? `, lớp ${i.grade}` : ', chưa chọn khối'}) và kho tri thức đã xác minh.</p>
      </Card>
      {review && (
        <Card title={`Kết quả rà soát: ${review.totalCodes} mã (${review.uniqueCodes} mã khác nhau)`}>
          {review.general.map((g) => <Notice key={g} tone="warn" className="mb-2">{g}</Notice>)}
          <div className="mb-2 flex flex-wrap gap-1.5">{REVIEW_CLASSES.map((c) => <Badge key={c} tone={c === 'Phù hợp' ? 'ok' : review.byClass[c] ? 'warn' : 'neutral'}>{c}: {review.byClass[c] ?? 0}</Badge>)}</div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-xs">
              <thead className="text-left text-muted"><tr className="border-b border-line"><th className="py-1.5 pr-2">Dòng</th><th className="pr-2">Mã</th><th className="pr-2">Ngữ cảnh</th><th className="pr-2">Phân loại</th><th>Ghi chú / căn cứ</th></tr></thead>
              <tbody>
                {review.rows.map((r, k) => (
                  <tr key={k} className="border-b border-line/60 align-top">
                    <td className="py-1.5 pr-2">{r.line}</td>
                    <td className="pr-2"><Badge tone="primary">{r.code}</Badge> <span className="text-muted">{r.system}</span></td>
                    <td className="pr-2">{r.context}</td>
                    <td className="pr-2">{r.classes.map((c) => <div key={c}><Badge tone={c === 'Phù hợp' ? 'ok' : 'warn'}>{c}</Badge></div>)}</td>
                    <td>{r.notes.join(' ')}{r.kbText && <div className="mt-1 text-muted">Kho: {r.kbText}</div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );

  const st = planStats(w.plan, kb);
  const planTab = (
    <>
      <Card title={`Kế hoạch tích hợp – Dạng 1 (${w.plan.length} dòng, 13 cột)`} actions={<div className="flex gap-1.5"><Button size="sm" icon={<Download size={13} />} onClick={exportWord}>Word</Button><Button size="sm" icon={<Download size={13} />} onClick={exportExcel}>Excel</Button></div>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1600px] text-xs">
            <thead className="text-left text-muted"><tr className="border-b border-line">{PLAN_COLUMNS.map((c) => <th key={c} className="py-1.5 pr-1.5 font-medium">{c}</th>)}<th /></tr></thead>
            <tbody>
              {w.plan.map((r, k) => {
                const pr = (x: Partial<PlanRow>) => patch({ plan: w.plan.map((y) => (y.id === r.id ? { ...y, ...x } : y)) });
                const cell = (key: keyof PlanRow, wide = false) => <td className="pr-1.5 align-top"><textarea className={cx('input min-h-14 text-xs', wide ? 'w-56' : 'w-32')} value={String(r[key])} onChange={(e) => pr({ [key]: e.target.value })} aria-label={String(key)} /></td>;
                return (
                  <tr key={r.id} className="border-b border-line/60">
                    <td className="pr-1.5 align-top">{k + 1}</td>
                    {cell('lesson')}{cell('period')}{cell('activity', true)}
                    <td className="pr-1.5 align-top"><Select value={r.kind} onChange={(kind: IntegrationKind) => pr({ kind })} options={(Object.keys(INTEGRATION_LABEL) as IntegrationKind[]).map((x) => ({ value: x, label: INTEGRATION_LABEL[x] }))} /></td>
                    {cell('code')}{cell('requirement', true)}{cell('studentTask', true)}{cell('product')}{cell('assessment')}{cell('equipment')}
                    <td className="pr-1.5 align-top"><Select value={r.degree} onChange={(degree) => pr({ degree })} options={DEGREES} /></td>
                    {cell('source')}
                    <td className="align-top"><IconButton label="Xóa dòng" onClick={async () => { if (await confirmDialog('Xóa dòng này?', { danger: true, confirmLabel: 'Xóa' })) patch({ plan: w.plan.filter((y) => y.id !== r.id) }); }}><Trash2 size={13} /></IconButton></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" icon={<Plus size={14} />} onClick={() => patch({ plan: [...w.plan, createPlanRow({ lesson: i.lessonName })] })}>Thêm dòng</Button>
          <FileButton size="sm" accept=".csv,.txt" icon={<Upload size={14} />} onFiles={async (f) => {
            const rows = parseCsv((await f[0].text()).replace(/^\ufeff/, '')).slice(1).filter((r) => r.some((c) => c && c.trim()));
            const kindOf = (s: string): IntegrationKind => (/ai|trí tuệ/i.test(s) ? 'ai' : /an toàn|atm/i.test(s) ? 'atm' : 'nls');
            const off = rows[0] && /^\d+$/.test(String(rows[0][0] ?? '').trim()) ? 1 : 0;
            const added = rows.map((c) => createPlanRow({ lesson: c[off] ?? '', period: c[off + 1] ?? '', activity: c[off + 2] ?? '', kind: kindOf(c[off + 3] ?? ''), code: c[off + 4] ?? '', requirement: c[off + 5] ?? '', studentTask: c[off + 6] ?? '', product: c[off + 7] ?? '', assessment: c[off + 8] ?? '', equipment: c[off + 9] ?? '', degree: c[off + 10] || 'Tích hợp bộ phận', source: c[off + 11] ?? '' }));
            patch({ plan: [...w.plan, ...added] });
            toast(`Đã nhập ${added.length} dòng. Mã chưa có trong kho đã xác minh sẽ được cảnh báo bên dưới.`);
          }}>Nhập CSV (từ AI)</FileButton>
          {w.plan.length > 0 && <Button size="sm" variant="danger" onClick={async () => { if (await confirmDialog('Xóa toàn bộ kế hoạch?', { danger: true, confirmLabel: 'Xóa' })) patch({ plan: [] }); }}>Xóa tất cả</Button>}
        </div>
      </Card>
      <Card title="Thống kê (Dạng 5)">
        <div className="grid gap-2 text-xs sm:grid-cols-3">
          <div>Tổng hoạt động: <b>{st.total}</b></div><div>NLS / AI / ATM: <b>{st.byKind.nls} / {st.byKind.ai} / {st.byKind.atm}</b></div><div>Số mã khác nhau: <b>{st.uniqueCodes}</b></div>
          <div>Thiếu nhiệm vụ HS: <b>{st.missingStudentTask}</b></div><div>Thiếu sản phẩm: <b>{st.missingProduct}</b></div><div>Thiếu đánh giá: <b>{st.missingAssessment}</b></div>
        </div>
        {st.unknownCodes.length > 0 && <Notice tone="err" className="mt-2" title="Mã chưa có trong kho đã xác minh">{st.unknownCodes.join(', ')}</Notice>}
        {st.notes.map((n) => <Notice key={n} tone="info" className="mt-2">{n}</Notice>)}
      </Card>
    </>
  );

  return (
    <>
      <PageHeader icon={<ShieldCheck size={20} />} title="Tích hợp Năng lực số – Giáo dục AI – An toàn mạng" description="Mọi mã chỉ lấy từ tài liệu chính thức bạn tải lên và tự xác nhận. Ứng dụng không tạo mã, không tạo dữ liệu giả; thiếu căn cứ thì ghi rõ [CHƯA ĐỦ CĂN CỨ ĐỂ TÍCH HỢP]." />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[
        { id: 'kb', label: <span className="inline-flex items-center gap-1.5"><Database size={13} /> Kho tri thức ({kb.docs.length})</span> },
        { id: 'integrate', label: <span className="inline-flex items-center gap-1.5"><Wand2 size={13} /> Tích hợp</span> },
        { id: 'review', label: <span className="inline-flex items-center gap-1.5"><ClipboardCheck size={13} /> Rà soát</span> },
        { id: 'plan', label: <span className="inline-flex items-center gap-1.5"><ListChecks size={13} /> Kế hoạch ({w.plan.length})</span> },
      ]} />
      <Workspace
        sideLabel="Câu lệnh"
        main={tab === 'kb' ? <KbTab kb={kb} up={upKb} onPrompt={(label, text) => { setCustom({ label, text }); usePrompt('custom'); }} /> : tab === 'integrate' ? integrate : tab === 'review' ? reviewTab : planTab}
        side={
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">{prompt.label}</Badge>
              {promptKey !== 'main' && <Button size="sm" variant="ghost" onClick={() => setPromptKey('main')}>Về câu lệnh tích hợp</Button>}
            </div>
            <PromptPanel title={`${i.lessonName || 'Tích hợp'} – ${prompt.label}`} source="nls" ready={prompt.text} hideMeta score={false} readyLabel="Tạo cục bộ • bạn tự gửi sang nền tảng AI bên ngoài" />
            <Card title="Trạng thái kho cho cấp học đang chọn">
              <div className="flex flex-wrap gap-1.5 text-xs">
                <Badge tone={ready.nls ? 'ok' : 'warn'}>NLS: {ready.nls ? 'có mục đã xác minh' : 'chưa có'}</Badge>
                <Badge tone={ready.ai ? 'ok' : 'warn'}>AI: {ready.ai ? 'có mục đã xác minh' : 'chưa có'}</Badge>
                <Badge tone={ready.atm ? 'ok' : 'warn'}>ATM: {ready.atm ? 'có mục đã xác minh' : 'chưa có'}</Badge>
              </div>
              {!ready.nls && !ready.ai && <p className="mt-2 text-xs text-muted">{LEVEL_MISSING_MESSAGE}</p>}
            </Card>
          </div>
        }
      />
    </>
  );
}

