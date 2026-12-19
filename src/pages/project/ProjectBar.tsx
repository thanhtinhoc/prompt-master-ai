import { FolderKanban, Plus } from 'lucide-react';
import { saveProject } from '../../store/db';
import { createSampleProject } from '../../data/sampleProject';
import { navigate } from '../../lib/router';
import type { Project } from '../../types';
import { Button, EmptyState, Select } from '../../ui/kit';
import { toast } from '../../ui/toast';
import { createProject } from './useProject';

export function ProjectBar({ project, all, select }: { project: Project | null; all: Project[]; select: (id: string) => void }) {
  const create = async () => {
    const p = createProject();
    await saveProject(p);
    await select(p.id);
    toast('Đã tạo dự án mới.');
  };
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2">
      <FolderKanban size={16} className="text-primary" />
      <span className="text-xs text-muted">Dự án:</span>
      <Select aria-label="Chọn dự án" className="h-8 max-w-xs py-1" value={project?.id ?? ''} onChange={(id) => select(id)} options={all.map((p) => ({ value: p.id, label: p.name }))} placeholder={all.length ? undefined : '— Chưa có dự án —'} />
      <Button size="sm" icon={<Plus size={14} />} onClick={create}>Dự án mới</Button>
      <Button size="sm" variant="ghost" onClick={() => navigate('projects')}>Quản lý dự án</Button>
    </div>
  );
}

export function NoProject({ select }: { select: (id: string) => void }) {
  return (
    <EmptyState
      icon={<FolderKanban size={28} />}
      title="Chưa có dự án nào"
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="primary" onClick={async () => { const p = createProject(); await saveProject(p); select(p.id); }}>Tạo dự án mới</Button>
          <Button onClick={async () => { const p = createSampleProject(); await saveProject(p); select(p.id); toast('Đã mở dự án mẫu "Ngày hội STEM".'); }}>Mở dự án mẫu 10 cảnh</Button>
        </div>
      }
    >
      Dự án lưu hồ sơ nhân vật, bối cảnh, đạo cụ và các phân cảnh để mọi câu lệnh giữ nhân vật đồng nhất.
    </EmptyState>
  );
}
