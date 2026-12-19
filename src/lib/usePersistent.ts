import { useEffect, useRef, useState } from 'react';
import { kvGet, kvSet } from '../store/db';

/**
 * Trạng thái tự lưu bản nháp vào IndexedDB (kv). Ghi sau 500ms kể từ lần sửa cuối.
 * Trả về [value, setValue, loaded].
 */
export function usePersistent<T>(key: string, initial: T | (() => T)): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef(value);
  latest.current = value;
  const loadedRef = useRef(false);
  loadedRef.current = loaded;
  useEffect(() => {
    let alive = true;
    kvGet<T>(`draft.${key}`)
      .then((v) => {
        if (alive && v !== undefined && v !== null) setValue((prev) => (typeof prev === 'object' && prev !== null && !Array.isArray(prev) ? { ...prev, ...v } : v));
      })
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      kvSet(`draft.${key}`, latest.current).catch(() => {});
    }, 500);
    return () => window.clearTimeout(timer.current);
  }, [value, loaded, key]);
  useEffect(() => () => {
    if (loadedRef.current) kvSet(`draft.${key}`, latest.current).catch(() => {});
  }, [key]);
  return [value, setValue, loaded];
}
