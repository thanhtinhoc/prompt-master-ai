import { useEffect, useMemo, useState } from 'react';
import { Camera, Image as ImageIcon, Palette, ScanFace, Sliders, SquarePen, UserRound } from 'lucide-react';
import * as D from '../engine/imageData';
import { buildImagePrompt, EMPTY_IMAGE_SPEC, type ImageSpec } from '../engine/image';
import { buildImageAnalysisMeta } from '../engine/meta';
import { loadPlatformConfig } from '../engine/platforms';
import { describeCharacter, charName } from '../consistency/character';
import { listProjects } from '../store/db';
import { usePersistent } from '../lib/usePersistent';
import type { Project } from '../types';
import { Badge, Button, Card, ComboInput, Field, Grid, Notice, PageHeader, Select, TextArea, TextInput } from '../ui/kit';
import { PromptPanel } from '../ui/PromptPanel';
import { RefImages } from '../ui/RefImages';
import { Workspace } from '../ui/Workspace';

const vi = (xs: { vi: string }[]) => xs.map((x) => x.vi);

interface State {
  spec: ImageSpec;
  platform: string;
  lang: 'vi' | 'en';
  refs: string[];
  projectId: string;
  characterId: string;
  analysis: 'recreate' | 'edit' | 'character' | 'video';
}

export function ImageStudio({ mode }: { mode: 'create' | 'edit' }) {
  const cfg = useMemo(() => loadPlatformConfig(), []);
  const init = (): State => ({ spec: { ...EMPTY_IMAGE_SPEC }, platform: cfg.image[0]?.id ?? 'chatgpt_images', lang: 'vi', refs: [], projectId: '', characterId: '', analysis: mode === 'edit' ? 'edit' : 'recreate' });
  const [s, set] = usePersistent<State>(`image.${mode}`, init);
  const patch = (p: Partial<State>) => set((o) => ({ ...o, ...p }));
  const sp = (p: Partial<ImageSpec>) => set((o) => ({ ...o, spec: { ...o.spec, ...p } }));
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    listProjects().then(setProjects).catch(() => {});
  }, []);
  const platform = cfg.image.find((p) => p.id === s.platform) ?? cfg.image[0];
  const project = projects.find((p) => p.id === s.projectId);
  const character = project?.characters.find((c) => c.id === s.characterId);
  const characterBlock = character ? describeCharacter(character, { lang: platform.language === 'en' ? 'en' : s.lang }) : undefined;
  const out = useMemo(() => buildImagePrompt(s.spec, platform, { mode, lang: s.lang, characterBlock }), [s.spec, platform, mode, s.lang, characterBlock]);
  const meta = useMemo(() => buildImageAnalysisMeta(s.analysis, [s.spec.subject, s.spec.change].filter(Boolean).join('\n')), [s.analysis, s.spec.subject, s.spec.change]);
  const hasInput = !!(s.spec.subject.trim() || s.spec.change.trim() || character);
  const T = (k: keyof ImageSpec, label: string, opts?: string[], ph?: string) => (
    <Field label={label} key={k}>
      {opts ? <ComboInput value={String(s.spec[k] ?? '')} onChange={(v) => sp({ [k]: v } as Partial<ImageSpec>)} options={opts} placeholder={ph} /> : <TextInput value={String(s.spec[k] ?? '')} onChange={(v) => sp({ [k]: v } as Partial<ImageSpec>)} placeholder={ph} />}
    </Field>
  );

  return (
    <>
      <PageHeader
        icon={mode === 'edit' ? <SquarePen size={20} /> : <ImageIcon size={20} />}
        title={mode === 'edit' ? 'Prompt chỉnh sửa hình ảnh' : 'Prompt tạo hình ảnh'}
        description={mode === 'edit' ? 'Mô tả rõ phần GIỮ NGUYÊN và phần THAY ĐỔI. Bạn tự đính kèm ảnh gốc trên nền tảng AI.' : 'Chọn nền tảng để câu lệnh dùng đúng cú pháp và tham số đã được công bố của nền tảng đó.'}
      />
      <Workspace
        main={
          <>
            <Card title="Nền tảng và ngôn ngữ" icon={<Sliders size={16} />}>
              <Grid>
                <Field label="Nền tảng tạo ảnh">
                  <Select value={s.platform} onChange={(platform) => patch({ platform })} options={cfg.image.map((p) => ({ value: p.id, label: p.name }))} />
                </Field>
                <Field label="Ngôn ngữ câu lệnh" hint={platform.language === 'en' ? 'Nền tảng này hoạt động tốt nhất với tiếng Anh — câu lệnh tự chuyển sang tiếng Anh.' : undefined}>
                  <Select value={s.lang} onChange={(lang) => patch({ lang })} options={[{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'Tiếng Anh' }]} />
                </Field>
              </Grid>
              <p className="mt-2 text-[11px] text-muted">{platform.notes}</p>
            </Card>
            {mode === 'edit' && (
              <Card title="Yêu cầu chỉnh sửa" icon={<SquarePen size={16} />}>
                <div className="space-y-3">
                  <Field label="Giữ nguyên tuyệt đối" required><TextArea rows={2} value={s.spec.keep} onChange={(keep) => sp({ keep })} placeholder="Khuôn mặt, dáng người, bố cục, ánh sáng gốc…" /></Field>
                  <Field label="Thay đổi" required><TextArea rows={2} value={s.spec.change} onChange={(change) => sp({ change })} placeholder="Đổi nền thành thư viện trường; đổi áo sang màu xanh navy…" /></Field>
                </div>
              </Card>
            )}
            <Card title="Chủ thể" icon={<UserRound size={16} />}>
              <div className="space-y-3">
                <Field label={mode === 'edit' ? 'Mô tả ảnh gốc / chủ thể (tùy chọn)' : 'Chủ thể chính'} required={mode === 'create'}>
                  <TextArea rows={2} value={s.spec.subject} onChange={(subject) => sp({ subject })} placeholder="Một cô giáo trẻ đang giảng bài bên bảng đen" />
                </Field>
                {projects.some((p) => p.characters.length) && (
                  <Grid>
                    <Field label="Dùng nhân vật từ dự án (giữ nhất quán)">
                      <Select value={s.projectId} onChange={(projectId) => patch({ projectId, characterId: '' })} placeholder="— Không dùng —" options={projects.filter((p) => p.characters.length).map((p) => ({ value: p.id, label: p.name }))} />
                    </Field>
                    {project && (
                      <Field label="Nhân vật">
                        <Select value={s.characterId} onChange={(characterId) => patch({ characterId })} placeholder="— Chọn —" options={project.characters.map((c) => ({ value: c.id, label: `${c.code} – ${charName(c)}` }))} />
                      </Field>
                    )}
                  </Grid>
                )}
                {character && <Notice tone="info" title={`Đã chèn mô tả cố định của ${character.code}`}>Toàn bộ thuộc tính đã khóa của nhân vật được đưa nguyên văn vào câu lệnh.</Notice>}
                <Grid cols={3}>
                  {T('age', 'Độ tuổi', vi(D.AGES))}
                  {T('gender', 'Giới tính', vi(D.GENDERS))}
                  {T('identity', 'Nhận dạng / nghề nghiệp', undefined, 'Giáo viên tiểu học')}
                  {T('face', 'Khuôn mặt')}
                  {T('hair', 'Tóc')}
                  {T('outfit', 'Trang phục')}
                  {T('accessories', 'Phụ kiện')}
                  {T('expression', 'Biểu cảm', vi(D.EXPRESSIONS))}
                  {T('pose', 'Tư thế', vi(D.POSES))}
                </Grid>
                {T('action', 'Hành động')}
              </div>
            </Card>
            <Card title="Bối cảnh và máy ảnh" icon={<Camera size={16} />}>
              <Grid cols={3}>
                {T('setting', 'Bối cảnh', undefined, 'Lớp học vùng cao')}
                {T('time', 'Thời gian', vi(D.TIMES))}
                {T('weather', 'Thời tiết', vi(D.WEATHERS))}
                {T('composition', 'Bố cục', vi(D.COMPOSITIONS))}
                {T('distance', 'Cỡ cảnh', vi(D.DISTANCES))}
                {T('angle', 'Góc máy', vi(D.ANGLES))}
                {T('lens', 'Ống kính', vi(D.LENSES))}
                {T('focal', 'Tiêu cự', D.FOCALS)}
                {T('aperture', 'Khẩu độ', D.APERTURES)}
                {T('dof', 'Độ sâu trường ảnh', vi(D.DOFS))}
              </Grid>
            </Card>
            <Card title="Phong cách" icon={<Palette size={16} />}>
              <div className="space-y-3">
                <Field label={`Phong cách nghệ thuật (${D.IMAGE_STYLES.length} lựa chọn)`}>
                  <ComboInput value={s.spec.style} onChange={(style) => sp({ style })} options={vi(D.IMAGE_STYLES)} />
                </Field>
                {s.spec.style && D.IMAGE_STYLES.find((x) => x.vi === s.spec.style) && <p className="text-[11px] text-muted">{D.IMAGE_STYLES.find((x) => x.vi === s.spec.style)!.desc}</p>}
                <Grid cols={3}>
                  {T('material', 'Chất liệu', vi(D.MATERIALS))}
                  {T('light', 'Ánh sáng', vi(D.LIGHTS))}
                  {T('color', 'Màu sắc', vi(D.COLORS))}
                  {T('mood', 'Không khí', vi(D.MOODS))}
                  {T('realism', 'Mức độ chân thực', vi(D.REALISM))}
                  {T('resolution', 'Độ chi tiết', vi(D.RESOLUTIONS))}
                  <Field label="Tỉ lệ khung hình"><Select value={s.spec.aspect} onChange={(aspect) => sp({ aspect })} options={D.ASPECTS} /></Field>
                  {T('seed', 'Seed (nếu nền tảng hỗ trợ)')}
                </Grid>
                <Field label="Nội dung cần tránh (negative)"><TextArea rows={2} value={s.spec.negative} onChange={(negative) => sp({ negative })} /></Field>
                <Field label="Yêu cầu bổ sung"><TextArea rows={2} value={s.spec.extra} onChange={(extra) => sp({ extra })} /></Field>
              </div>
            </Card>
            <Card title="Ảnh tham chiếu" icon={<ScanFace size={16} />} subtitle="Tải lên, xem trước và quản lý — lưu cục bộ">
              <RefImages ids={s.refs} onChange={(refs) => patch({ refs })} />
              <Field label="Mục đích câu lệnh phân tích ảnh (B)" className="mt-3">
                <Select value={s.analysis} onChange={(analysis) => patch({ analysis })} options={[{ value: 'recreate', label: 'Tái tạo ảnh tương tự' }, { value: 'edit', label: 'Phân tích để chỉnh sửa' }, { value: 'character', label: 'Trích xuất hồ sơ nhân vật' }, { value: 'video', label: 'Chuyển ảnh thành video' }]} />
              </Field>
            </Card>
            <div className="flex justify-end"><Button variant="ghost" onClick={() => set(init())}>Làm mới</Button></div>
          </>
        }
        side={
          <PromptPanel
            title={`${mode === 'edit' ? 'Chỉnh sửa ảnh' : 'Tạo ảnh'} – ${platform.name}`}
            source={mode === 'edit' ? 'image-edit' : 'image'}
            ready={hasInput ? out.full : ''}
            meta={meta}
            scoreProfile="image"
            readyLabel={`Tạo cục bộ cho ${platform.name} — không dùng AI`}
            extra={
              hasInput && (
                <div className="space-y-2 rounded-xl border border-line bg-panel p-3 text-xs">
                  {out.params && <div><Badge tone="primary">Tham số</Badge> <code className="ml-1">{out.params}</code></div>}
                  {out.notes.filter(Boolean).map((n) => <p key={n} className="text-muted">• {n}</p>)}
                  {s.refs.length > 0 && <p className="text-warn">• Nhớ đính kèm {s.refs.length} ảnh tham chiếu khi dán câu lệnh.</p>}
                  <p className="text-muted">• Không có công cụ nào bảo đảm giống 100% — hãy tạo nhiều lần và chọn kết quả tốt nhất.</p>
                </div>
              )
            }
          />
        }
      />
    </>
  );
}
