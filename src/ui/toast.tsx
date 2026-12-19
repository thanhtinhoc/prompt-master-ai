import { useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cx } from './kit';

type Tone = 'ok' | 'info' | 'warn' | 'err';
interface ToastItem { id: number; tone: Tone; message: string }

let items: ToastItem[] = [];
const listeners = new Set<() => void>();
let seq = 0;
const emit = () => listeners.forEach((l) => l());

export function toast(message: string, tone: Tone = 'ok', ms = 4200) {
  const id = ++seq;
  items = [...items, { id, tone, message }].slice(-4);
  emit();
  window.setTimeout(() => dismiss(id), ms);
}
function dismiss(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}

export function Toaster() {
  const list = useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => items);
  return (
    <div className="pointer-events-none fixed bottom-20 right-3 z-[60] flex w-[min(92vw,380px)] flex-col gap-2 lg:bottom-4" aria-live="polite">
      {list.map((t) => {
        const Icon = { ok: CheckCircle2, info: Info, warn: AlertTriangle, err: XCircle }[t.tone];
        return (
          <div key={t.id} role="status" className="anim-in pointer-events-auto flex items-start gap-2 rounded-xl border border-line bg-panel px-3 py-2.5 text-sm shadow-xl">
            <Icon size={17} className={cx('mt-0.5 shrink-0', { ok: 'text-ok', info: 'text-primary', warn: 'text-warn', err: 'text-err' }[t.tone])} />
            <span className="flex-1">{t.message}</span>
            <button type="button" aria-label="Đóng thông báo" className="text-muted hover:text-fg" onClick={() => dismiss(t.id)}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
