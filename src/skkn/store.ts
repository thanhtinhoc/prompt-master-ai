import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteFile, kvGet, kvSet } from '../store/db';
import { uiGet, uiSet } from '../store/settings';
import { createSkknProject, type SkknProject } from './model';

const KEY = 'skkn.projects.v1';

export async function loadSkknProjects(): Promise<SkknProject[]> {
  return (await kvGet<SkknProject[]>(KEY)) ?? [];
}
export async function saveSkknProjects(list: SkknProject[]) {
  await kvSet(KEY, list);
}

export function useSkkn() {
  const [list, setList] = useState<SkknProject[]>([]);
  const [id, setId] = useState<string>(() => uiGet('skknCurrent', ''));
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef<SkknProject[]>([]);
  useEffect(() => {
    loadSkknProjects().then((l) => {
      if (!l.length) l = [createSkknProject('Sáng kiến của tôi')];
      latest.current = l;
      setList(l);
      setLoaded(true);
    });
    return () => {
      window.clearTimeout(timer.current);
      if (latest.current.length) saveSkknProjects(latest.current);
    };
  }, []);
  const persist = (l: SkknProject[]) => {
    latest.current = l;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveSkknProjects(l), 400);
  };
  const current = list.find((p) => p.id === id) ?? list[0] ?? null;
  const update = useCallback((fn: (p: SkknProject) => SkknProject) => {
    setList((l) => {
      const cur = l.find((p) => p.id === id) ?? l[0];
      if (!cur) return l;
      const next = l.map((p) => (p.id === cur.id ? { ...fn(p), updatedAt: Date.now() } : p));
      persist(next);
      return next;
    });
  }, [id]);
  const select = (pid: string) => {
    setId(pid);
    uiSet('skknCurrent', pid);
  };
  const create = (name: string, from?: SkknProject) => {
    const p = from ? { ...from, name, updatedAt: Date.now() } : createSkknProject(name);
    const next = [...latest.current, p];
    setList(next);
    persist(next);
    select(p.id);
  };
  const remove = async (pid: string, deleteFiles: boolean) => {
    const p = latest.current.find((x) => x.id === pid);
    if (p && deleteFiles) for (const d of p.docs) await deleteFile(d.fileId);
    let next = latest.current.filter((x) => x.id !== pid);
    if (!next.length) next = [createSkknProject('Sáng kiến của tôi')];
    setList(next);
    persist(next);
    select(next[0].id);
  };
  return { list, current, update, select, create, remove, loaded };
}
