import { useMemo } from 'react';
import { AudioLines, Camera, Clapperboard, Film, ImagePlay, Sliders } from 'lucide-react';
import * as D from '../engine/imageData';
import { buildVideoPrompt, EMPTY_VIDEO_SPEC, type VideoSpec } from '../engine/video';
import { buildImageAnalysisMeta, buildMetaPrompt } from '../engine/meta';
import { loadPlatformConfig } from '../engine/platforms';
import { fillEmpty, suggestVideo, type VideoSuggestions } from '../engine/suggest';
import { usePersistent } from '../lib/usePersistent';
import { navigate } from '../lib/router';
import { Button, Card, ComboInput, Field, Grid, Notice, PageHeader, Select, TextArea, TextInput, Toggle } from '../ui/kit';
import { PromptPanel } from '../ui/PromptPanel';
import { RefImages } from '../ui/RefImages';
import { Workspace } from '../ui/Workspace';
import { DEFAULT_META } from './shared';

const vi = (xs: { vi: string }[]) => xs.map((x) => x.vi);
interface State { spec: VideoSpec; platform: string; lang: 'vi' | 'en'; refs: string[]; auto?: boolean; aspectSet?: boolean }

export function VideoStudio({ i2v }: { i2v: boolean }) {
  const cfg = useMemo(() => loadPlatformConfig(), []);
  const init = (): State => ({ spec: { ...EMPTY_VIDEO_SPEC, type: i2v ? 'Image to Video' : 'Text to Video' }, platform: cfg.video[0]?.id ?? 'veo', lang: 'vi', refs: [] });
  const [s, set] = usePersistent<State>(i2v ? 'video.i2v' : 'video.t2v', init);
  const patch = (p: Partial<State>) => set((o) => ({ ...o, ...p }));
  const sp = (p: Partial<VideoSpec>) => set((o) => ({ ...o, spec: { ...o.spec, ...p } }));
  const platform = cfg.video.find((p) => p.id === s.platform) ?? cfg.video[0];
  const auto = s.auto !== false;
  const sugg: VideoSuggestions = useMemo(() => suggestVideo(s.spec), [s.spec]);
  const autoAspect = auto && !s.aspectSet && !!sugg.aspect;
  const spec = useMemo(() => (auto ? { ...fillEmpty(s.spec, sugg), ...(autoAspect ? { aspect: sugg.aspect!.value } : {}) } : s.spec), [auto, autoAspect, s.spec, sugg]);
  const isEmpty = (k: keyof VideoSpec) => !String(s.spec[k] ?? '').trim();
  const appliedKeys = (Object.keys(sugg) as (keyof VideoSpec)[]).filter((k) => k !== 'aspect' && isEmpty(k));
  const countIn = (keys: (keyof VideoSpec)[]) => keys.filter((k) => appliedKeys.includes(k)).length;
  const sub = (keys: (keyof VideoSpec)[]) => (countIn(keys) && auto ? `Đã tự chọn ${countIn(keys)} mục tốt nhất — mở ra để xem hoặc sửa` : 'Không bắt buộc — mở ra nếu muốn tự chọn');
  const out = useMemo(() => buildVideoPrompt(spec, platform, s.lang), [spec, platform, s.lang]);
  const hasInput = !!(s.spec.idea.trim() || s.spec.firstFrame.trim() || s.spec.action.trim());
  const meta = useMemo(() => (i2v ? buildImageAnalysisMeta('video', [s.spec.idea, s.spec.action].filter(Boolean).join('\n')) : hasInput ? buildMetaPrompt(`Video ${s.spec.type} trên ${platform.name}: ${s.spec.idea}`, null, DEFAULT_META) : ''), [i2v, s.spec, platform, hasInput]);
  const T = (k: keyof VideoSpec, label: string, opts?: string[], ph?: string) => {
    const g = sugg[k];
    const p = g && isEmpty(k) ? `${auto ? 'Tự động' : 'Gợi ý'}: ${g.value}` : ph;
    return (
      <Field label={label} key={k} hint={g && isEmpty(k) ? g.reason : undefined}>
        {opts ? <ComboInput value={String(s.spec[k] ?? '')} onChange={(v) => sp({ [k]: v } as Partial<VideoSpec>)} options={opts} placeholder={p} /> : <TextInput value={String(s.spec[k] ?? '')} onChange={(v) => sp({ [k]: v } as Partial<VideoSpec>)} placeholder={p} />}
      </Field>
    );
  };
  return (
    <>
      <PageHeader
        icon={i2v ? <ImagePlay size={20} /> : <Film size={20} />}
        title={i2v ? 'Prompt chuyển ảnh thành video' : 'Prompt tạo video'}
        description={i2v ? 'Mô tả ảnh khởi đầu và chuyển động mong muốn; giữ nguyên danh tính và bố cục ảnh gốc.' : 'Câu lệnh video theo đặc điểm từng nền tảng. Với video nhiều cảnh, dùng Quản lý phân cảnh để giữ nhân vật đồng nhất.'}
        actions={<Button size="sm" icon={<Clapperboard size={14} />} onClick={() => navigate('storyboard')}>Quản lý phân cảnh</Button>}
      />
      <Workspace
        main={
          <>
            <Card title="Nền tảng" icon={<Sliders size={16} />}>
              <Grid cols={3}>
                <Field label="Nền tảng video"><Select value={s.platform} onChange={(platform) => patch({ platform })} options={cfg.video.map((p) => ({ value: p.id, label: p.name }))} /></Field>
                <Field label="Ngôn ngữ câu lệnh"><Select value={s.lang} onChange={(lang) => patch({ lang })} options={[{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'Tiếng Anh' }]} /></Field>
                {!i2v && <Field label="Loại video"><Select value={s.spec.type} onChange={(type) => sp({ type })} options={D.VIDEO_TYPES} /></Field>}
              </Grid>
              <p className="mt-2 text-[11px] text-muted">{platform.notes} {platform.audio ? 'Nền tảng có thể tạo âm thanh trong video.' : 'Nền tảng không tạo âm thanh — phần âm thanh sẽ được tách thành hướng dẫn hậu kỳ.'}</p>
            </Card>
            {i2v && (
              <Card title="Ảnh khởi đầu" icon={<ImagePlay size={16} />}>
                <div className="space-y-3">
                  <Field label="Mô tả ảnh khởi đầu (khung hình đầu)" required><TextArea rows={2} value={s.spec.firstFrame} onChange={(firstFrame) => sp({ firstFrame })} placeholder="Chân dung cô giáo đứng trước bảng, mỉm cười, ánh sáng cửa sổ" /></Field>
                  <Field label="Khung hình kết thúc (nếu nền tảng hỗ trợ)"><TextInput value={s.spec.lastFrame} onChange={(lastFrame) => sp({ lastFrame })} /></Field>
                  <RefImages ids={s.refs} onChange={(refs) => patch({ refs })} />
                </div>
              </Card>
            )}
            <Card title="Nội dung" icon={<Film size={16} />}>
              <div className="space-y-3">
                <Field label={i2v ? 'Ý tưởng chuyển động' : 'Ý tưởng video'} required={!i2v}><TextArea rows={3} value={s.spec.idea} onChange={(idea) => sp({ idea })} /></Field>
                {appliedKeys.length > 0 && (
                  <Notice tone="ok" title={auto ? `Đã tự chọn ${appliedKeys.length} thiết lập tốt nhất cho video này` : `Có ${appliedKeys.length} gợi ý cho các mục đang trống`}>
                    <p className="text-xs">{appliedKeys.map((k) => sugg[k]!.value).join(' · ')}{autoAspect ? ` · Tỉ lệ ${sugg.aspect!.value}` : ''}</p>
                    {sugg.aspect && sugg.aspect.value !== spec.aspect && (
                      <p className="mt-1 text-xs">Tỉ lệ khung hình nên dùng: <b>{sugg.aspect.value}</b> ({sugg.aspect.reason}). <button type="button" className="text-primary underline" onClick={() => set((o) => ({ ...o, aspectSet: true, spec: { ...o.spec, aspect: sugg.aspect!.value } }))}>Dùng tỉ lệ này</button></p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <Toggle checked={auto} onChange={(v) => patch({ auto: v })} label="Tự dùng gợi ý cho mục để trống" />
                      <Button variant="ghost" onClick={() => patch({ spec: fillEmpty(s.spec, sugg) })}>Điền gợi ý vào ô để sửa</Button>
                    </div>
                    <p className="mt-1 text-[11px] text-muted">Chọn theo quy tắc từ ý tưởng của bạn (không dùng AI). Các mục bạn tự điền luôn được giữ nguyên.</p>
                  </Notice>
                )}
                <Grid cols={3}>
                  {T('topic', 'Chủ đề')}
                  {T('totalDuration', 'Tổng thời lượng (giây)')}
                  {T('sceneCount', 'Số cảnh')}
                  {T('sceneDuration', 'Thời lượng mỗi cảnh (giây)')}
                  <Field label="Tỉ lệ khung hình"><Select value={spec.aspect} onChange={(aspect) => set((o) => ({ ...o, aspectSet: true, spec: { ...o.spec, aspect } }))} options={['16:9', '9:16', '1:1', '4:3', '21:9']} /></Field>
                  {T('style', 'Phong cách hình ảnh', vi(D.IMAGE_STYLES))}
                </Grid>
                {T('characters', 'Nhân vật (mô tả cố định)')}
                <Grid>
                  {T('setting', 'Bối cảnh')}
                  {T('action', 'Hành động chính')}
                  {T('expression', 'Biểu cảm', vi(D.EXPRESSIONS))}
                  {T('characterMove', 'Chuyển động nhân vật')}
                </Grid>
                {!i2v && <Field label="Kịch bản (nếu có)"><TextArea rows={3} value={s.spec.script} onChange={(script) => sp({ script })} /></Field>}
              </div>
            </Card>
            <Card title="Máy quay và dựng" icon={<Camera size={16} />} collapsible defaultOpen={false} subtitle={sub(['cameraAngle', 'cameraMove', 'light', 'pacing', 'transition'])}>
              <Grid cols={3}>
                {T('cameraAngle', 'Góc máy', vi(D.ANGLES))}
                {T('cameraMove', 'Chuyển động máy', vi(D.CAMERA_MOVES))}
                {T('light', 'Ánh sáng', vi(D.LIGHTS))}
                {T('pacing', 'Nhịp dựng', vi(D.PACINGS))}
                {T('transition', 'Chuyển cảnh', vi(D.TRANSITIONS))}
              </Grid>
            </Card>
            <Card title="Âm thanh và lời thoại" icon={<AudioLines size={16} />} collapsible defaultOpen={false} subtitle={sub(['voice', 'region', 'ambience', 'music', 'sfx'])}>
              <div className="space-y-3">
                <Field label="Lời thoại / thuyết minh"><TextArea rows={2} value={s.spec.dialogue} onChange={(dialogue) => sp({ dialogue })} placeholder='NV01: "Chào các em!"' /></Field>
                <Grid cols={3}>
                  {T('language', 'Ngôn ngữ lời thoại', ['Tiếng Việt', 'Tiếng Anh', 'Không lời'])}
                  {T('voice', 'Giọng nói')}
                  {T('region', 'Vùng miền', D.REGIONS)}
                  {T('ambience', 'Âm thanh môi trường')}
                  {T('music', 'Nhạc nền')}
                  {T('sfx', 'Hiệu ứng âm thanh')}
                </Grid>
                <Toggle checked={s.spec.lipSync} onChange={(lipSync) => sp({ lipSync })} label="Yêu cầu khớp khẩu hình (lip-sync)" />
                <Field label="Nội dung cần tránh"><TextArea rows={2} value={s.spec.negative} onChange={(negative) => sp({ negative })} /></Field>
              </div>
            </Card>
            <div className="flex justify-end"><Button variant="ghost" onClick={() => set(init())}>Làm mới</Button></div>
          </>
        }
        side={
          <PromptPanel
            title={`${i2v ? 'Ảnh thành video' : 'Video'} – ${platform.name}`}
            source={i2v ? 'image-video' : 'video'}
            ready={hasInput ? out.full : ''}
            meta={meta}
            scoreProfile="video"
            readyLabel={`Tạo cục bộ cho ${platform.name} — không dùng AI`}
            warnings={hasInput ? out.warnings : []}
            extra={hasInput && <Notice tone="info">{out.notes.filter(Boolean).join(' ')}{i2v && s.refs.length ? ` Nhớ đính kèm ${s.refs.length} ảnh khi dán câu lệnh.` : ''}</Notice>}
          />
        }
      />
    </>
  );
}
