import { useSyncExternalStore } from 'react';
import { Button, Modal } from './kit';

interface Req { title: string; message: string; confirmLabel: string; danger: boolean; resolve: (v: boolean) => void }
let req: Req | null = null;
const listeners = new Set<() => void>();

/** Hộp thoại xác nhận thay cho window.confirm */
export function confirmDialog(message: string, opts: { title?: string; confirmLabel?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    req = { title: opts.title ?? 'Xác nhận', message, confirmLabel: opts.confirmLabel ?? 'Đồng ý', danger: opts.danger ?? true, resolve };
    listeners.forEach((l) => l());
  });
}

export function ConfirmHost() {
  const r = useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => req);
  const close = (v: boolean) => {
    r?.resolve(v);
    req = null;
    listeners.forEach((l) => l());
  };
  return (
    <Modal
      open={!!r}
      onClose={() => close(false)}
      title={r?.title ?? ''}
      footer={
        <>
          <Button onClick={() => close(false)}>Hủy</Button>
          <Button variant={r?.danger ? 'danger' : 'primary'} onClick={() => close(true)}>
            {r?.confirmLabel}
          </Button>
        </>
      }
    >
      <p className="whitespace-pre-line text-sm text-muted">{r?.message}</p>
    </Modal>
  );
}
