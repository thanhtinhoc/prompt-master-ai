import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, Clapperboard, Copy, CopyPlus, FileDown, FileJson, GripVertical, Plus, Settings2, Trash2 } from 'lucide-react';
import { checkContinuity, issuesForScene, activeIssueCount, type ContinuityIssue } from '../../consistency/continuity';
import { createScene } from '../../consistency/character';
import { buildSceneImagePrompt, buildSceneVideoPrompt, storyboardScript, totalDuration } from '../../consistency/scenePrompt';
import { parseStoryboardJson, storyboardMetaPrompt, type ImportResult } from '../../consistency/storyboardJson';
import { loadPlatformConfig } from '../../engine/platforms';
import { exportText } from '../../lib/exporters';
import { formatDuration, uid } from '../../lib/text';
import type { Scene } from '../../types';
import { confirmDialog } from '../../ui/confirm';
import { Badge, Button, Card, Field, Grid, IconButton, Modal, Notice, PageHeader, Select, Tabs, TextArea, TextInput, cx } from '../../ui/kit';
import { PlatformBar } from '../../ui/PromptPanel';
import { copyOnly } from '../../ui/share';
import { toast } from '../../ui/toast';
import { NoProject, ProjectBar } from './ProjectBar';
import { SceneEditor } from './SceneEditor';
import { useProject } from './useProject';

function IssueItem({ i, onAck }: { i: ContinuityIssue; onAck?: () => void }) {
  return (
    <div className={cx('rounded-lg border px-2.5 py-2 text-xs', i.acknowledged ? 'border-line opacity-60' : i.severity === 'error' ? 'border-err/40 bg-err/5' : i.severity === 'warning' ? 'border-warn/40 bg-warn/5' : 'border-line')}>
      <div className="flex items-start gap-1.5">
        {i.acknowledged ? <CheckCircle2 size={13} className="mt-0.5 text-ok" /> : <AlertTriangle size={13} className={cx('mt-0.5', i.severity === 'error' ? 'text-err' : i.severity === 'warning' ? 'text-warn' : 'text-muted')} />}
        <div className="flex-1">
          <div className="font-medium">{i.message}</div>
          <div className="text-muted">{i.hint}</div>
          {i.acknowledged && <div className="text-ok">Đã xác nhận là thay đổi có chủ đích.</div>}
        </div>
        {onAck && !i.acknowledged && i.severity === 'warning' && !i.code.startsWith('lock:') && <Button size="sm" variant="ghost" onClick={onAck}>Có chủ đích</Button>}
      </div>
    </div>
  );
}

export default function StoryboardPage() {
  const { project: p, update, all, select, loading } = useProject();
  const cfg = useMemo(() => loadPlatformConfig(), []);
  const [selId, setSelId] = useState('');
  const [view, setView] = useState<'edit' | 'video' | 'image'>('edit');
  const [drag, setDrag] = useState<number | null>(null);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonIdea, setJsonIdea] = useState('');
  const [jsonCount, setJsonCount] = useState(6);
  const [jsonText, setJsonText] = useState('');
  const [jsonRes, setJsonRes] = useState<ImportResult | null>(null);
  const [jsonMode, setJsonMode] = useState<'append' | 'replace'>('append');
  const issues = useMemo(() => (p ? checkContinuity(p) : []), [p]);
  if (loading) return null;
  if (!p) return (<><PageHeader icon={<Clapperboard size={20} />} title="Quản lý phân cảnh" /><NoProject select={select} /></>);

  const platform = cfg.video.find((v) => v.id === p.videoPlatform) ?? cfg.video[0];
  const scene = p.scenes.find((s) => s.id === selId) ?? p.scenes[0];
  const setScene = (s: Scene) => update((x) => ({ ...x, scenes: x.scenes.map((y) => (y.id === s.id ? s : y)) }));
  const move = (from: number, to: number) => update((x) => {
    if (to < 0 || to >= x.scenes.length) return x;
    const arr = [...x.scenes];
    const [it] = arr.splice(from, 1);
    arr.splice(to, 0, it);
    return { ...x, scenes: arr };
  });
  const add = () => {
    const prev = p.scenes[p.scenes.length - 1];
    const s = createScene({ title: `Cảnh ${p.scenes.length + 1}`, duration: prev?.duration ?? 8, locationId: prev?.locationId, cast: prev ? prev.cast.map((c) => ({ characterId: c.characterId })) : [], startState: prev ? structuredClone(prev.endState) : undefined });
    update((x) => ({ ...x, scenes: [...x.scenes, s] }));
    setSelId(s.id);
  };
  const dup = (s: Scene) => {
    const c: Scene = { ...structuredClone(s), id: uid('s_'), title: `${s.title} (bản sao)`, overrides: s.overrides.map((o) => ({ ...o, id: uid('ov_') })), dialogue: s.dialogue.map((d) => ({ ...d, id: uid('dl_') })) };
    update((x) => ({ ...x, scenes: [...x.scenes.slice(0, x.scenes.indexOf(s) + 1), c, ...x.scenes.slice(x.scenes.indexOf(s) + 1)] }));
    setSelId(c.id);
  };
  const del = async (s: Scene) => {
    if (!(await confirmDialog(`Xóa cảnh "${s.title || 'không tên'}"?`, { confirmLabel: 'Xóa cảnh' }))) return;
    update((x) => ({ ...x, scenes: x.scenes.filter((y) => y.id !== s.id) }));
  };
  const ack = (i: ContinuityIssue) => {
    if (!i.sceneId) return;
    update((x) => ({ ...x, scenes: x.scenes.map((s) => (s.id === i.sceneId ? { ...s, acknowledged: [...new Set([...s.acknowledged, i.code])] } : s)) }));
  };
  const total = totalDuration(p);
  const allVideo = p.scenes.map((s) => buildSceneVideoPrompt(p, s, { platform })).join(`\n\n${'='.repeat(40)}\n\n`);
  const active = activeIssueCount(issues);
  const projIssues = issues.filter((i) => !i.sceneId);
  const metaJson = storyboardMetaPrompt(p, jsonIdea, jsonCount, p.targetDuration || jsonCount * 8);
  const applyJson = () => {
    if (!jsonRes?.ok) return;
    update((x) => ({ ...x, entities: [...x.entities, ...jsonRes.newEntities], scenes: jsonMode === 'replace' ? jsonRes.scenes : [...x.scenes, ...jsonRes.scenes] }));
    toast(`Đã nhập ${jsonRes.scenes.length} cảnh${jsonRes.newEntities.length ? ` và ${jsonRes.newEntities.length} hồ sơ mới` : ''}.`);
    setJsonOpen(false);
    setJsonText('');
    setJsonRes(null);
  };

  return (
    <>
      <PageHeader
        icon={<Clapperboard size={20} />}
        title="Quản lý phân cảnh"
        description="Mỗi câu lệnh cảnh chèn đầy đủ mô tả cố định của nhân vật — không dùng cách viết “giống cảnh trước”."
        actions={
          <>
            <Button size="sm" icon={<FileJson size={14} />} onClick={() => setJsonOpen(true)}>Chia cảnh bằng AI (JSON)</Button>
            <Button size="sm" icon={<Copy size={14} />} onClick={() => copyOnly(allVideo, `Đã sao chép ${p.scenes.length} câu lệnh cảnh.`)}>Sao chép tất cả</Button>
            <Button size="sm" icon={<FileDown size={14} />} onClick={() => exportText('docx', storyboardScript(p, { platform }), `Kich ban phan canh - ${p.name}`).then(() => toast('Đã xuất kịch bản (DOCX).'))}>Xuất kịch bản</Button>
          </>
        }
      />
      <ProjectBar project={p} all={all} select={select} />
      <Card title="Thiết lập dự án" icon={<Settings2 size={16} />} collapsible defaultOpen={false} className="mb-4">
        <Grid cols={3}>
          <Field label="Tên dự án"><TextInput value={p.name} onChange={(name) => update((x) => ({ ...x, name }))} /></Field>
          <Field label="Tổng thời lượng mục tiêu (giây)"><TextInput type="number" value={p.targetDuration ?? 0} onChange={(v) => update((x) => ({ ...x, targetDuration: Number(v) || 0 }))} /></Field>
          <Field label="Tỉ lệ khung hình"><Select value={p.aspectRatio} onChange={(aspectRatio) => update((x) => ({ ...x, aspectRatio }))} options={['16:9', '9:16', '1:1', '4:3', '21:9']} /></Field>
          <Field label="Nền tảng video"><Select value={p.videoPlatform} onChange={(videoPlatform) => update((x) => ({ ...x, videoPlatform }))} options={cfg.video.map((v) => ({ value: v.id, label: v.name }))} /></Field>
          <Field label="Ngôn ngữ câu lệnh"><Select value={p.promptLanguage} onChange={(promptLanguage) => update((x) => ({ ...x, promptLanguage }))} options={[{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'Tiếng Anh' }]} /></Field>
          <Field label="Mô tả"><TextInput value={p.description} onChange={(description) => update((x) => ({ ...x, description }))} /></Field>
        </Grid>
      </Card>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <Badge tone="primary">{p.scenes.length} cảnh</Badge>
        <Badge tone={p.targetDuration && p.targetDuration !== total ? 'warn' : 'ok'}>Tổng {formatDuration(total)}{p.targetDuration ? ` / mục tiêu ${formatDuration(p.targetDuration)}` : ''}</Badge>
        <Badge tone={active ? 'warn' : 'ok'}>{active ? `${active} cảnh báo liên tục cần xử lý` : 'Không có cảnh báo liên tục'}</Badge>
        <span className="text-muted">Nền tảng: {platform.name} ({platform.clipSeconds}/clip)</span>
      </div>
      {projIssues.length > 0 && <div className="mb-4 space-y-1.5">{projIssues.map((i) => <IssueItem key={i.code} i={i} />)}</div>}
      <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-2">
          {p.scenes.map((s, idx) => {
            const si = issuesForScene(issues, s.id).filter((i) => !i.acknowledged && i.severity !== 'info');
            return (
              <div
                key={s.id}
                draggable
                onDragStart={() => setDrag(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (drag !== null && drag !== idx) move(drag, idx); setDrag(null); }}
                className={cx('group flex items-center gap-2 rounded-lg border bg-panel px-2 py-2 text-sm', s.id === scene?.id ? 'border-primary' : 'border-line', drag === idx && 'opacity-50')}
              >
                <GripVertical size={14} className="cursor-grab text-muted" aria-hidden />
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setSelId(s.id)}>
                  <span className="block truncate font-medium">{String(idx + 1).padStart(2, '0')}. {s.title || 'Cảnh chưa đặt tên'}</span>
                  <span className="text-[11px] text-muted">{s.duration}s • {s.cast.map((c) => p.characters.find((x) => x.id === c.characterId)?.code).filter(Boolean).join(', ') || 'không nhân vật'}</span>
                </button>
                {si.length > 0 && <Badge tone={si.some((i) => i.severity === 'error') ? 'err' : 'warn'}>{si.length}</Badge>}
                <div className="flex flex-col">
                  <IconButton label="Lên" className="h-5 w-6" onClick={() => move(idx, idx - 1)}><ArrowUp size={12} /></IconButton>
                  <IconButton label="Xuống" className="h-5 w-6" onClick={() => move(idx, idx + 1)}><ArrowDown size={12} /></IconButton>
                </div>
              </div>
            );
          })}
          <Button className="w-full" icon={<Plus size={15} />} onClick={add}>Thêm cảnh</Button>
        </div>
        {scene ? (
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Tabs className="flex-1" tabs={[{ id: 'edit', label: 'Chỉnh sửa cảnh' }, { id: 'video', label: 'Prompt video' }, { id: 'image', label: 'Prompt ảnh khung đầu' }]} value={view} onChange={setView} />
              <IconButton label="Nhân bản cảnh" onClick={() => dup(scene)}><CopyPlus size={16} /></IconButton>
              <IconButton label="Xóa cảnh" onClick={() => del(scene)}><Trash2 size={16} /></IconButton>
            </div>
            {issuesForScene(issues, scene.id).length > 0 && <div className="space-y-1.5">{issuesForScene(issues, scene.id).map((i) => <IssueItem key={i.code} i={i} onAck={() => ack(i)} />)}</div>}
            {view === 'edit' ? (
              <Card><SceneEditor p={p} scene={scene} onChange={setScene} /></Card>
            ) : (
              <Card title={view === 'video' ? `Prompt video – ${platform.name}` : 'Prompt ảnh khung hình đầu'} subtitle="Tạo cục bộ từ hồ sơ nhân vật và dữ liệu cảnh">
                <pre className="prompt-view max-h-[55vh] overflow-auto rounded-lg bg-panel2 p-3">{view === 'video' ? buildSceneVideoPrompt(p, scene, { platform }) : buildSceneImagePrompt(p, scene)}</pre>
                <div className="mt-3"><PlatformBar text={view === 'video' ? buildSceneVideoPrompt(p, scene, { platform }) : buildSceneImagePrompt(p, scene)} compact /></div>
              </Card>
            )}
          </div>
        ) : (
          <Notice title="Chưa có cảnh nào">Thêm cảnh thủ công hoặc dùng “Chia cảnh bằng AI (JSON)”.</Notice>
        )}
      </div>

      <Modal open={jsonOpen} onClose={() => setJsonOpen(false)} title="Chia cảnh bằng AI qua JSON" wide footer={<><Button onClick={() => setJsonOpen(false)}>Đóng</Button><Button variant="primary" disabled={!jsonRes?.ok} onClick={applyJson}>Nhập {jsonRes?.scenes.length ?? 0} cảnh</Button></>}>
        <div className="space-y-4">
          <div>
            <div className="mb-2 text-sm font-medium">Bước 1. Tạo câu lệnh và gửi sang nền tảng AI</div>
            <Grid>
              <Field label="Ý tưởng / cốt truyện"><TextArea rows={3} value={jsonIdea} onChange={setJsonIdea} /></Field>
              <Field label="Số cảnh mong muốn"><TextInput type="number" min={1} max={60} value={jsonCount} onChange={(v) => setJsonCount(Math.max(1, Math.min(60, Number(v) || 1)))} /></Field>
            </Grid>
            <div className="mt-2"><PlatformBar text={metaJson} compact /></div>
          </div>
          <div>
            <div className="mb-2 text-sm font-medium">Bước 2. Dán JSON AI trả về</div>
            <TextArea rows={10} value={jsonText} onChange={(v) => { setJsonText(v); setJsonRes(null); }} placeholder='{"title": "...", "scenes": [ ... ]}' />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button onClick={() => setJsonRes(parseStoryboardJson(jsonText, p))}>Kiểm tra JSON</Button>
              <Select className="w-56" value={jsonMode} onChange={setJsonMode} options={[{ value: 'append', label: 'Thêm vào sau các cảnh hiện có' }, { value: 'replace', label: 'Thay thế toàn bộ cảnh' }]} />
            </div>
          </div>
          {jsonRes && (
            <div className="space-y-1.5">
              {jsonRes.ok ? <Notice tone="ok" title={`JSON hợp lệ: ${jsonRes.scenes.length} cảnh`} /> : <Notice tone="err" title="JSON chưa hợp lệ">Sửa các lỗi dưới đây rồi kiểm tra lại.</Notice>}
              {jsonRes.errors.map((e) => <Notice key={e} tone="err">{e}</Notice>)}
              {jsonRes.warnings.map((w) => <Notice key={w} tone="warn">{w}</Notice>)}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
