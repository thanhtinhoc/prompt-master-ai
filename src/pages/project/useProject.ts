import { useCallback, useEffect, useRef, useState } from 'react';
import { getProject, listProjects, saveProject } from '../../store/db';
import { uiGet, uiSet } from '../../store/settings';
import { uid } from '../../lib/text';
import type { Project } from '../../types';

export function createProject(name = 'Dự án mới'): Project {
  const now = Date.now();
  return { id: uid('p_'), name, description: '', kind: 'video', createdAt: now, updatedAt: now, targetDuration: 0, aspectRatio: '16:9', videoPlatform: 'veo', imagePlatform: 'chatgpt_images', promptLanguage: 'vi', characters: [], entities: [], scenes: [] };
}

export function setCurrentProject(id: string) {
  uiSet('currentProject', id);
}
export function currentProjectId(): string {
  return uiGet('currentProject', '');
}

/** Dự án đang mở: tự lưu (500ms) vào IndexedDB sau mỗi thay đổi */
export function useProject() {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [all, setAll] = useState<Project[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<Project | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listProjects();
    setAll(list);
    let id = currentProjectId();
    if (!list.some((p) => p.id === id)) id = list[0]?.id ?? '';
    setProject(id ? ((await getProject(id)) ?? null) : null);
    if (id) setCurrentProject(id);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
    return () => {
      window.clearTimeout(timer.current);
      if (pending.current) saveProject(pending.current);
    };
  }, [load]);

  const update = useCallback((fn: (p: Project) => Project) => {
    setProject((prev) => {
      if (!prev) return prev;
      const next = { ...fn(prev), updatedAt: Date.now() };
      pending.current = next;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (pending.current) saveProject(pending.current);
        pending.current = null;
      }, 500);
      return next;
    });
  }, []);

  const select = useCallback(async (id: string) => {
    if (pending.current) await saveProject(pending.current);
    pending.current = null;
    setCurrentProject(id);
    await load();
  }, [load]);

  return { project, update, loading, all, select, reload: load };
}
