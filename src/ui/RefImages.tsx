import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { deleteFile, getFile, putFile } from '../store/db';
import { confirmDialog } from './confirm';
import { Button, IconButton } from './kit';
import { toast } from './toast';

export function useFileUrl(fileId?: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!fileId) return setUrl(null);
    let u: string | null = null;
    let alive = true;
    getFile(fileId).then((f) => {
      if (f && alive) {
        u = URL.createObjectURL(f.blob);
        setUrl(u);
      }
    });
    return () => {
      alive = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [fileId]);
  return url;
}

function Thumb({ id, onRemove, label }: { id: string; onRemove: () => void; label?: string }) {
  const url = useFileUrl(id);
  return (
    <figure className="group relative h-24 w-24 overflow-hidden rounded-lg border border-line bg-panel2">
      {url ? <img src={url} alt={label ?? 'Ảnh tham chiếu'} className="h-full w-full object-cover" /> : <div className="h-full w-full animate-pulse" />}
      {label && <figcaption className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1 text-[10px] text-white">{label}</figcaption>}
      <IconButton label="Xóa ảnh" onClick={onRemove} className="absolute right-1 top-1 h-6 w-6 bg-black/60 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100">
        <Trash2 size={12} />
      </IconButton>
    </figure>
  );
}

const MAX = 12 * 1024 * 1024;

/** Quản lý ảnh tham chiếu: lưu trong IndexedDB, chỉ hiển thị cục bộ, không tải lên đâu cả */
export function RefImages({ ids, onChange, labels }: { ids: string[]; onChange: (ids: string[]) => void; labels?: Record<string, string> }) {
  const input = useRef<HTMLInputElement>(null);
  const add = async (files: FileList | null) => {
    if (!files) return;
    const added: string[] = [];
    for (const f of Array.from(files)) {
      if (!/^image\/(png|jpe?g|webp|gif)$/.test(f.type)) {
        toast(`"${f.name}" không phải ảnh PNG/JPG/WEBP.`, 'warn');
        continue;
      }
      if (f.size > MAX) {
        toast(`"${f.name}" lớn hơn 12 MB.`, 'warn');
        continue;
      }
      added.push((await putFile(f, f.name)).id);
    }
    if (added.length) {
      onChange([...ids, ...added]);
      toast(`Đã lưu ${added.length} ảnh tham chiếu trên thiết bị.`);
    }
    if (input.current) input.current.value = '';
  };
  const remove = async (id: string) => {
    if (!(await confirmDialog('Xóa ảnh tham chiếu này khỏi thiết bị?', { confirmLabel: 'Xóa' }))) return;
    await deleteFile(id);
    onChange(ids.filter((x) => x !== id));
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {ids.map((id) => (
          <Thumb key={id} id={id} label={labels?.[id]} onRemove={() => remove(id)} />
        ))}
        <button type="button" onClick={() => input.current?.click()} className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line text-[11px] text-muted hover:border-primary hover:text-fg">
          <ImagePlus size={18} /> Thêm ảnh
        </button>
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => add(e.target.files)} />
      <p className="mt-2 text-[11px] text-muted">Ảnh chỉ lưu trên thiết bị này. Khi dùng, hãy tự đính kèm ảnh trên nền tảng AI — ứng dụng không tải ảnh lên đâu cả.</p>
    </div>
  );
}

export { Button };
