import { useEffect, useRef, useState } from 'react';
import { kvGet, kvSet } from '../store/db';
import { emptyKb, type KnowledgeBase } from './model';

export const KB_KEY = 'nls.kb.v1';

export async function loadKb(): Promise<KnowledgeBase> {
  const kb = await kvGet<KnowledgeBase>(KB_KEY);
  return kb && kb.version === 1 ? { ...emptyKb(), ...kb } : emptyKb();
}
export async function saveKb(kb: KnowledgeBase) {
  await kvSet(KB_KEY, kb);
}

/** Kho tri thức — tự lưu vào IndexedDB, không có dữ liệu mặc định nào ngoài bảng ánh xạ bậc */
export function useKb(): [KnowledgeBase, (fn: (k: KnowledgeBase) => KnowledgeBase) => void, boolean] {
  const [kb, setKb] = useState<KnowledgeBase>(emptyKb);
  const [loaded, setLoaded] = useState(false);
  const latest = useRef(kb);
  const timer = useRef<number | undefined>(undefined);
  const dirty = useRef(false);
  useEffect(() => {
    loadKb().then((k) => { latest.current = k; setKb(k); setLoaded(true); });
    return () => {
      window.clearTimeout(timer.current);
      if (dirty.current) saveKb(latest.current);
    };
  }, []);
  const update = (fn: (k: KnowledgeBase) => KnowledgeBase) => {
    setKb((k) => {
      const n = { ...fn(k), updatedAt: Date.now() };
      latest.current = n;
      dirty.current = true;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => { saveKb(n); dirty.current = false; }, 400);
      return n;
    });
  };
  return [kb, update, loaded];
}
