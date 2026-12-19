import { useEffect, useState } from 'react';
import { Clapperboard, CopyPlus, FileDown, FolderKanban, History, Plus, RotateCcw, Save, Trash2, Upload, Users } from 'lucide-react';
import { createSampleProject } from '../../data/sampleProject';
import { characterBibleText } from '../../consistency/character';
import { storyboardScript, totalDuration } from '../../consistency/scenePrompt';
import { exportJson, exportText, type ExportFormat } from '../../lib/exporters';
import { navigate } from '../../lib/router';
import { formatDate, formatDuration, uid } from '../../lib/text';
import { addVersion, deleteProject, deleteVersion, listProjects, listVersions, saveProject } from '../../store/db';
import { exportProjectBackup, importBackup } from '../../store/backup';
import type { Project, ProjectVersion } from '../../types';
import { confirmDialog } from '../../ui/confirm';
import { FileButton } from '../../ui/FileButton';
import { Badge, Button, Card, EmptyState, IconButton, Modal, Notice, PageHeader, TextInput } from '../../ui/kit';
import { toast } from '../../ui/toast';
import { createProject, setCurrentProject } from './useProject';

export default function ProjectsPage() {
  const [list, setList] = useState<Project[]>([]);
  const [versionsOf, setVersionsOf] = useState<Project | null>(null);
  const [versions, setVersions] = useState<ProjectVersion[]>([]);
  const [label, setLabel] = useState('');
  const reload = () => listProjects().then((l) => setList(l.sort((a, b) => b.updatedAt - a.updatedAt)));
  useEffect(() => {
    reload();
  }, []);
  const open = (p: Project, to: 'storyboard' | 'characters') => {
    setCurrentProject(p.id);
    navigate(to);
  };
  const create = async (sample: boolean) => {
    const p = sample ? { ...createSampleProject(), id: list.some((x) => x.id === 'sample_project_stem') ? uid('p_') : 'sample_project_stem' } : createProject();
    await saveProject(p);
    await reload();
    toast(sample ? 'Đã tạo dự án mẫu "Ngày hội STEM" (3 nhân vật, 10 cảnh).' : 'Đã tạo dự án mới.');
  };
  const dup = async (p: Project) => {
    await saveProject({ ...structuredClone(p), id: uid('p_'), name: `${p.name} (bản sao)`, createdAt: Date.now(), updatedAt: Date.now() });
    await reload();
    toast('Đã nhân bản dự án.');
  };
  const del = async (p: Project) => {
    if (!(await confirmDialog(`Xóa vĩnh viễn dự án "${p.name}" cùng các phiên bản và ảnh tham chiếu?\nNên xuất bản sao lưu dự án trước khi xóa.`, { confirmLabel: 'Xóa dự án' }))) return;
    await deleteProject(p.id);
    await reload();
    toast('Đã xóa dự án.');
  };
  const showVersions = async (p: Project) => {
    setVersionsOf(p);
    setVersions(await listVersions(p.id));
  };
  const saveVer = async () => {
    if (!versionsOf) return;
    await addVersion(versionsOf, label.trim() || `Phiên bản ${formatDate(Date.now())}`);
    setLabel('');
    setVersions(await listVersions(versionsOf.id));
    toast('Đã lưu phiên bản.');
  };
  const restore = async (v: ProjectVersion) => {
    if (!versionsOf) return;
    if (!(await confirmDialog(`Khôi phục dự án về phiên bản "${v.label}"? Trạng thái hiện tại sẽ được tự lưu thành một phiên bản trước khi khôi phục.`, { confirmLabel: 'Khôi phục', danger: false }))) return;
    await addVersion(versionsOf, `Tự lưu trước khi khôi phục (${formatDate(Date.now())})`);
    await saveProject({ ...structuredClone(v.snapshot), updatedAt: Date.now() });
    await reload();
    setVersionsOf(null);
    toast('Đã khôi phục phiên bản.');
  };
  const exportScript = (p: Project, f: ExportFormat) => exportText(f, storyboardScript(p), `Kich ban - ${p.name}`).then(() => toast(`Đã xuất kịch bản ${f.toUpperCase()}.`));
  const importProject = async (files: File[]) => {
    try {
      const s = await importBackup(await files[0].text(), 'merge');
      await reload();
      toast(`Đã nhập ${s.projects} dự án, ${s.files} ảnh, ${s.versions} phiên bản.`);
    } catch (e) {
      toast((e as Error).message, 'err', 8000);
    }
  };

  return (
    <>
      <PageHeader
        icon={<FolderKanban size={20} />}
        title="Dự án của tôi"
        description="Dự án lưu trên thiết bị này (IndexedDB). Xóa dữ liệu trình duyệt sẽ mất dự án — hãy xuất bản sao lưu định kỳ."
        actions={
          <>
            <Button variant="primary" icon={<Plus size={15} />} onClick={() => create(false)}>Dự án mới</Button>
            <Button onClick={() => create(true)}>Tạo dự án mẫu</Button>
            <FileButton accept=".json,application/json" icon={<Upload size={15} />} onFiles={importProject}>Nhập dự án</FileButton>
          </>
        }
      />
      {list.length === 0 ? (
        <EmptyState icon={<FolderKanban size={28} />} title="Chưa có dự án">Tạo dự án mới hoặc mở dự án mẫu video 10 cảnh với 3 nhân vật nhất quán.</EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((p) => (
            <Card key={p.id} title={p.name} subtitle={`Cập nhật ${formatDate(p.updatedAt)}`} actions={<div className="flex"><IconButton label="Nhân bản" onClick={() => dup(p)}><CopyPlus size={15} /></IconButton><IconButton label="Xóa dự án" onClick={() => del(p)}><Trash2 size={15} /></IconButton></div>}>
              <div className="mb-3 flex flex-wrap gap-1.5">
                <Badge tone="primary">{p.characters.length} nhân vật</Badge>
                <Badge>{p.entities.length} hồ sơ khác</Badge>
                <Badge>{p.scenes.length} cảnh</Badge>
                <Badge tone="accent">{formatDuration(totalDuration(p))}</Badge>
              </div>
              {p.description && <p className="mb-3 line-clamp-2 text-xs text-muted">{p.description}</p>}
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="primary" icon={<Clapperboard size={13} />} onClick={() => open(p, 'storyboard')}>Phân cảnh</Button>
                <Button size="sm" icon={<Users size={13} />} onClick={() => open(p, 'characters')}>Nhân vật</Button>
                <Button size="sm" icon={<History size={13} />} onClick={() => showVersions(p)}>Phiên bản</Button>
                <Button size="sm" icon={<Save size={13} />} onClick={async () => { exportJson(await exportProjectBackup(p), `Du an - ${p.name}`); toast('Đã xuất sao lưu dự án (gồm ảnh tham chiếu).'); }}>Sao lưu</Button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1 text-xs text-muted">
                <FileDown size={13} /> Kịch bản:
                {(['txt', 'md', 'docx', 'pdf'] as ExportFormat[]).map((f) => <Button key={f} size="sm" variant="ghost" onClick={() => exportScript(p, f)}>{f.toUpperCase()}</Button>)}
                <Button size="sm" variant="ghost" onClick={() => exportText('docx', p.characters.map(characterBibleText).join('\n\n'), `Ho so nhan vat - ${p.name}`)}>Hồ sơ NV</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={!!versionsOf} onClose={() => setVersionsOf(null)} title={`Phiên bản – ${versionsOf?.name ?? ''}`} wide>
        <div className="mb-3 flex gap-2">
          <TextInput value={label} onChange={setLabel} placeholder="Tên phiên bản (tùy chọn)" />
          <Button variant="primary" icon={<Save size={14} />} onClick={saveVer}>Lưu phiên bản hiện tại</Button>
        </div>
        {versions.length === 0 ? <Notice>Chưa có phiên bản nào.</Notice> : (
          <ul className="space-y-2">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm">
                <div className="flex-1"><div className="font-medium">{v.label}</div><div className="text-xs text-muted">{formatDate(v.createdAt)} • {v.snapshot.scenes.length} cảnh • {v.snapshot.characters.length} nhân vật</div></div>
                <Button size="sm" icon={<RotateCcw size={13} />} onClick={() => restore(v)}>Khôi phục</Button>
                <IconButton label="Xóa phiên bản" onClick={async () => { if (await confirmDialog(`Xóa phiên bản "${v.label}"?`)) { await deleteVersion(v.id); setVersions(await listVersions(v.projectId)); } }}><Trash2 size={14} /></IconButton>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
