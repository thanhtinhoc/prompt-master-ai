import type { HistoryItem, Project, ProjectVersion, PromptTemplate, StoredFile } from '../types';
import { getDB, projectFileIds } from './db';
import { uid } from '../lib/text';

export const BACKUP_APP = 'prompt-master-ai';
export const BACKUP_FORMAT = 1;

interface SerializedFile extends Omit<StoredFile, 'blob'> {
  data: string; // base64
}

export interface FullBackup {
  app: typeof BACKUP_APP;
  format: number;
  kind: 'full';
  exportedAt: string;
  projects: Project[];
  versions: ProjectVersion[];
  history: HistoryItem[];
  templates: PromptTemplate[];
  kv: { key: string; value: unknown; updatedAt: number }[];
  files: SerializedFile[];
  settings?: Record<string, string>;
}

export interface ProjectBackup {
  app: typeof BACKUP_APP;
  format: number;
  kind: 'project';
  exportedAt: string;
  project: Project;
  versions: ProjectVersion[];
  files: SerializedFile[];
}

export async function blobToBase64(b: Blob): Promise<string> {
  const buf = new Uint8Array(await b.arrayBuffer());
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) bin += String.fromCharCode(...buf.subarray(i, i + CH));
  return btoa(bin);
}

export function base64ToBlob(data: string, type: string): Blob {
  const bin = atob(data);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type });
}

async function serializeFile(f: StoredFile): Promise<SerializedFile> {
  const { blob, ...rest } = f;
  return { ...rest, data: await blobToBase64(blob) };
}

function readSettings(): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof localStorage === 'undefined') return out;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith('pm.')) out[k] = localStorage.getItem(k) ?? '';
  }
  return out;
}

export async function exportAll(): Promise<FullBackup> {
  const db = await getDB();
  const files = await db.getAll('files');
  return {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    kind: 'full',
    exportedAt: new Date().toISOString(),
    projects: await db.getAll('projects'),
    versions: await db.getAll('versions'),
    history: await db.getAll('history'),
    templates: await db.getAll('templates'),
    kv: await db.getAll('kv'),
    files: await Promise.all(files.map(serializeFile)),
    settings: readSettings(),
  };
}

export async function exportProjectBackup(p: Project): Promise<ProjectBackup> {
  const db = await getDB();
  const ids = projectFileIds(p);
  const files = (await Promise.all(ids.map((id) => db.get('files', id)))).filter(Boolean) as StoredFile[];
  const versions = await db.getAllFromIndex('versions', 'projectId', p.id);
  return { app: BACKUP_APP, format: BACKUP_FORMAT, kind: 'project', exportedAt: new Date().toISOString(), project: p, versions, files: await Promise.all(files.map(serializeFile)) };
}

export interface ImportSummary {
  projects: number;
  versions: number;
  history: number;
  templates: number;
  files: number;
  kv: number;
}

export function validateBackup(data: unknown): { ok: true; value: FullBackup | ProjectBackup } | { ok: false; error: string } {
  if (!data || typeof data !== 'object') return { ok: false, error: 'Tệp không phải JSON object.' };
  const d = data as Record<string, unknown>;
  if (d.app !== BACKUP_APP) return { ok: false, error: 'Tệp không phải bản sao lưu của Prompt Master AI (thiếu trường "app").' };
  if (typeof d.format !== 'number' || d.format > BACKUP_FORMAT) return { ok: false, error: `Định dạng sao lưu không được hỗ trợ (format=${String(d.format)}).` };
  if (d.kind === 'project') {
    const p = d.project as Project;
    if (!p || typeof p.id !== 'string' || !Array.isArray(p.scenes) || !Array.isArray(p.characters)) return { ok: false, error: 'Dữ liệu dự án không hợp lệ (thiếu id/scenes/characters).' };
    return { ok: true, value: d as unknown as ProjectBackup };
  }
  if (d.kind === 'full') {
    for (const k of ['projects', 'versions', 'history', 'templates', 'kv', 'files']) if (!Array.isArray(d[k])) return { ok: false, error: `Thiếu mảng "${k}".` };
    for (const [i, p] of (d.projects as Project[]).entries()) if (!p?.id || !Array.isArray(p.scenes)) return { ok: false, error: `projects[${i}] không hợp lệ.` };
    return { ok: true, value: d as unknown as FullBackup };
  }
  return { ok: false, error: 'Thiếu hoặc sai trường "kind" (full/project).' };
}

/**
 * Nhập dữ liệu sao lưu.
 * - mode 'merge': giữ dữ liệu hiện có, ghi đè bản ghi cùng id.
 * - mode 'replace': xóa toàn bộ dữ liệu rồi nhập.
 */
export async function importBackup(raw: string | unknown, mode: 'merge' | 'replace' = 'merge'): Promise<ImportSummary> {
  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch (e) {
      throw new Error(`Tệp JSON không hợp lệ: ${(e as Error).message}`);
    }
  }
  const v = validateBackup(data);
  if (!v.ok) throw new Error(v.error);
  const db = await getDB();
  const sum: ImportSummary = { projects: 0, versions: 0, history: 0, templates: 0, files: 0, kv: 0 };
  const b = v.value;

  if (b.kind === 'project') {
    const existing = await db.get('projects', b.project.id);
    const project = existing ? { ...b.project, id: uid('p_'), name: `${b.project.name} (bản nhập)` } : b.project;
    const tx = db.transaction(['projects', 'versions', 'files'], 'readwrite');
    await tx.objectStore('projects').put(project);
    sum.projects = 1;
    for (const ver of b.versions) {
      await tx.objectStore('versions').put(existing ? { ...ver, id: uid('v_'), projectId: project.id } : ver);
      sum.versions++;
    }
    for (const f of b.files) {
      await tx.objectStore('files').put({ id: f.id, name: f.name, type: f.type, size: f.size, createdAt: f.createdAt, blob: base64ToBlob(f.data, f.type) });
      sum.files++;
    }
    await tx.done;
    return sum;
  }

  const stores = ['projects', 'versions', 'files', 'history', 'templates', 'kv'] as const;
  const tx = db.transaction([...stores], 'readwrite');
  if (mode === 'replace') for (const s of stores) await tx.objectStore(s).clear();
  for (const p of b.projects) { await tx.objectStore('projects').put(p); sum.projects++; }
  for (const x of b.versions) { await tx.objectStore('versions').put(x); sum.versions++; }
  for (const x of b.history) { await tx.objectStore('history').put(x); sum.history++; }
  for (const x of b.templates) { await tx.objectStore('templates').put(x); sum.templates++; }
  for (const x of b.kv) { await tx.objectStore('kv').put(x); sum.kv++; }
  for (const f of b.files) {
    await tx.objectStore('files').put({ id: f.id, name: f.name, type: f.type, size: f.size, createdAt: f.createdAt, blob: base64ToBlob(f.data, f.type) });
    sum.files++;
  }
  await tx.done;
  if (b.settings && typeof localStorage !== 'undefined') for (const [k, val] of Object.entries(b.settings)) if (k.startsWith('pm.')) localStorage.setItem(k, val);
  return sum;
}
