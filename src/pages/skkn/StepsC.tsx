import { useMemo, useState } from 'react';
import { ClipboardPaste, Copy, Download, FileArchive, FileText, GitCompare, RotateCcw, ScanSearch, Trash2 } from 'lucide-react';
import { compareDocuments, type SimilarityReport } from '../../analysis/similarity';
import { downloadBlob, exportText, exportJson, buildDocx } from '../../lib/exporters';
import { formatDate, slugify, uid } from '../../lib/text';
import { buildXlsx } from '../../lib/xlsx';
import { checkAiResult } from '../../skkn/checks';
import { buildDossierZip, dataSheets, draftToInserts, evidenceSheet, evidenceText, fillOriginalTemplate, similaritySheet, similarityText } from '../../skkn/export';
import { OUTPUT_PARTS, PERSONS, ROUNDS, STYLE_TOGGLES, type SkknProject } from '../../skkn/model';
import { QUICK_ACTIONS, redactPersonal, roundPrompt, splitStages } from '../../skkn/prompts';
import { barChartSvg, calcTable } from '../../analysis/stats';
import { confirmDialog } from '../../ui/confirm';
import { copyOnly } from '../../ui/share';
import { Badge, Button, Card, Check, cx, Field, IconButton, Modal, Notice, Select, TextArea, Toggle } from '../../ui/kit';
import { toast } from '../../ui/toast';
import { IssueList, lineDiff, type StepProps } from './common';

/* ============ Bước 7: Tạo câu lệnh + 5 vòng ============ */
export function PromptStep({ p, up, usePrompt }: StepProps) {
  const stages = useMemo(() => splitStages(p), [p]);
  const [round, setRound] = useState(1);
  const [result, setResult] = useState('');
  const [compare, setCompare] = useState<{ a: string; b: string } | null>(null);
  const check = useMemo(() => (p.draft.trim() ? checkAiResult(p.draft, p) : null), [p]);
  const pasteCheck = useMemo(() => (result.trim() ? checkAiResult(result, p) : null), [result, p]);

  const saveRound = (asDraft: boolean) => {
    if (!result.trim()) return toast('Hãy dán kết quả AI trả về.', 'warn');
    up((o) => ({
      ...o,
      rounds: [
        ...o.rounds,
        ...(asDraft && o.draft.trim() && !o.rounds.some((x) => x.result === o.draft) ? [{ id: uid('rd_'), round: 0, label: 'Bản thảo trước khi thay', prompt: '', result: o.draft, createdAt: Date.now() - 1 }] : []),
        { id: uid('rd_'), round, label: ROUNDS[round - 1].label, prompt: roundPrompt(o, round), result, createdAt: Date.now() },
      ],
      draft: asDraft ? result : o.draft,
    }));
    setResult('');
    toast(asDraft ? 'Đã lưu kết quả vòng và cập nhật bản thảo. Bản trước vẫn còn trong lịch sử phiên bản.' : 'Đã lưu kết quả vòng.');
  };
  const restore = async (text: string) => {
    if (await confirmDialog('Thay bản thảo hiện tại bằng phiên bản này? Bản thảo hiện tại sẽ được lưu thành một phiên bản trong lịch sử trước khi thay.', { confirmLabel: 'Khôi phục' })) {
      up((o) => ({ ...o, rounds: o.draft.trim() ? [...o.rounds, { id: uid('rd_'), round: 0, label: 'Bản thảo trước khi khôi phục', prompt: '', result: o.draft, createdAt: Date.now() }] : o.rounds, draft: text }));
    }
  };
  const diff = useMemo(() => (compare ? lineDiff(compare.a, compare.b) : []), [compare]);

  return (
    <>
      <Card title="Thiết lập viết" collapsible>
        <div className="space-y-3">
          <Field label="Ngôi kể"><Select value={p.person} onChange={(person) => up((o) => ({ ...o, person }))} options={PERSONS} /></Field>
          <div>
            <div className="mb-1.5 text-xs font-medium">20 yêu cầu văn phong (mặc định bật)</div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {STYLE_TOGGLES.map((s) => <Toggle key={s.id} checked={!!p.styles[s.id]} onChange={(on) => up((o) => ({ ...o, styles: { ...o.styles, [s.id]: on } }))} label={s.label} />)}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-xs font-medium">Kết quả AI cần trả về</div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {OUTPUT_PARTS.map((s) => <Check key={s.id} checked={!!p.outputParts[s.id]} onChange={(on) => up((o) => ({ ...o, outputParts: { ...o.outputParts, [s.id]: on } }))} label={s.label} />)}
            </div>
          </div>
          <Toggle checked={p.originality} onChange={(originality) => up((o) => ({ ...o, originality }))} label="Yêu cầu bảo đảm tính nguyên bản (viết bằng ngôn ngữ của tác giả, không sao chép)" />
        </div>
      </Card>

      <Card title="Câu lệnh tổng hợp">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => usePrompt('core')}>Câu lệnh tổng hợp (một lần)</Button>
          {stages.length > 1 && stages.map((_, k) => <Button key={k} size="sm" onClick={() => usePrompt(`s:${k}`)}>Giai đoạn {k + 1}/{stages.length}</Button>)}
        </div>
        {stages.length > 1 && <p className="mt-2 text-xs text-muted">Câu lệnh quá dài cho một lần gửi nên đã được chia thành {stages.length} giai đoạn. Gửi lần lượt trong CÙNG một cuộc trò chuyện.</p>}
      </Card>

      <Card title="25 nút thao tác nhanh" subtitle="Mỗi nút tạo một câu lệnh chuyên biệt từ dữ liệu hiện có; hiển thị ở khung bên phải.">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_ACTIONS.map((a) => <Button key={a.id} size="sm" onClick={() => usePrompt(`q:${a.id}`)}>{a.label}</Button>)}
        </div>
      </Card>

      <Card title="Quy trình 5 vòng">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {ROUNDS.map((r) => (
            <button key={r.round} type="button" onClick={() => setRound(r.round)} className={cx('rounded-lg border px-3 py-1.5 text-xs', round === r.round ? 'border-primary bg-primary/10 font-semibold' : 'border-line')}>
              {r.label} <span className="text-muted">({p.rounds.filter((x) => x.round === r.round).length})</span>
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <Button size="sm" variant="primary" onClick={() => usePrompt(`r:${round}`)}>Tạo câu lệnh {ROUNDS[round - 1].label}</Button>
          <Field label="Dán kết quả AI trả về cho vòng này">
            <TextArea rows={6} value={result} onChange={setResult} placeholder="Ctrl + V kết quả từ nền tảng AI…" aria-label="Kết quả AI" />
          </Field>
          {pasteCheck && <IssueList issues={[...pasteCheck.issues, ...pasteCheck.structure.map((s, k) => ({ code: `st${k}`, severity: 'warning' as const, message: s.message }))]} empty="Không phát hiện vấn đề trong kết quả dán về." />}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" icon={<ClipboardPaste size={14} />} onClick={() => saveRound(false)}>Lưu kết quả vòng</Button>
            <Button size="sm" variant="primary" onClick={() => saveRound(true)}>Lưu & dùng làm bản thảo</Button>
          </div>
        </div>
      </Card>

      <Card title="Bản thảo SKKN hiện tại" subtitle="Dán từ AI hoặc tự soạn. Ứng dụng kiểm tra: đổi tên, sai cấu trúc, số liệu lạ, minh chứng không có, khẳng định tuyệt đối.">
        <TextArea rows={14} value={p.draft} onChange={(draft) => up((o) => ({ ...o, draft }))} aria-label="Bản thảo SKKN" />
        {check && (
          <div className="mt-3 space-y-2">
            <IssueList issues={check.issues} empty="Không phát hiện vấn đề." />
            {check.structure.length > 0 && (
              <Notice tone="warn" title="Lệch so với biểu mẫu đã khóa">
                <ul className="list-disc pl-4">{check.structure.map((s) => <li key={s.message}>{s.message}</li>)}</ul>
              </Notice>
            )}
          </div>
        )}
      </Card>

      <Card title={`Lịch sử phiên bản (${p.rounds.length})`} collapsible>
        {p.rounds.length === 0 && <p className="text-xs text-muted">Chưa có phiên bản nào.</p>}
        <ul className="space-y-1.5">
          {[...p.rounds].reverse().map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-panel2 px-2 py-1.5 text-xs">
              <Badge tone="primary">{r.label}</Badge>
              <span className="text-muted">{formatDate(r.createdAt)} • {r.result.length.toLocaleString('vi-VN')} ký tự</span>
              <span className="ml-auto flex">
                <IconButton label="So sánh với bản thảo hiện tại" onClick={() => setCompare({ a: r.result, b: p.draft })}><GitCompare size={14} /></IconButton>
                <IconButton label="Khôi phục làm bản thảo" onClick={() => restore(r.result)}><RotateCcw size={14} /></IconButton>
                <IconButton label="Sao chép" onClick={() => copyOnly(r.result)}><Copy size={14} /></IconButton>
                <IconButton label="Xóa phiên bản" onClick={async () => { if (await confirmDialog('Xóa phiên bản này?', { danger: true, confirmLabel: 'Xóa' })) up((o) => ({ ...o, rounds: o.rounds.filter((x) => x.id !== r.id) })); }}><Trash2 size={14} /></IconButton>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Modal open={!!compare} onClose={() => setCompare(null)} title="So sánh: phiên bản (trước) → bản thảo hiện tại (sau)" wide>
        <div className="max-h-[65vh] overflow-auto rounded-lg bg-panel2 p-2 font-mono text-xs">
          {diff.map((d, i) => (
            <div key={i} className={cx('whitespace-pre-wrap px-1', d.type === 'add' && 'bg-ok/15 text-ok', d.type === 'del' && 'bg-err/10 text-err line-through')}>
              {d.type === 'add' ? '+ ' : d.type === 'del' ? '− ' : '  '}{d.text || ' '}
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}

/* ============ Bước 8: Phản biện, chấm, rà soát trùng lặp ============ */
export function ReviewStep({ p, up, usePrompt, report, setReport, webExcerpt, setWebExcerpt }: StepProps & { report: SimilarityReport | null; setReport: (r: SimilarityReport | null) => void; webExcerpt: string; setWebExcerpt: (s: string) => void }) {
  const [subject, setSubject] = useState<string>('draft');
  const sources = p.docs.filter((d) => (d.group === 'C' || d.group === 'D') && d.text.trim());
  const subjectText = subject === 'draft' ? p.draft : p.docs.find((d) => d.id === subject)?.text ?? '';

  const run = () => {
    if (!subjectText.trim()) return toast('Chưa có nội dung để rà soát (bản thảo trống).', 'warn');
    const opts = {
      exclusions: [p.title, ...p.exclusions.split('\n')].filter((x) => x.trim()),
      formHeadings: p.formSections.map((s) => s.title),
    };
    const matches = [];
    let checked = 0;
    let coverage = 0;
    for (const d of sources.filter((x) => x.id !== subject)) {
      const r = compareDocuments(subjectText, d.text, opts);
      checked = Math.max(checked, r.checkedSentences);
      coverage = Math.max(coverage, r.coverage);
      matches.push(...r.matches.map((m) => ({ ...m, sourceName: d.name })));
    }
    const self = compareDocuments(subjectText, null, opts);
    checked = Math.max(checked, self.checkedSentences);
    matches.push(...self.matches);
    setReport({
      matches,
      checkedSentences: checked,
      coverage,
      scopeNote: `Phạm vi: chỉ so sánh với ${sources.filter((x) => x.id !== subject).length} tài liệu nhóm C/D bạn tải lên và lặp ý trong cùng tài liệu. Không kiểm tra Internet, không phải kết quả của phần mềm kiểm tra đạo văn. Tương đồng KHÔNG đồng nghĩa với đạo văn.`,
    });
  };
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const m of report?.matches ?? []) c.set(m.type, (c.get(m.type) ?? 0) + 1);
    return [...c];
  }, [report]);

  return (
    <>
      <Card title="Phản biện và chấm điểm">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => usePrompt('council')}>Phản biện như hội đồng (8 vai trò)</Button>
          <Button onClick={() => usePrompt('rubric')}>Chấm điểm theo phiếu chấm</Button>
          <Button onClick={() => usePrompt('refs')}>Kiểm tra tài liệu tham khảo</Button>
          <Button onClick={() => usePrompt('q:novelty')}>Phân tích tính mới</Button>
        </div>
        {!p.rubric.length && <p className="mt-2 text-xs text-warn">Chưa có phiếu chấm: câu lệnh chấm điểm chỉ dùng tiêu chí tham khảo và ghi rõ là tham khảo.</p>}
        <p className="mt-2 text-xs text-muted">Kết quả phản biện chia 4 nhóm: Đạt / Cần chỉnh sửa / Cần bổ sung minh chứng / Rủi ro cao. Dán kết quả về ở bước "Tạo câu lệnh" (Vòng 4).</p>
      </Card>

      <Card title="Rà soát tương đồng cục bộ (n-gram + TF-IDF)">
        <div className="space-y-2">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Nội dung cần rà soát" className="min-w-60 flex-1">
              <Select value={subject} onChange={setSubject} options={[{ value: 'draft', label: 'Bản thảo hiện tại' }, ...p.docs.filter((d) => d.text.trim()).map((d) => ({ value: d.id, label: `${d.group} • ${d.name}` }))]} />
            </Field>
            <Button variant="primary" icon={<ScanSearch size={15} />} onClick={run}>Rà soát</Button>
          </div>
          <Field label="Cụm từ loại trừ (mỗi dòng một cụm: tên biểu mẫu, cơ quan, văn bản pháp luật, thuật ngữ)">
            <TextArea rows={2} value={p.exclusions} onChange={(exclusions) => up((o) => ({ ...o, exclusions }))} />
          </Field>
          <p className="text-xs text-muted">So sánh với {sources.length} tài liệu nhóm C/D. Đề mục biểu mẫu và tên sáng kiến được loại trừ tự động.</p>
        </div>
      </Card>
      {report && (
        <Card title={`Kết quả: ${report.matches.length} đoạn tương đồng`} actions={<Button size="sm" icon={<Download size={14} />} onClick={async () => downloadBlob(await buildXlsx([similaritySheet(report)]), 'ra-soat-tuong-dong.xlsx')}>Excel</Button>}>
          <Notice tone="info">{report.scopeNote}</Notice>
          <div className="my-2 flex flex-wrap gap-1.5">{counts.map(([t, n]) => <Badge key={t}>{t}: {n}</Badge>)}</div>
          {report.matches.length === 0 ? <p className="text-xs text-muted">Không phát hiện đoạn tương đồng trong phạm vi đối chiếu. Điều này KHÔNG có nghĩa là nội dung chắc chắn nguyên bản.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-xs">
                <thead className="text-left text-muted"><tr className="border-b border-line"><th className="py-1.5 pr-2">Vị trí</th><th className="pr-2">Đoạn</th><th className="pr-2">Nguồn</th><th className="pr-2">Mức</th><th className="pr-2">Loại</th><th>Đề xuất</th></tr></thead>
                <tbody>
                  {report.matches.map((m, i) => (
                    <tr key={i} className="border-b border-line/60 align-top">
                      <td className="py-1.5 pr-2">Dòng {m.a.line}</td>
                      <td className="pr-2">{m.a.text}{m.b && <div className="mt-1 text-muted">↔ {m.b.text}</div>}</td>
                      <td className="pr-2">{m.sourceName ?? 'Cùng tài liệu'}</td>
                      <td className="pr-2 tabular-nums">{Math.round(m.score * 100)}%</td>
                      <td className="pr-2"><Badge tone={m.type === 'Nội dung có nguy cơ sao chép' ? 'err' : m.type.startsWith('Tương đồng do') || m.type === 'Trích dẫn đã ghi nguồn' ? 'ok' : 'warn'}>{m.type}</Badge></td>
                      <td>{m.suggestion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
      <Card title="Rà soát trên Internet (qua nền tảng AI bạn chọn)">
        <p className="mb-2 text-xs text-muted">Ứng dụng không truy cập Internet để kiểm tra. Bạn có thể dán các đoạn cần rà soát; câu lệnh tự ẩn họ tên, đơn vị, số điện thoại, email trước khi bạn sao chép.</p>
        <TextArea rows={4} value={webExcerpt} onChange={setWebExcerpt} placeholder="Dán các đoạn cần rà soát (để trống = dùng bản thảo)…" aria-label="Đoạn cần rà soát" />
        {webExcerpt.trim() && redactPersonal(webExcerpt, p) !== webExcerpt && <p className="mt-1 text-xs text-ok">Đã ẩn thông tin cá nhân trong câu lệnh.</p>}
        <Button size="sm" className="mt-2" onClick={() => usePrompt('web')}>Tạo câu lệnh rà soát web</Button>
      </Card>
    </>
  );
}

/* ============ Bước 9: Xuất hồ sơ ============ */
export function ExportStep({ p, report }: { p: SkknProject; report: SimilarityReport | null }) {
  const templates = p.docs.filter((d) => d.group === 'A' && /\.docx$/i.test(d.name));
  const [tpl, setTpl] = useState(p.formSourceDocId && templates.some((t) => t.id === p.formSourceDocId) ? p.formSourceDocId : templates[0]?.id ?? '');
  const [color, setColor] = useState(true);
  const [originals, setOriginals] = useState(true);
  const [fill, setFill] = useState<{ matched: string[]; unmatched: string[]; inserts: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const title = p.title || p.name;
  const name = slugify(title).slice(0, 60) || 'skkn';
  const draft = p.draft.trim();
  const inserts = useMemo(() => (draft ? draftToInserts(p) : []), [p, draft]);

  const wrap = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e) { toast((e as Error).message, 'err', 7000); } finally { setBusy(false); }
  };
  const doFill = () => wrap(async () => {
    const r = await fillOriginalTemplate(p, templates.find((t) => t.id === tpl)!.fileId, color ? '1F4FD8' : undefined);
    setFill({ matched: r.result.matched, unmatched: r.result.unmatched, inserts: r.inserts });
    downloadBlob(r.blob, `${name}_dien-mau-goc.docx`);
    toast('Đã tạo bản Word điền vào mẫu gốc (tệp gốc không bị thay đổi).');
  });

  return (
    <>
      {!draft && <Notice tone="warn" title="Chưa có bản thảo">Dán kết quả AI ở bước "Tạo câu lệnh" trước khi xuất bản SKKN. Các mục khác (minh chứng, số liệu, câu lệnh) vẫn xuất được.</Notice>}
      <Card title="Bản SKKN">
        <div className="flex flex-wrap gap-2">
          {(['docx', 'pdf', 'txt', 'md'] as const).map((f) => <Button key={f} size="sm" icon={<FileText size={14} />} disabled={!draft || busy} onClick={() => wrap(() => exportText(f, draft, title))}>{f.toUpperCase()}</Button>)}
        </div>
      </Card>
      <Card title="Điền vào mẫu Word gốc">
        {templates.length === 0 ? <p className="text-xs text-muted">Cần tải biểu mẫu Word (.docx) vào nhóm A.</p> : (
          <div className="space-y-2">
            <Field label="Mẫu gốc"><Select value={tpl} onChange={setTpl} options={templates.map((t) => ({ value: t.id, label: t.name }))} /></Field>
            <Toggle checked={color} onChange={setColor} label="Tô màu xanh nội dung được thêm (để dễ kiểm tra; có thể đổi về màu đen trong Word)" />
            <p className="text-xs text-muted">Nhận diện được {inserts.length} đoạn nội dung khớp với đề mục. Để chính xác nhất, bản thảo nên giữ đúng tên đề mục như biểu mẫu hoặc dùng khối "### VỊ TRÍ: &lt;tên mục&gt;".</p>
            <Button variant="primary" disabled={!draft || !tpl || busy} onClick={doFill}>Tạo Word theo mẫu gốc</Button>
            <Notice tone="warn" title="Giới hạn cần biết">
              Nội dung được chèn NGAY SAU từng đề mục; không xóa, không sửa đoạn có sẵn nên giữ nguyên lề, khổ giấy, header/footer, khối chữ ký. Ứng dụng KHÔNG tự điền vào ô bảng, hộp văn bản, trường biểu mẫu (content control); bảng/biểu đồ trong bản thảo được chèn dưới dạng văn bản. Phần hướng dẫn trong mẫu vẫn còn — hãy tự xóa nếu đơn vị yêu cầu. Luôn mở tệp trong Word để kiểm tra trước khi nộp.
            </Notice>
            {fill && (
              <div className="text-xs">
                <p className="text-ok">Đã chèn {fill.matched.length}/{fill.inserts} đoạn.</p>
                {fill.unmatched.length > 0 && <Notice tone="err" title="Không tìm thấy đề mục tương ứng trong mẫu (chưa chèn)"><ul className="list-disc pl-4">{fill.unmatched.map((u) => <li key={u}>{u}</li>)}</ul></Notice>}
              </div>
            )}
          </div>
        )}
      </Card>
      <Card title="Hồ sơ đi kèm">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={busy} onClick={() => wrap(async () => downloadBlob(await buildDocx(evidenceText(p), 'Danh mục minh chứng'), `${name}_minh-chung.docx`))}>Minh chứng (Word)</Button>
          <Button size="sm" disabled={busy} onClick={() => wrap(async () => downloadBlob(await buildXlsx([evidenceSheet(p)]), `${name}_minh-chung.xlsx`))}>Minh chứng (Excel)</Button>
          <Button size="sm" disabled={busy || !p.tables.length} onClick={() => wrap(async () => downloadBlob(await buildXlsx(dataSheets(p)), `${name}_so-lieu.xlsx`))}>Số liệu (Excel)</Button>
          {p.tables.map((t) => <Button key={t.id} size="sm" onClick={() => downloadBlob(new Blob([barChartSvg(t, calcTable(t))], { type: 'image/svg+xml' }), `${slugify(t.name) || 'bieu-do'}.svg`)}>Biểu đồ: {t.name}</Button>)}
          <Button size="sm" disabled={!report} onClick={() => report && exportText('txt', similarityText(report), 'Bao cao ra soat tuong dong')}>Báo cáo rà soát (TXT)</Button>
          <Button size="sm" onClick={() => exportJson({ app: 'prompt-master-ai', kind: 'skkn', project: p }, `${name}_du-an`)}>Dữ liệu dự án (JSON)</Button>
        </div>
        {!report && <p className="mt-2 text-xs text-muted">Báo cáo rà soát cần chạy "Rà soát" ở bước Phản biện & chấm.</p>}
      </Card>
      <Card title="Trọn bộ hồ sơ (ZIP)">
        <Toggle checked={originals} onChange={setOriginals} label="Kèm tài liệu gốc đã tải lên (giữ nguyên, không chỉnh sửa)" />
        <Button className="mt-2" variant="primary" icon={<FileArchive size={15} />} disabled={busy} onClick={() => wrap(async () => downloadBlob(await buildDossierZip(p, { similarity: report, includeOriginals: originals }), `${name}_ho-so.zip`))}>Tải hồ sơ ZIP</Button>
      </Card>
    </>
  );
}

