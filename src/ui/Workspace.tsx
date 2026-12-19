import { useState, type ReactNode } from 'react';
import { PenLine, ScrollText } from 'lucide-react';
import { cx } from './kit';

/** Bố cục 2 vùng: nhập liệu (giữa) + xem trước (phải). Trên di động chuyển thành thẻ. */
export function Workspace({ main, side, sideLabel = 'Kết quả' }: { main: ReactNode; side: ReactNode; sideLabel?: string }) {
  const [tab, setTab] = useState<'main' | 'side'>('main');
  return (
    <>
      <div className="mb-3 flex gap-1 rounded-lg border border-line bg-panel2 p-1 lg:hidden" role="tablist">
        {([['main', 'Nhập liệu', PenLine], ['side', sideLabel, ScrollText]] as const).map(([id, label, Icon]) => (
          <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium', tab === id ? 'bg-panel shadow-sm' : 'text-muted')}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] 2xl:grid-cols-[minmax(0,1fr)_520px]">
        <div className={cx('min-w-0 space-y-4', tab !== 'main' && 'hidden lg:block')}>{main}</div>
        <aside className={cx('min-w-0 lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-88px)] lg:overflow-y-auto lg:pr-1', tab !== 'side' && 'hidden lg:block')}>{side}</aside>
      </div>
    </>
  );
}
