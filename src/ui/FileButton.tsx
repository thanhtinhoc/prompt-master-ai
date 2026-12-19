import { useRef, type ReactNode } from 'react';
import { Button } from './kit';

export function FileButton({ accept, onFiles, children, icon, multiple, variant = 'secondary', size = 'md' }: { accept: string; onFiles: (f: File[]) => void; children: ReactNode; icon?: ReactNode; multiple?: boolean; variant?: 'primary' | 'secondary' | 'ghost'; size?: 'sm' | 'md' }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant={variant} size={size} icon={icon} onClick={() => ref.current?.click()}>{children}</Button>
      <input ref={ref} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { const fs = Array.from(e.target.files ?? []); if (fs.length) onFiles(fs); e.target.value = ''; }} />
    </>
  );
}
