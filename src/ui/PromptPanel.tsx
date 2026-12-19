import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ClipboardPaste, Copy, Cpu, Download, ExternalLink, Globe2, Save, Star } from 'lucide-react';
import { exportText, type ExportFormat } from '../lib/exporters';
import { addHistory, updateHistory } from '../store/db';
import { scorePrompt } from '../engine/scorer';
import type { Conflict, HistoryItem, MissingField, ScoreResult } from '../types';
import { Badge, Button, Modal, Notice, Progress, Tabs, TextArea, cx } from './kit';
import { chatPlatforms, copyAndOpen, copyOnly } from './share';
import { toast } from './toast';

export function PlatformBar({ text, compact }: { text: string; compact?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Button size="sm" variant="primary" icon={<Copy size={14} />} onClick={() => copyOnly(text, 'Đã sao chép câu lệnh.')}>
        Sao chép
      </Button>
      {chatPlatforms().map((p) => (
        <Button key={p.id} size="sm" icon={<ExternalLink size={13} />} onClick={() => copyAndOpen(text, p.id)} title={`Sao chép và mở ${p.name}`}>
          {compact ? p.name.replace('Google ', '') : `Sao chép & mở ${p.name}`}
        </Button>
      ))}
    </div>
  );
}

export function ExportMenu({ text, title, json, formats = ['txt', 'md', 'json', 'docx', 'pdf'] }: { text: string; title: string; json?: unknown; formats?: ExportFormat[] }) {
  const [busy, setBusy] = useState(false);
  const run = async (f: ExportFormat) => {
    if (!text.trim()) return toast('Chưa có nội dung để xuất.', 'warn');
    setBusy(true);
    try {
      await exportText(f, text, title, json);
      toast(`Đã xuất tệp ${f.toUpperCase()}.`);
    } catch (e) {
      toast(`Không xuất được tệp: ${(e as Error).message}`, 'err');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Download size={14} className="text-muted" />
      {formats.map((f) => (
        <Button key={f} size="sm" variant="ghost" disabled={busy} onClick={() => run(f)}>
          {f.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

export function ScoreView({ score }: { score: ScoreResult }) {
  const pass = score.criteria.filter((c) => c.passed).length;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="text-2xl font-semibold tabular-nums">{score.total}<span className="text-sm text-muted">/{score.max}</span></div>
        <div className="flex-1">
          <Progress value={score.total} max={score.max} />
          <div className="mt-1 text-[11px] text-muted">Đạt {pass}/{score.criteria.length} tiêu chí • Chấm bằng quy tắc cục bộ, không dùng AI</div>
        </div>
      </div>
      <ul className="space-y-1">
        {score.criteria.map((c) => (
          <li key={c.id} className="flex items-start gap-2 text-xs">
            <span className={cx('mt-1 h-2 w-2 shrink-0 rounded-full', c.passed ? 'bg-ok' : c.score > 0 ? 'bg-warn' : 'bg-err')} />
            <span className="flex-1">
              <span className="font-medium">{c.label}</span> <span className="text-muted">{c.score}/{c.max}</span>
              {!c.passed && c.suggestion && <span className="block text-muted">{c.suggestion}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface PromptPanelProps {
  title: string;
  source: string;
  ready: string;
  meta?: string;
  missing?: MissingField[];
  conflicts?: Conflict[];
  warnings?: string[];
  extra?: ReactNode;
  score?: boolean;
  scoreProfile?: ScoreResult['profile'];
  readyLabel?: string;
  json?: unknown;
  hideMeta?: boolean;
}

export function PromptPanel({ title, source, ready, meta, missing = [], conflicts = [], warnings = [], extra, score = true, scoreProfile, readyLabel, json, hideMeta }: PromptPanelProps) {
  const [tab, setTab] = useState<'ready' | 'meta'>('ready');
  const [readyText, setReadyText] = useState(ready);
  const [metaText, setMetaText] = useState(meta ?? '');
  const [saved, setSaved] = useState<HistoryItem | null>(null);
  const [paste, setPaste] = useState(false);
  const [pasteText, setPasteText] = useState('');
  useEffect(() => setReadyText(ready), [ready]);
  useEffect(() => setMetaText(meta ?? ''), [meta]);
  useEffect(() => setSaved(null), [ready, meta]);
  const text = tab === 'ready' || hideMeta || !meta ? readyText : metaText;
  const result = useMemo(() => (score && readyText.trim() ? scorePrompt(readyText, scoreProfile) : null), [readyText, score, scoreProfile]);

  const save = async (favorite = false) => {
    if (!text.trim()) return toast('Chưa có nội dung để lưu.', 'warn');
    if (saved) {
      const u = { ...saved, content: text, favorite: favorite || saved.favorite, updatedAt: Date.now() };
      await updateHistory(u);
      setSaved(u);
    } else {
      setSaved(await addHistory({ source, title: title || 'Câu lệnh', kind: tab === 'meta' && meta ? 'meta' : 'ready', content: text, favorite }));
    }
    toast(favorite ? 'Đã thêm vào Yêu thích.' : 'Đã lưu vào Lịch sử.');
  };
  const saveResult = async () => {
    if (!pasteText.trim()) return toast('Hãy dán kết quả từ nền tảng AI.', 'warn');
    if (saved) {
      const u = { ...saved, result: pasteText, updatedAt: Date.now() };
      await updateHistory(u);
      setSaved(u);
    } else setSaved(await addHistory({ source, title: title || 'Câu lệnh', kind: tab === 'meta' && meta ? 'meta' : 'ready', content: text, result: pasteText }));
    setPaste(false);
    toast('Đã lưu kết quả AI cùng câu lệnh trong Lịch sử.');
  };

  return (
    <div className="flex flex-col gap-3">
      {!hideMeta && meta !== undefined && (
        <Tabs
          tabs={[
            { id: 'ready', label: <span className="inline-flex items-center gap-1.5"><Cpu size={13} /> A. Prompt dùng ngay</span> },
            { id: 'meta', label: <span className="inline-flex items-center gap-1.5"><Globe2 size={13} /> B. Prompt nhờ AI tối ưu</span> },
          ]}
          value={tab}
          onChange={setTab}
        />
      )}
      <div className="rounded-xl border border-line bg-panel">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
          {tab === 'ready' || hideMeta || meta === undefined ? (
            <Badge tone="ok"><Cpu size={11} /> {readyLabel ?? 'Tạo cục bộ theo quy tắc — không dùng AI'}</Badge>
          ) : (
            <Badge tone="accent"><Globe2 size={11} /> Bạn tự gửi sang nền tảng AI bên ngoài</Badge>
          )}
          <span className="ml-auto text-[11px] text-muted tabular-nums">{text.length.toLocaleString('vi-VN')} ký tự</span>
        </div>
        <textarea
          aria-label={tab === 'ready' ? 'Prompt dùng ngay' : 'Prompt nhờ AI tối ưu'}
          className="prompt-view block h-[46vh] min-h-64 w-full resize-y bg-transparent p-3 outline-none"
          value={text}
          placeholder="Nhập thông tin ở khu vực bên trái — câu lệnh sẽ hiển thị tại đây theo thời gian thực."
          onChange={(e) => (tab === 'ready' || hideMeta || meta === undefined ? setReadyText(e.target.value) : setMetaText(e.target.value))}
        />
        {tab === 'meta' && meta !== undefined && !hideMeta && (
          <div className="border-t border-line px-3 py-2 text-[11px] text-muted">Câu lệnh này không được gửi tự động. Ứng dụng chỉ sao chép và mở trang chính thức của nền tảng; bạn tự dán và gửi.</div>
        )}
      </div>
      <PlatformBar text={text} compact />
      <div className="flex flex-wrap items-center gap-1.5">
        <Button size="sm" icon={<Save size={14} />} onClick={() => save(false)}>Lưu lịch sử</Button>
        <Button size="sm" icon={<Star size={14} />} onClick={() => save(true)}>Yêu thích</Button>
        <Button size="sm" icon={<ClipboardPaste size={14} />} onClick={() => setPaste(true)}>Dán kết quả AI</Button>
      </div>
      <ExportMenu text={text} title={title} json={json} />
      {(conflicts.length > 0 || missing.length > 0 || warnings.length > 0) && (
        <div className="space-y-2">
          {conflicts.map((c) => (
            <Notice key={c.id} tone={c.severity === 'error' ? 'err' : 'warn'} title={c.message}>{c.suggestion}</Notice>
          ))}
          {warnings.map((w) => (
            <Notice key={w} tone="warn">{w}</Notice>
          ))}
          {missing.length > 0 && (
            <Notice tone="info" title={`Còn thiếu ${missing.length} thông tin`}>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {missing.map((m) => (
                  <li key={m.key}><b className="font-medium text-fg">{m.label}:</b> {m.question}</li>
                ))}
              </ul>
            </Notice>
          )}
        </div>
      )}
      {result && (
        <div className="rounded-xl border border-line bg-panel p-3">
          <div className="mb-2 text-xs font-semibold">Kiểm tra chất lượng Prompt dùng ngay</div>
          <ScoreView score={result} />
        </div>
      )}
      {extra}
      <Modal open={paste} onClose={() => setPaste(false)} title="Dán kết quả từ nền tảng AI" wide footer={<><Button onClick={() => setPaste(false)}>Hủy</Button><Button variant="primary" onClick={saveResult}>Lưu kết quả</Button></>}>
        <p className="mb-2 text-xs text-muted">Kết quả được lưu cục bộ trên thiết bị, gắn với câu lệnh này trong Lịch sử. Bạn có thể chỉnh sửa trước khi lưu.</p>
        <TextArea rows={14} value={pasteText} onChange={setPasteText} placeholder="Dán (Ctrl + V) kết quả AI trả về tại đây…" />
      </Modal>
    </div>
  );
}
