import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { HistoryItem, Project, ProjectVersion, PromptTemplate, StoredFile } from '../types';
import { uid } from '../lib/text';

interface PMDB extends DBSchema {
  projects: { key: string; value: Project; indexes: { updatedAt: number } };
  versions: { key: string; value: ProjectVersion; indexes: { projectId: string } };
  files: { key: string; value: StoredFile };
  history: { key: string; value: HistoryItem; indexes: { createdAt: number } };
  templates: { key: string; value: PromptTemplate };
  kv: { key: string; value: { key: string; value: unknown; updatedAt: number } };
}

const DB_NAME = 'prompt-master-ai';
const DB_VERSION = 1;
let dbp: Promise<IDBPDatabase<PMDB>> | null = null;

export function getDB() {
  if (!dbp) {
    dbp = openDB<PMDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const p = db.createObjectStore('projects', { keyPath: 'id' });
        p.createIndex('updatedAt', 'updatedAt');
        const v = db.createObjectStore('versions', { keyPath: 'id' });
        v.createIndex('projectId', 'projectId');
        db.createObjectStore('files', { keyPath: 'id' });
        const h = db.createObjectStore('history', { keyPath: 'id' });
        h.createIndex('createdAt', 'createdAt');
        db.createObjectStore('templates', { keyPath: 'id' });
        db.createObjectStore('kv', { keyPath: 'key' });
      },
    });
  }
  return dbp;
}

/** Chỉ dùng trong kiểm thử */
export function _resetDBHandle() {
  dbp = null;
}

// ===== Dự án =====
export async function listProjects(): Promise<Project[]> {
  const all = await (await getDB()).getAll('projects');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}
export async function getProject(id: string) {
  return (await getDB()).get('projects', id);
}
export async function saveProject(p: Project) {
  const v = { ...p, updatedAt: Date.now() };
  await (await getDB()).put('projects', v);
  return v;
}
export async function deleteProject(id: string) {
  const db = await getDB();
  const p = await db.get('projects', id);
  const tx = db.transaction(['projects', 'versions', 'files'], 'readwrite');
  await tx.objectStore('projects').delete(id);
  const vs = await tx.objectStore('versions').index('projectId').getAllKeys(id);
  for (const k of vs) await tx.objectStore('versions').delete(k);
  if (p) for (const fid of projectFileIds(p)) await tx.objectStore('files').delete(fid);
  await tx.done;
}

export function projectFileIds(p: Project): string[] {
  const ids = new Set<string>();
  for (const c of p.characters) for (const r of c.refImages) ids.add(r.fileId);
  for (const e of p.entities) for (const r of e.refImages) ids.add(r.fileId);
  for (const s of p.scenes) if (s.thumbnailFileId) ids.add(s.thumbnailFileId);
  return [...ids];
}

// ===== Phiên bản =====
export async function addVersion(p: Project, label: string) {
  const v: ProjectVersion = { id: uid('v_'), projectId: p.id, createdAt: Date.now(), label, snapshot: structuredClone(p) };
  await (await getDB()).put('versions', v);
  return v;
}
export async function listVersions(projectId: string) {
  const all = await (await getDB()).getAllFromIndex('versions', 'projectId', projectId);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}
export async function deleteVersion(id: string) {
  await (await getDB()).delete('versions', id);
}

// ===== Tệp (ảnh tham chiếu) =====
export async function putFile(file: Blob, name: string): Promise<StoredFile> {
  const f: StoredFile = { id: uid('f_'), name, type: file.type || 'application/octet-stream', size: file.size, createdAt: Date.now(), blob: file };
  await (await getDB()).put('files', f);
  return f;
}
export async function getFile(id: string) {
  return (await getDB()).get('files', id);
}
export async function deleteFile(id: string) {
  await (await getDB()).delete('files', id);
}
export async function listFiles() {
  return (await getDB()).getAll('files');
}

// ===== Lịch sử =====
export async function addHistory(item: Omit<HistoryItem, 'id' | 'createdAt' | 'updatedAt' | 'favorite'> & Partial<HistoryItem>) {
  const now = Date.now();
  const h: HistoryItem = { favorite: false, ...item, id: item.id ?? uid('h_'), createdAt: item.createdAt ?? now, updatedAt: now } as HistoryItem;
  await (await getDB()).put('history', h);
  return h;
}
export async function updateHistory(h: HistoryItem) {
  await (await getDB()).put('history', { ...h, updatedAt: Date.now() });
}
export async function listHistory() {
  const all = await (await getDB()).getAll('history');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}
export async function deleteHistory(id: string) {
  await (await getDB()).delete('history', id);
}
export async function clearHistory(keepFavorites = true) {
  const db = await getDB();
  const all = await db.getAll('history');
  const tx = db.transaction('history', 'readwrite');
  for (const h of all) if (!(keepFavorites && h.favorite)) await tx.store.delete(h.id);
  await tx.done;
}

// ===== Mẫu cá nhân =====
export async function listCustomTemplates() {
  return (await getDB()).getAll('templates');
}
export async function saveTemplate(t: PromptTemplate) {
  await (await getDB()).put('templates', t);
}
export async function deleteTemplate(id: string) {
  await (await getDB()).delete('templates', id);
}

// ===== Khóa – giá trị (bản nháp, mẫu yêu thích…) =====
export async function kvGet<T>(key: string): Promise<T | undefined> {
  return (await (await getDB()).get('kv', key))?.value as T | undefined;
}
export async function kvSet(key: string, value: unknown) {
  await (await getDB()).put('kv', { key, value, updatedAt: Date.now() });
}
export async function kvAll() {
  return (await getDB()).getAll('kv');
}

/** Xóa toàn bộ dữ liệu của ứng dụng trên thiết bị */
export async function clearAllData() {
  const db = await getDB();
  const stores = ['projects', 'versions', 'files', 'history', 'templates', 'kv'] as const;
  const tx = db.transaction([...stores], 'readwrite');
  for (const s of stores) await tx.objectStore(s).clear();
  await tx.done;
  if (typeof localStorage !== 'undefined') {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith('pm.')) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  }
}
