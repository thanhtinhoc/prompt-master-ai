import { useEffect, useMemo, useState } from 'react';
import { Heart, History, Search, Trash2 } from 'lucide-react';
import { ROUTE_MAP } from '../routes';
import { formatDate, fuzzyIncludes } from '../lib/text';
import { clearHistory, deleteHistory, listHistory, updateHistory } from '../store/db';
import type { HistoryItem } from '../types';
import { confirmDialog } from '../ui/confirm';
import { Badge, Button, Card, EmptyState, IconButton, PageHeader, Select, TextArea, Tabs, cx } from '../ui/kit';
import { ExportMenu, PlatformBar } from '../ui/PromptPanel';
import { toast } from '../ui/toast';

const KIND: Record<HistoryItem['kind'], string> = { ready: 'Dùng ngay', meta: 'Nhờ AI tối ưu', scene: 'Phân cảnh', other: 'Khác' };

export function HistoryList({ favoritesOnly }: { favoritesOnly?: boolean }) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [q, setQ] = useState('');
  const [source, setSource] = useState('');
  const [selId, setSelId] = useState('');
  const [tab, setTab] = useState<'content' | 'result'>('content');
  const reload = () => listHistory().then(setItems);
  useEffect(() => {
    reload();
  }, []);
  const list = useMemo(() => items.filter((h) => (!favoritesOnly || h.favorite) && (!source || h.source === source) && (!q.trim() || fuzzyIncludes(`${h.title} ${h.content} ${h.result ?? ''}`, q))), [items, favoritesOnly, source, q]);
  const sel = items.find((h) => h.id === selId) ?? list[0];
  const sources = [...new Set(items.map((h) => h.source))];
  const upd = async (h: HistoryItem) => {
    await updateHistory({ ...h, updatedAt: Date.now() });
    setItems((xs) => xs.map((x) => (x.id === h.id ? h : x)));
  };
  return (
    <>
      <PageHeader
        icon={favoritesOnly ? <Heart size={20} /> : <History size={20} />}
        title={favoritesOnly ? 'Yêu thích' : 'Lịch sử'}
        description={favoritesOnly ? 'Các câu lệnh bạn đã đánh dấu yêu thích.' : 'Câu lệnh đã lưu và kết quả AI bạn dán lại — lưu trên thiết bị này.'}
        actions={!favoritesOnly && items.length > 0 && <Button variant="danger" icon={<Trash2 size={14} />} onClick={async () => { if (await confirmDialog('Xóa toàn bộ lịch sử? Các mục Yêu thích được giữ lại.', { confirmLabel: 'Xóa lịch sử' })) { await clearHistory(true); reload(); toast('Đã xóa lịch sử (giữ mục yêu thích).'); } }}>Xóa lịch sử</Button>}
      />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_240px]">
        <label className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm trong câu lệnh, kết quả…" aria-label="Tìm" /></label>
        <Select value={source} onChange={setSource} placeholder="Tất cả chức năng" options={sources.map((s) => ({ value: s, label: ROUTE_MAP.get(s)?.label ?? s }))} />
      </div>
      {list.length === 0 ? (
        <EmptyState icon={favoritesOnly ? <Heart size={26} /> : <History size={26} />} title={favoritesOnly ? 'Chưa có câu lệnh yêu thích' : 'Chưa có lịch sử'}>Nhấn “Lưu lịch sử” hoặc “Yêu thích” ở khung kết quả của bất kỳ chức năng tạo câu lệnh nào.</EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <ul className="space-y-2">
            {list.map((h) => (
              <li key={h.id}>
                <button type="button" onClick={() => setSelId(h.id)} className={cx('w-full rounded-lg border bg-panel px-3 py-2 text-left', h.id === sel?.id ? 'border-primary' : 'border-line hover:border-primary/50')}>
                  <div className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-sm font-medium">{h.title}</span>{h.favorite && <Heart size={13} className="fill-err text-err" />}</div>
                  <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-muted"><Badge>{ROUTE_MAP.get(h.source)?.label ?? h.source}</Badge><Badge tone={h.kind === 'meta' ? 'accent' : 'ok'}>{KIND[h.kind]}</Badge>{h.result && <Badge tone="primary">Có kết quả AI</Badge>}<span>{formatDate(h.updatedAt)}</span></div>
                </button>
              </li>
            ))}
          </ul>
          {sel && (
            <Card title={sel.title} actions={<div className="flex"><IconButton label={sel.favorite ? 'Bỏ yêu thích' : 'Yêu thích'} onClick={() => upd({ ...sel, favorite: !sel.favorite })}><Heart size={15} className={sel.favorite ? 'fill-err text-err' : ''} /></IconButton><IconButton label="Xóa" onClick={async () => { if (await confirmDialog(`Xóa "${sel.title}"?`, { confirmLabel: 'Xóa' })) { await deleteHistory(sel.id); reload(); } }}><Trash2 size={15} /></IconButton></div>}>
              <Tabs className="mb-3" tabs={[{ id: 'content', label: 'Câu lệnh' }, { id: 'result', label: 'Kết quả AI đã dán' }]} value={tab} onChange={setTab} />
              {tab === 'content' ? (
                <>
                  <TextArea rows={16} value={sel.content} onChange={(content) => setItems((xs) => xs.map((x) => (x.id === sel.id ? { ...x, content } : x)))} />
                  <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" onClick={() => upd(sel).then(() => toast('Đã lưu thay đổi.'))}>Lưu chỉnh sửa</Button></div>
                  <div className="mt-3"><PlatformBar text={sel.content} compact /></div>
                  <div className="mt-2"><ExportMenu text={sel.content} title={sel.title} /></div>
                </>
              ) : (
                <>
                  <TextArea rows={16} value={sel.result ?? ''} onChange={(result) => setItems((xs) => xs.map((x) => (x.id === sel.id ? { ...x, result } : x)))} placeholder="Dán kết quả AI trả về để lưu cùng câu lệnh…" />
                  <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant="primary" onClick={() => upd(sel).then(() => toast('Đã lưu kết quả.'))}>Lưu kết quả</Button></div>
                  {sel.result && <div className="mt-2"><ExportMenu text={sel.result} title={`${sel.title} - ket qua`} /></div>}
                </>
              )}
            </Card>
          )}
        </div>
      )}
    </>
  );
}
