import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Loader2, Lock, Send, Upload, X } from 'lucide-react';
import { detectKind, extractFile } from '../../docs/extract';
import { confirmDialog } from '../../ui/confirm';
import { FileButton } from '../../ui/FileButton';
import { toast } from '../../ui/toast';
import type { SkknProject } from '../../skkn/model';
import {
  applySimpleSolutions, setSimpleTask, SIMPLE_LEVELS, SIMPLE_STATUS, SIMPLE_TASKS, simplePrompt, simpleStatus, simpleSuggestions,
  simpleTaskOf, simpleTodo, solutionsRaw,
} from '../../skkn/simple';
import { Button, Card, cx, Field, Notice, Select, TextArea, TextInput } from '../../ui/kit';
import { PromptPanel } from '../../ui/PromptPanel';
import { Workspace } from '../../ui/Workspace';
import type { Up } from './common';

const Num = ({ n }: { n: number }) => <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">{n}</span>;

export function SimpleMode({ p, up, onFull }: { p: SkknProject; up: Up; onFull: () => void }) {
  const task = simpleTaskOf(p);
  const prompt = useMemo(() => simplePrompt(p), [p]);
  const todo = useMemo(() => simpleTodo(p), [p]);
  const sug = useMemo(() => simpleSuggestions(p), [p]);
  const blocked = todo.some((t) => t.required);
  const setInfo = (k: string, val: string) => up((o) => ({ ...o, info: { ...o.info, [k]: val } }));
  const status = simpleStatus(p);
  const auto = (v: string | undefined) => (v ? `Tự động: ${v}` : undefined);
  const [reading, setReading] = useState(false);
  const [drag, setDrag] = useState(false);

  /** Đọc tệp Word / PDF ngay trên máy, đưa chữ vào ô "Dán bài". Không tải lên đâu cả. */
  const readDraft = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const kind = detectKind(file.name, file.type);
    if (!['docx', 'pdf', 'txt', 'doc'].includes(kind)) { toast(`Chỉ nhận tệp Word (.docx) hoặc PDF. "${file.name}" không đọc được.`, 'warn', 5000); return; }
    if (p.draft.trim() && !(await confirmDialog(`Ô bài viết đang có nội dung. Thay bằng nội dung của tệp "${file.name}"?`, { confirmLabel: 'Thay bằng tệp mới' }))) return;
    setReading(true);
    try {
      const ex = await extractFile(file, file.name);
      const text = ex.text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      if (!text) { toast(ex.warnings[0] ?? `Không đọc được chữ trong tệp "${file.name}".`, 'warn', 8000); return; }
      up((o) => ({ ...o, draft: text, info: { ...o.info, draftFile: file.name } }));
      toast(`Đã đọc "${file.name}" (${text.length.toLocaleString('vi-VN')} ký tự). Tệp chỉ được đọc trên máy bạn.`, 'ok', 5000);
      for (const w of ex.warnings) toast(w, 'warn', 7000);
    } catch (e) {
      toast(`Không đọc được tệp: ${(e as Error).message}`, 'err', 6000);
    } finally {
      setReading(false);
    }
  };

  return (
    <Workspace
      sideLabel="Câu lệnh"
      main={
        <>
          <Card title={<span className="flex items-center"><Num n={1} />Bạn cần làm gì?</span>}>
            <div className="grid gap-2 sm:grid-cols-2">
              {SIMPLE_TASKS.map((t) => (
                <button key={t.id} type="button" aria-pressed={task === t.id} onClick={() => up((o) => setSimpleTask(o, t.id))}
                  className={cx('rounded-xl border p-3 text-left transition', task === t.id ? 'border-primary bg-primary/10' : 'border-line bg-panel2 hover:border-primary/50')}>
                  <div className="text-sm font-semibold">{t.title}</div>
                  <p className="mt-0.5 text-xs text-muted">{t.desc}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card title={<span className="flex items-center"><Num n={2} />Điền vài thông tin chính</span>} subtitle="Chỉ ô có dấu * là bắt buộc. Ô trống thì AI để chỗ [CẦN BỔ SUNG], không tự bịa.">
            <div className="space-y-3">
              {task !== 'ideate' && (
                <Field label="Tên sáng kiến" required hint={<span className="inline-flex items-center gap-1"><Lock size={11} /> Ghi đúng tên đã chốt. Ứng dụng và câu lệnh luôn giữ nguyên tên này.</span>}>
                  <TextArea rows={2} value={p.title} onChange={(title) => up((o) => ({ ...o, title, hasTitle: true }))} placeholder="Ví dụ: Một số biện pháp giúp học sinh lớp 4 học tốt phân số" />
                </Field>
              )}
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Cấp học">
                  <Select value={p.info.level ?? ''} onChange={(v) => setInfo('level', v)} options={SIMPLE_LEVELS} placeholder={sug.level && !p.info.level ? `— Tự động: ${sug.level} —` : '— Chọn —'} />
                </Field>
                <Field label="Môn học / lĩnh vực">
                  <TextInput value={p.info.subject ?? ''} onChange={(v) => setInfo('subject', v)} placeholder={auto(sug.subject) ?? 'Toán, Chủ nhiệm, Quản lý…'} />
                </Field>
                <Field label="Vị trí công tác">
                  <TextInput value={p.info.position ?? ''} onChange={(v) => setInfo('position', v)} placeholder={auto(sug.position) ?? 'Giáo viên chủ nhiệm lớp 4A'} />
                </Field>
              </div>

              {task === 'ideate' && (
                <Field label="Bạn muốn làm về vấn đề gì? (không bắt buộc)">
                  <TextArea rows={2} value={p.info.ideaDirection ?? ''} onChange={(v) => setInfo('ideaDirection', v)} placeholder="Ví dụ: học sinh lớp 3 đọc chậm, ngại phát biểu; tôi thích dùng trò chơi" />
                </Field>
              )}

              {task === 'write' && (
                <>
                  <Field label="Lớp / phạm vi áp dụng">
                    <TextInput value={p.info.applyScope ?? ''} onChange={(v) => setInfo('applyScope', v)} placeholder="Lớp 4A, 4B – Trường Tiểu học …" />
                  </Field>
                  <Field label="Các giải pháp bạn đã làm (mỗi dòng một giải pháp)" hint="Chỉ cần ghi ngắn gọn tên giải pháp. AI sẽ triển khai chi tiết.">
                    <TextArea rows={4} value={solutionsRaw(p)} onChange={(v) => up((o) => applySimpleSolutions(o, v, simpleStatus(o)))} placeholder={'Dùng trò chơi học tập khi khởi động tiết học\nGiao phiếu bài tập phân hóa 3 mức\nPhối hợp phụ huynh kèm con ở nhà'} />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Các giải pháp này">
                      <Select value={status} onChange={(v) => up((o) => applySimpleSolutions(o, solutionsRaw(o), v))} options={SIMPLE_STATUS} />
                    </Field>
                    {status !== 'planned' && (
                      <Field label="Kết quả đạt được (nếu có)" hint="Ghi số liệu thật, ví dụ: 28/35 em đạt trên 7 điểm (trước đó 15/35).">
                        <TextArea rows={2} value={p.info.resultsText ?? ''} onChange={(v) => setInfo('resultsText', v)} />
                      </Field>
                    )}
                  </div>
                  {status === 'planned' && <Notice tone="info">Giải pháp mới dự kiến: AI chỉ viết thành kế hoạch, không viết như đã làm và không có kết quả.</Notice>}
                </>
              )}

              {(task === 'upgrade' || task === 'council') && (
                <div className="space-y-2">
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => { e.preventDefault(); setDrag(false); readDraft(Array.from(e.dataTransfer.files)); }}
                    className={cx('flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition', drag ? 'border-primary bg-primary/10' : 'border-line bg-panel2')}
                  >
                    <FileText size={26} className="text-primary" />
                    <p className="text-sm font-medium">{task === 'upgrade' ? 'Tải bài SKKN cần sửa' : 'Tải bài SKKN cần chấm'} <span className="text-err">*</span></p>
                    <FileButton variant="primary" accept=".docx,.pdf,.doc,.txt" icon={reading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} onFiles={readDraft}>
                      {reading ? 'Đang đọc tệp…' : 'Chọn tệp Word hoặc PDF'}
                    </FileButton>
                    <p className="text-xs text-muted">hoặc kéo thả tệp vào đây. Tệp chỉ được đọc trên máy bạn, không gửi đi đâu.</p>
                    {p.draft.trim() && p.info.draftFile && (
                      <p className="flex items-center gap-1.5 text-xs text-ok">
                        <CheckCircle2 size={13} /> Đã đọc: <b>{p.info.draftFile}</b> ({p.draft.length.toLocaleString('vi-VN')} ký tự)
                        <button type="button" aria-label="Xóa nội dung đã đọc" className="ml-1 text-muted hover:text-err" onClick={() => up((o) => ({ ...o, draft: '', info: { ...o.info, draftFile: '' } }))}><X size={13} /></button>
                      </p>
                    )}
                  </div>
                  <Field label={p.draft.trim() ? 'Nội dung đã đọc (sửa được)' : 'Hoặc dán nội dung bài vào đây'}>
                    <TextArea rows={p.draft.trim() ? 8 : 4} value={p.draft} onChange={(draft) => up((o) => ({ ...o, draft }))} placeholder="Mở tệp Word, bấm Ctrl + A rồi Ctrl + C, sau đó bấm vào đây và Ctrl + V" />
                  </Field>
                  <p className="text-[11px] text-muted">Tệp .doc (Word cũ) cần mở bằng Word và “Lưu thành” .docx trước. PDF dạng ảnh scan không đọc được chữ — hãy dùng bản Word.</p>
                </div>
              )}
            </div>
          </Card>

          <Card title={<span className="flex items-center"><Num n={3} />Gửi cho AI</span>}>
            <div className="space-y-2 text-sm">
              {todo.length > 0 ? (
                <ul className="space-y-1">
                  {todo.map((t) => (
                    <li key={t.text} className={cx('flex items-start gap-1.5 text-xs', t.required ? 'text-err' : 'text-muted')}>
                      <AlertCircle size={14} className="mt-px shrink-0" /> {t.required ? <b>{t.text}</b> : t.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-ok"><CheckCircle2 size={14} /> Đã đủ thông tin.</p>
              )}
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                <li>Ở khung <b>Câu lệnh</b>, bấm nút <b>ChatGPT</b>, <b>Gemini</b> hoặc <b>Claude</b>. Câu lệnh được tự sao chép và trang AI được mở ra.</li>
                <li>Bấm vào ô chat của AI, nhấn <b>Ctrl + V</b> rồi <b>Enter</b>.</li>
                <li>Nếu AI dừng giữa chừng, gõ <b>Tiếp tục</b>.</li>
                <li>Đọc kỹ, sửa lại cho đúng thực tế trường lớp của bạn. Bạn là người chịu trách nhiệm cuối cùng về nội dung.</li>
              </ol>
              {task === 'ideate' && (
                <Button size="sm" icon={<Send size={14} />} onClick={() => up((o) => setSimpleTask(o, 'write'))}>Đã chọn được tên → chuyển sang “Viết SKKN”</Button>
              )}
              <p className="pt-1 text-xs text-muted">
                Trường có biểu mẫu riêng, cần quản lý minh chứng, số liệu hoặc chấm theo phiếu chấm?{' '}
                <button type="button" className="text-primary underline" onClick={onFull}>Dùng chế độ đầy đủ</button>. Dữ liệu bạn đã nhập ở đây được giữ nguyên.
              </p>
            </div>
          </Card>
        </>
      }
      side={
        <div className="space-y-3">
          {blocked && <Notice tone="warn" title="Câu lệnh chưa đủ thông tin">{todo.filter((t) => t.required).map((t) => t.text).join(' ')}</Notice>}
          <PromptPanel title={`${p.title || p.name} – ${prompt.label}`} source="skkn" ready={prompt.text} hideMeta score={false} readyLabel={`${prompt.label} • tạo cục bộ, không dùng AI`} />
          <Notice tone="info">Ứng dụng không tự gửi gì đi và không tạo kết quả kiểm tra đạo văn hay cam kết công nhận nào.</Notice>
        </div>
      }
    />
  );
}
