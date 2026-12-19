import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import * as db from '../src/store/db';
import { exportAll, exportProjectBackup, importBackup, validateBackup, blobToBase64, base64ToBlob } from '../src/store/backup';
import { createSampleProject } from '../src/data/sampleProject';
import { BUILTIN_TEMPLATES, extractFields, fillTemplate, TEMPLATE_CATEGORIES } from '../src/data/templates';
import { fuzzyIncludes, normalize } from '../src/lib/text';

beforeEach(() => {
  (globalThis as { indexedDB: IDBFactory }).indexedDB = new IDBFactory();
  db._resetDBHandle();
});

describe('Lưu trữ IndexedDB', () => {
  it('lưu và đọc lại dự án (mô phỏng tải lại trang)', async () => {
    const p = createSampleProject();
    await db.saveProject(p);
    db._resetDBHandle(); // giống mở lại ứng dụng
    const got = await db.getProject(p.id);
    expect(got?.scenes).toHaveLength(10);
    expect(got?.characters[0].attrs.name).toBe('Cô Minh An');
  });
  it('phiên bản: lưu, liệt kê, khôi phục snapshot', async () => {
    const p = createSampleProject();
    await db.saveProject(p);
    await db.addVersion(p, 'Bản 1');
    p.name = 'Đã đổi tên';
    await db.saveProject(p);
    const vs = await db.listVersions(p.id);
    expect(vs).toHaveLength(1);
    expect(vs[0].snapshot.name).toBe('Ngày hội STEM (dự án mẫu)');
  });
  it('xóa dự án xóa luôn phiên bản và ảnh tham chiếu', async () => {
    const p = createSampleProject();
    const f = await db.putFile(new Blob(['abc'], { type: 'image/png' }), 'a.png');
    p.characters[0].refImages.push({ id: 'r1', fileId: f.id, kind: 'front' });
    await db.saveProject(p);
    await db.addVersion(p, 'v');
    await db.deleteProject(p.id);
    expect(await db.getProject(p.id)).toBeUndefined();
    expect(await db.listVersions(p.id)).toHaveLength(0);
    expect(await db.getFile(f.id)).toBeUndefined();
  });
  it('lịch sử & yêu thích; xóa lịch sử giữ mục yêu thích', async () => {
    await db.addHistory({ source: 'smart', title: 'A', kind: 'ready', content: 'x' });
    const b = await db.addHistory({ source: 'smart', title: 'B', kind: 'meta', content: 'y' });
    await db.updateHistory({ ...b, favorite: true, result: 'Kết quả AI' });
    await db.clearHistory(true);
    const all = await db.listHistory();
    expect(all).toHaveLength(1);
    expect(all[0].result).toBe('Kết quả AI');
  });
  it('kv bản nháp', async () => {
    await db.kvSet('draft:smart', { idea: 'Xin chào' });
    expect(await db.kvGet<{ idea: string }>('draft:smart')).toEqual({ idea: 'Xin chào' });
  });
});

describe('Sao lưu & khôi phục', () => {
  it('base64 khứ hồi giữ nguyên dữ liệu nhị phân', async () => {
    const bytes = new Uint8Array(70000).map((_, i) => i % 256);
    const b64 = await blobToBase64(new Blob([bytes]));
    const back = new Uint8Array(await base64ToBlob(b64, 'image/png').arrayBuffer());
    expect(back).toEqual(bytes);
  });
  it('xuất toàn bộ → xóa sạch → nhập lại khôi phục đầy đủ (kèm ảnh)', async () => {
    const p = createSampleProject();
    const f = await db.putFile(new Blob([new Uint8Array([1, 2, 3, 250])], { type: 'image/png' }), 'ref.png');
    p.characters[0].refImages.push({ id: 'r1', fileId: f.id, kind: 'front' });
    await db.saveProject(p);
    await db.addVersion(p, 'v1');
    await db.addHistory({ source: 'image', title: 'Ảnh', kind: 'ready', content: 'prompt', favorite: true });
    await db.saveTemplate({ ...BUILTIN_TEMPLATES[0], id: 'mine', custom: true, name: 'Mẫu riêng' });
    const backup = JSON.parse(JSON.stringify(await exportAll()));

    (globalThis as { indexedDB: IDBFactory }).indexedDB = new IDBFactory();
    db._resetDBHandle();
    expect(await db.listProjects()).toHaveLength(0);

    const sum = await importBackup(JSON.stringify(backup), 'replace');
    expect(sum).toMatchObject({ projects: 1, versions: 1, history: 1, templates: 1, files: 1 });
    const got = await db.getProject(p.id);
    expect(got?.scenes).toHaveLength(10);
    const file = await db.getFile(f.id);
    expect(new Uint8Array(await file!.blob.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3, 250]));
    expect((await db.listCustomTemplates())[0].name).toBe('Mẫu riêng');
  });
  it('sao lưu một dự án kèm ảnh; nhập khi trùng id tạo bản sao', async () => {
    const p = createSampleProject();
    const f = await db.putFile(new Blob(['img']), 'x.png');
    p.scenes[0].thumbnailFileId = f.id;
    await db.saveProject(p);
    const b = JSON.parse(JSON.stringify(await exportProjectBackup(p)));
    expect(b.files).toHaveLength(1);
    await importBackup(b);
    const all = await db.listProjects();
    expect(all).toHaveLength(2);
    expect(all.some((x) => x.name.includes('(bản nhập)'))).toBe(true);
  });
  it('từ chối tệp không hợp lệ với thông báo cụ thể', async () => {
    await expect(importBackup('{not json')).rejects.toThrow(/JSON không hợp lệ/);
    expect(validateBackup({ app: 'khac' }).ok).toBe(false);
    const r = validateBackup({ app: 'prompt-master-ai', format: 1, kind: 'full', projects: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/versions/);
  });
  it('chế độ gộp giữ dữ liệu hiện có', async () => {
    await db.addHistory({ source: 'x', title: 'Cũ', kind: 'ready', content: '1' });
    const backup = JSON.parse(JSON.stringify(await exportAll()));
    backup.history = [{ ...backup.history[0], id: 'h_new', title: 'Mới' }];
    await importBackup(backup, 'merge');
    expect((await db.listHistory()).map((h) => h.title).sort()).toEqual(['Cũ', 'Mới']);
  });
});

describe('Thư viện mẫu prompt', () => {
  it('có ít nhất 100 mẫu, không trùng tên/id/nội dung', () => {
    expect(BUILTIN_TEMPLATES.length).toBeGreaterThanOrEqual(100);
    expect(new Set(BUILTIN_TEMPLATES.map((t) => t.id)).size).toBe(BUILTIN_TEMPLATES.length);
    expect(new Set(BUILTIN_TEMPLATES.map((t) => normalize(t.content))).size).toBe(BUILTIN_TEMPLATES.length);
    expect(TEMPLATE_CATEGORIES.length).toBeGreaterThanOrEqual(12);
  });
  it('mỗi mẫu đủ: tên, mô tả, danh mục, từ khóa, nội dung, trường, ví dụ, nền tảng', () => {
    for (const t of BUILTIN_TEMPLATES) {
      expect(t.name && t.description && t.category && t.example).toBeTruthy();
      expect(t.keywords.length).toBeGreaterThan(0);
      expect(t.platforms.length).toBeGreaterThan(0);
      expect(t.fields.length, t.name).toBeGreaterThan(0);
      expect(t.content.length).toBeGreaterThan(150);
    }
  });
  it('điền trường và giữ chỗ trống dạng [Nhãn]', () => {
    const c = 'Môn {{mon:Môn học}} lớp {{lop:Lớp}} — {{mon}}';
    expect(extractFields(c)).toEqual([{ key: 'mon', label: 'Môn học' }, { key: 'lop', label: 'Lớp' }]);
    expect(fillTemplate(c, { mon: 'Hóa' })).toBe('Môn Hóa lớp [Lớp] — Hóa');
  });
  it('tìm kiếm không dấu', () => {
    const r = BUILTIN_TEMPLATES.filter((t) => fuzzyIncludes(`${t.name} ${t.keywords.join(' ')}`, 'cong van'));
    expect(r.some((t) => t.name === 'Soạn công văn hành chính')).toBe(true);
  });
});
