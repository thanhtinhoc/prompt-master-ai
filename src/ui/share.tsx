import { useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink } from 'lucide-react';
import { copyText, openPlatform } from '../lib/clipboard';
import { CHAT_PLATFORMS, type ChatPlatform } from '../engine/platforms';
import { getSettings } from '../store/settings';
import { Button, Modal } from './kit';
import { toast } from './toast';

/** Sao chép + mở nền tảng AI. Không gửi nội dung, không đưa nội dung vào URL. */

interface State { manual: string | null; blocked: ChatPlatform | null }
let state: State = { manual: null, blocked: null };
const listeners = new Set<() => void>();
const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  listeners.forEach((l) => l());
};

export const PASTE_HINT = 'Đã sao chép câu lệnh. Nhấn Ctrl + V để dán vào nền tảng AI vừa mở.';

export function chatPlatforms(): ChatPlatform[] {
  const s = getSettings();
  const list = [...CHAT_PLATFORMS];
  if (s.customPlatformUrl && /^https:\/\//i.test(s.customPlatformUrl)) list.push({ id: 'custom', name: s.customPlatformName || 'Nền tảng tùy chỉnh', url: s.customPlatformUrl });
  return list;
}

export async function copyOnly(text: string, okMessage = 'Đã sao chép vào bộ nhớ tạm.') {
  if (!text.trim()) return toast('Chưa có nội dung để sao chép.', 'warn');
  if (await copyText(text)) toast(okMessage);
  else set({ manual: text });
}

export async function copyAndOpen(text: string, platformId: string) {
  if (!text.trim()) return toast('Chưa có nội dung để sao chép.', 'warn');
  const p = chatPlatforms().find((x) => x.id === platformId);
  if (!p) return;
  const copied = await copyText(text);
  const opened = openPlatform(p.url);
  if (!copied) set({ manual: text });
  if (!opened) set({ blocked: p });
  if (copied && opened) toast(PASTE_HINT, 'ok', 6000);
  else if (copied) toast('Đã sao chép câu lệnh. Trình duyệt chặn cửa sổ mới — hãy dùng liên kết trong hộp thoại.', 'warn', 6000);
}

export function ShareHost() {
  const s = useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => state);
  const ta = useRef<HTMLTextAreaElement>(null);
  return (
    <>
      <Modal open={!!s.manual} onClose={() => set({ manual: null })} title="Sao chép thủ công" footer={<Button onClick={() => set({ manual: null })}>Đóng</Button>}>
        <p className="mb-2 text-sm text-muted">Trình duyệt không cho phép sao chép tự động. Nội dung đã được chọn sẵn — nhấn Ctrl + C (hoặc giữ và chọn Sao chép trên điện thoại).</p>
        <textarea ref={(el) => { ta.current = el; el?.select(); }} readOnly className="input h-64 font-mono text-xs" value={s.manual ?? ''} onFocus={(e) => e.currentTarget.select()} />
      </Modal>
      <Modal open={!!s.blocked} onClose={() => set({ blocked: null })} title="Cửa sổ mới bị chặn" footer={<Button onClick={() => set({ blocked: null })}>Đóng</Button>}>
        <p className="mb-3 text-sm text-muted">Trình duyệt đã chặn cửa sổ bật lên. Nhấn vào liên kết dưới đây để mở {s.blocked?.name}, sau đó dán câu lệnh (Ctrl + V).</p>
        {s.blocked && (
          <a href={s.blocked.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-fg" onClick={() => set({ blocked: null })}>
            <ExternalLink size={15} /> Mở {s.blocked.name}
          </a>
        )}
      </Modal>
    </>
  );
}

export function useOpenMenu() {
  const [open, setOpen] = useState(false);
  return { open, setOpen };
}
