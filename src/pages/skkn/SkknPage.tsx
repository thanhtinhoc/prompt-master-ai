import { useMemo, useState } from 'react';
import { Award, Check, ChevronLeft, ChevronRight, Copy, FolderPlus, Pencil, Trash2, Upload } from 'lucide-react';
import type { SimilarityReport } from '../../analysis/similarity';
import { checkEvidence, detectConflicts, missingInfo } from '../../skkn/checks';
import { createSkknProject, STEPS, type SkknProject } from '../../skkn/model';
import { useSkkn } from '../../skkn/store';
import { usePersistent } from '../../lib/usePersistent';
import { SimpleMode } from './SimpleMode';
import { uid } from '../../lib/text';
import { FileButton } from '../../ui/FileButton';
import { confirmDialog } from '../../ui/confirm';
import { Badge, Button, Card, cx, IconButton, Modal, Notice, PageHeader, Select, TextInput } from '../../ui/kit';
import { PromptPanel } from '../../ui/PromptPanel';
import { toast } from '../../ui/toast';
import { Workspace } from '../../ui/Workspace';
import { IssueList, resolvePrompt } from './common';
import { DocsStep, FormStep, NeedsStep, TitleStep } from './StepsA';
import { DataStep, InfoStep } from './StepsB';
import { ExportStep, PromptStep, ReviewStep } from './StepsC';

function stepDone(p: SkknProject, i: number): boolean {
  switch (i) {
    case 0: return p.needs.length > 0;
    case 1: return p.hasTitle ? !!p.title.trim() : true;
    case 2: return p.docs.length > 0;
    case 3: return p.formConfirmed;
    case 4: return !!(p.info.position && p.info.level) && p.solutions.length > 0;
    case 5: return p.tables.length > 0 || p.evidence.length > 0;
    case 6: return p.rounds.length > 0;
    case 7: return p.rounds.some((r) => r.round === 4);
    default: return false;
  }
}

export default function SkknPage() {
  const { list, current: p, update, select, create, remove, loaded } = useSkkn();
  const [promptKey, setPromptKey] = useState('core');
  const [ideaCount, setIdeaCount] = useState(10);
  const [webExcerpt, setWebExcerpt] = useState('');
  const [report, setReport] = useState<SimilarityReport | null>(null);
  const [rename, setRename] = useState<string | null>(null);
  const [mode, setMode] = usePersistent<'simple' | 'full'>('skkn.mode', 'simple');

  const prompt = useMemo(() => (p ? resolvePrompt(promptKey, p, { ideaCount, webExcerpt }) : null), [p, promptKey, ideaCount, webExcerpt]);
  const issues = useMemo(() => (p ? { missing: missingInfo(p), conflicts: [...detectConflicts(p), ...checkEvidence(p).filter((x) => x.severity === 'error')] } : null), [p]);

  if (!loaded || !p || !prompt || !issues) return <p className="p-6 text-sm text-muted">Đang tải dữ liệu SKKN trên thiết bị…</p>;

  const usePrompt = (key: string) => {
    setPromptKey(key);
    if (window.innerWidth < 1024) toast('Câu lệnh đã sẵn sàng ở thẻ "Câu lệnh".', 'ok', 2500);
  };
  const setStep = (step: number) => update((o) => ({ ...o, step: Math.max(0, Math.min(STEPS.length - 1, step)) }));
  const common = { p, up: update, usePrompt };

  const importJson = async (files: File[]) => {
    try {
      const data = JSON.parse(await files[0].text());
      const proj = data?.kind === 'skkn' ? data.project : null;
      if (!proj || typeof proj !== 'object' || !Array.isArray(proj.docs)) throw new Error('Tệp không phải dữ liệu dự án SKKN của ứng dụng.');
      const base = createSkknProject();
      const next: SkknProject = { ...base, ...proj, id: uid('sk_'), name: `${proj.name ?? 'Dự án'} (nhập)` };
      create(next.name, next);
      toast('Đã nhập dự án. Lưu ý: tệp tài liệu gốc không nằm trong JSON — hãy dùng "Sao lưu toàn bộ" ở Cài đặt để chuyển cả tệp.', 'ok', 7000);
    } catch (e) {
      toast(`Không nhập được: ${(e as Error).message}`, 'err');
    }
  };

  const body = [
    <NeedsStep key={0} {...common} />,
    <TitleStep key={1} {...common} ideaCount={ideaCount} setIdeaCount={setIdeaCount} />,
    <DocsStep key={2} {...common} />,
    <FormStep key={3} {...common} />,
    <InfoStep key={4} {...common} />,
    <DataStep key={5} {...common} />,
    <PromptStep key={6} {...common} />,
    <ReviewStep key={7} {...common} report={report} setReport={setReport} webExcerpt={webExcerpt} setWebExcerpt={setWebExcerpt} />,
    <ExportStep key={8} p={p} report={report} />,
  ][p.step];

  const errors = [...issues.missing, ...issues.conflicts].filter((x) => x.severity === 'error').length;

  return (
    <>
      <PageHeader
        icon={<Award size={20} />}
        title="SKKN PRO – Trợ lý sáng kiến kinh nghiệm"
        description={mode === 'simple' ? '3 bước: chọn việc cần làm → điền vài ô → gửi cho AI. Dữ liệu chỉ lưu trên máy bạn; tên sáng kiến không bao giờ bị tự thay đổi.' : 'Dữ liệu và tài liệu chỉ lưu trên thiết bị. Ứng dụng tạo câu lệnh cục bộ; bạn tự gửi sang nền tảng AI và dán kết quả về. Tên sáng kiến và biểu mẫu đã khóa không bao giờ bị tự thay đổi.'}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <div role="group" aria-label="Chế độ" className="flex rounded-lg border border-line p-0.5">
              {(['simple', 'full'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={cx('rounded-md px-2.5 py-1 text-xs', mode === m ? 'bg-primary text-white' : 'text-muted hover:text-fg')}>
                  {m === 'simple' ? 'Đơn giản' : 'Đầy đủ'}
                </button>
              ))}
            </div>
            <Select value={p.id} onChange={(id) => { select(id); setReport(null); }} options={list.map((x) => ({ value: x.id, label: x.name }))} aria-label="Chọn dự án SKKN" />
            <IconButton label="Đổi tên dự án" onClick={() => setRename(p.name)}><Pencil size={15} /></IconButton>
            <IconButton label="Dự án SKKN mới" onClick={() => { create(`Sáng kiến ${list.length + 1}`); setReport(null); }}><FolderPlus size={15} /></IconButton>
            {mode === 'full' && <>
            <IconButton label="Nhân bản dự án" onClick={() => { const copy = { ...structuredClone(p), id: uid('sk_'), name: `${p.name} (bản sao)`, docs: [] }; create(copy.name, copy); toast('Đã nhân bản (không gồm tài liệu tải lên).'); }}><Copy size={15} /></IconButton>
            <FileButton size="sm" variant="ghost" accept=".json" icon={<Upload size={14} />} onFiles={importJson}>Nhập</FileButton>
            <IconButton label="Xóa dự án" onClick={async () => { if (await confirmDialog(`Xóa dự án "${p.name}" cùng toàn bộ tài liệu đã tải lên? Không thể hoàn tác.`, { danger: true, confirmLabel: 'Xóa dự án' })) { await remove(p.id, true); setReport(null); } }}><Trash2 size={15} /></IconButton>
            </>}
          </div>
        }
      />

      {mode === 'simple' ? <SimpleMode p={p} up={update} onFull={() => setMode('full')} /> : <>
      <nav aria-label="Tiến trình SKKN" className="mb-4 overflow-x-auto">
        <ol className="flex min-w-max gap-1">
          {STEPS.map((s, i) => {
            const done = stepDone(p, i);
            return (
              <li key={s}>
                <button type="button" onClick={() => setStep(i)} aria-current={p.step === i ? 'step' : undefined}
                  className={cx('flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition', p.step === i ? 'border-primary bg-primary/15 font-semibold text-fg' : 'border-line bg-panel text-muted hover:text-fg')}>
                  <span className={cx('flex h-5 w-5 items-center justify-center rounded-full text-[10px]', done ? 'bg-ok text-white' : p.step === i ? 'bg-primary text-white' : 'bg-panel2')}>{done ? <Check size={11} /> : i + 1}</span>
                  {s}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <Workspace
        sideLabel="Câu lệnh"
        main={
          <>
            {body}
            <div className="flex justify-between">
              <Button icon={<ChevronLeft size={15} />} disabled={p.step === 0} onClick={() => setStep(p.step - 1)}>Bước trước</Button>
              {p.step < STEPS.length - 1 && <Button variant="primary" onClick={() => setStep(p.step + 1)}>Bước tiếp: {STEPS[p.step + 1]} <ChevronRight size={15} /></Button>}
            </div>
          </>
        }
        side={
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">{prompt.label}</Badge>
              {promptKey !== 'core' && <Button size="sm" variant="ghost" onClick={() => setPromptKey('core')}>Về câu lệnh tổng hợp</Button>}
            </div>
            <PromptPanel
              title={`${p.title || p.name} – ${prompt.label}`}
              source="skkn"
              ready={prompt.text}
              hideMeta
              score={false}
              readyLabel="Tạo cục bộ • bạn tự gửi sang nền tảng AI bên ngoài"
            />
            <Card title={`Kiểm tra dữ liệu (${issues.missing.length + issues.conflicts.length})`} actions={errors ? <Badge tone="err">{errors} lỗi</Badge> : <Badge tone="ok">Không có lỗi</Badge>}>
              <div className="space-y-3">
                <IssueList issues={issues.conflicts} />
                <IssueList issues={issues.missing} empty="Đã đủ thông tin cơ bản." />
              </div>
            </Card>
            <Notice tone="info">Không có kết quả "kiểm tra đạo văn", "Turnitin" hay cam kết công nhận nào do ứng dụng tạo ra. Mọi nội dung AI viết cần tác giả kiểm tra và chịu trách nhiệm.</Notice>
          </div>
        }
      />
      </>}
      <Modal open={rename !== null} onClose={() => setRename(null)} title="Đổi tên dự án" footer={<><Button onClick={() => setRename(null)}>Hủy</Button><Button variant="primary" onClick={() => { if (rename?.trim()) update((o) => ({ ...o, name: rename.trim() })); setRename(null); }}>Lưu</Button></>}>
        <TextInput value={rename ?? ''} onChange={setRename} aria-label="Tên dự án" />
        <p className="mt-2 text-xs text-muted">Đây là tên dự án để quản lý, không phải tên sáng kiến.</p>
      </Modal>
    </>
  );
}
