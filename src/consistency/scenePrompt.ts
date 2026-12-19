import type { Project, Scene, SceneState } from '../types';
import { charName, describeCharacter, getCharacter, getEntity } from './character';
import { clean } from '../lib/text';
import type { VideoPlatform } from '../engine/platforms';
import { ENTITY_LABEL } from './character';

type Lang = 'vi' | 'en';

const T = {
  vi: {
    scene: 'CẢNH', duration: 'Thời lượng', seconds: 'giây', aspect: 'Tỉ lệ khung hình', style: 'PHONG CÁCH HÌNH ẢNH (cố định toàn dự án)', location: 'BỐI CẢNH', chars: 'NHÂN VẬT TRONG CẢNH (mô tả cố định — không được thay đổi)', inScene: 'Trong cảnh này', props: 'ĐẠO CỤ / PHƯƠNG TIỆN', action: 'HÀNH ĐỘNG', start: 'TRẠNG THÁI ĐẦU CẢNH', end: 'TRẠNG THÁI CUỐI CẢNH', camera: 'CAMERA', angle: 'Góc máy', move: 'Chuyển động', dialogue: 'LỜI THOẠI', narrator: 'Người dẫn chuyện', audio: 'ÂM THANH', consistency: 'YÊU CẦU NHẤT QUÁN', avoid: 'TRÁNH', keyframe: 'KHUNG HÌNH TĨNH (ảnh đại diện đầu cảnh)', time: 'thời gian', light: 'ánh sáng', position: 'vị trí', direction: 'hướng', holding: 'đang cầm', outfit: 'trang phục', emotion: 'cảm xúc', transition: 'Chuyển cảnh', post: 'HẬU KỲ ÂM THANH (lồng tiếng/dựng sau)', state: 'trạng thái',
    consistencyText: 'Giữ đúng khuôn mặt, kiểu tóc, màu tóc, màu da, vóc dáng, trang phục và phụ kiện của từng nhân vật như mô tả ở trên. Không hoán đổi trang phục, đặc điểm hay lời thoại giữa các nhân vật. Không thêm nhân vật không được mô tả.',
  },
  en: {
    scene: 'SCENE', duration: 'Duration', seconds: 'seconds', aspect: 'Aspect ratio', style: 'VISUAL STYLE (fixed for whole project)', location: 'SETTING', chars: 'CHARACTERS IN SCENE (fixed description — must not change)', inScene: 'In this scene', props: 'PROPS / VEHICLES', action: 'ACTION', start: 'START OF SCENE', end: 'END OF SCENE', camera: 'CAMERA', angle: 'Angle', move: 'Movement', dialogue: 'DIALOGUE', narrator: 'Narrator', audio: 'AUDIO', consistency: 'CONSISTENCY REQUIREMENTS', avoid: 'AVOID', keyframe: 'STILL KEYFRAME (first frame of scene)', time: 'time', light: 'lighting', position: 'position', direction: 'facing', holding: 'holding', outfit: 'outfit', emotion: 'emotion', transition: 'Transition', post: 'AUDIO POST-PRODUCTION', state: 'state',
    consistencyText: "Keep each character's face, hairstyle, hair color, skin tone, body build, outfit and accessories exactly as described above. Do not swap outfits, features or dialogue between characters. Do not add undescribed characters.",
  },
};

function stateText(p: Project, st: SceneState, lang: Lang): string {
  const t = T[lang];
  const parts: string[] = [];
  if (clean(st.time)) parts.push(`${t.time}: ${clean(st.time)}`);
  if (clean(st.lighting)) parts.push(`${t.light}: ${clean(st.lighting)}`);
  for (const [cid, cs] of Object.entries(st.characters ?? {})) {
    const c = getCharacter(p, cid);
    if (!c) continue;
    const f = [cs.position && `${t.position} ${cs.position}`, cs.direction && `${t.direction} ${cs.direction}`, cs.holding && `${t.holding} ${cs.holding}`, cs.outfit && `${t.outfit} ${cs.outfit}`, cs.emotion && `${t.emotion} ${cs.emotion}`].filter(Boolean);
    if (f.length) parts.push(`[${c.code}] ${charName(c)}: ${f.join(', ')}`);
  }
  for (const [eid, s] of Object.entries(st.props ?? {})) {
    const e = getEntity(p, eid);
    if (e && clean(s)) parts.push(`[${e.code}] ${e.name}: ${clean(s)}`);
  }
  return parts.join('; ');
}

function styleBlock(p: Project): string {
  const ents = p.entities.filter((e) => ['style', 'palette', 'lighting'].includes(e.kind));
  const chosen = [...ents].sort((a, b) => Number(b.id === p.styleEntityId) - Number(a.id === p.styleEntityId));
  return chosen.map((e) => `[${e.code}] ${e.name}: ${clean(e.description)}`).join('\n');
}

export interface ScenePromptOptions {
  lang?: Lang;
  platform?: VideoPlatform;
}

export function sceneIndex(p: Project, s: Scene) {
  return p.scenes.findIndex((x) => x.id === s.id);
}

/** Prompt VIDEO cho một cảnh — đầy đủ, dùng độc lập được */
export function buildSceneVideoPrompt(p: Project, s: Scene, opts: ScenePromptOptions = {}): string {
  const lang = opts.lang ?? p.promptLanguage ?? 'vi';
  const t = T[lang];
  const idx = sceneIndex(p, s);
  const out: string[] = [];
  out.push(`[${t.scene} ${String(idx + 1).padStart(2, '0')}/${String(p.scenes.length).padStart(2, '0')}${clean(s.title) ? ` – ${clean(s.title)}` : ''}] ${t.duration}: ${s.duration} ${t.seconds}. ${t.aspect}: ${p.aspectRatio}.`);
  const style = styleBlock(p);
  if (style) out.push(`${t.style}:\n${style}`);
  const loc = getEntity(p, s.locationId);
  if (loc) out.push(`${t.location} [${loc.code}] ${loc.name}: ${clean(loc.description)}`);
  if (s.cast.length) {
    const lines = s.cast.map((ce) => {
      const c = getCharacter(p, ce.characterId);
      if (!c) return '';
      const vary = [ce.position && `${t.position}: ${ce.position}`, ce.pose && `${lang === 'vi' ? 'tư thế' : 'pose'}: ${ce.pose}`, ce.expression && `${lang === 'vi' ? 'biểu cảm' : 'expression'}: ${ce.expression}`, ce.gaze && `${lang === 'vi' ? 'hướng nhìn' : 'gaze'}: ${ce.gaze}`, ce.action && `${lang === 'vi' ? 'hành động' : 'action'}: ${ce.action}`].filter(Boolean);
      return `- ${describeCharacter(c, { scene: s, lang, includeBehavior: true })}${vary.length ? `\n  ${t.inScene}: ${vary.join('; ')}.` : ''}`;
    });
    out.push(`${t.chars}:\n${lines.filter(Boolean).join('\n')}`);
  }
  const props = s.propIds.map((id) => getEntity(p, id)).filter(Boolean);
  if (props.length) out.push(`${t.props}:\n${props.map((e) => `- [${e!.code}] ${e!.name}: ${clean(e!.description)}`).join('\n')}`);
  if (clean(s.action)) out.push(`${t.action}: ${clean(s.action)}`);
  const st = stateText(p, s.startState, lang);
  if (st) out.push(`${t.start}: ${st}`);
  const en = stateText(p, s.endState, lang);
  if (en) out.push(`${t.end}: ${en}`);
  if (clean(s.camera) || clean(s.cameraMovement)) out.push(`${t.camera}: ${[clean(s.camera) && `${t.angle} ${clean(s.camera)}`, clean(s.cameraMovement) && `${t.move} ${clean(s.cameraMovement)}`].filter(Boolean).join('; ')}.`);
  if (clean(s.transition)) out.push(`${t.transition}: ${clean(s.transition)}`);

  const dlg = s.dialogue.filter((d) => clean(d.line)).map((d) => {
    const c = d.characterId ? getCharacter(p, d.characterId) : undefined;
    const who = c ? `[${c.code}] ${charName(c)}${clean(c.attrs.voice) || clean(c.attrs.accent) ? ` (${[c.attrs.voice, c.attrs.timbre, c.attrs.accent].map(clean).filter(Boolean).join(', ')})` : ''}` : t.narrator;
    return `- ${who}${d.tone ? ` [${d.tone}]` : ''}: "${clean(d.line)}"`;
  });
  const audioOk = opts.platform ? opts.platform.audio : true;
  const audioBlock: string[] = [];
  if (dlg.length) audioBlock.push(`${t.dialogue}:\n${dlg.join('\n')}`);
  if (clean(s.audio)) audioBlock.push(`${t.audio}: ${clean(s.audio)}`);
  if (audioOk) out.push(...audioBlock);

  out.push(`${t.consistency}: ${t.consistencyText}`);
  const neg = clean(s.negative);
  const negMode = opts.platform?.negative ?? 'sentence';
  if (neg && negMode === 'sentence') out.push(`${t.avoid}: ${neg}`);
  let text = out.join('\n\n');
  if (neg && negMode === 'field') text += `\n\nNegative prompt: ${neg}`;
  if (!audioOk && audioBlock.length) text += `\n\n--- ${t.post} ---\n${audioBlock.join('\n')}`;
  return text;
}

/** Prompt ẢNH (khung hình đầu cảnh) — không có lời thoại/chuyển động */
export function buildSceneImagePrompt(p: Project, s: Scene, opts: { lang?: Lang } = {}): string {
  const lang = opts.lang ?? p.promptLanguage ?? 'vi';
  const t = T[lang];
  const out: string[] = [];
  out.push(`${t.keyframe} — ${t.scene} ${String(sceneIndex(p, s) + 1).padStart(2, '0')}${clean(s.title) ? `: ${clean(s.title)}` : ''}. ${t.aspect}: ${p.aspectRatio}.`);
  const style = styleBlock(p);
  if (style) out.push(`${t.style}:\n${style}`);
  const loc = getEntity(p, s.locationId);
  if (loc) out.push(`${t.location} [${loc.code}] ${loc.name}: ${clean(loc.description)}`);
  if (s.cast.length) {
    out.push(`${t.chars}:\n${s.cast.map((ce) => {
      const c = getCharacter(p, ce.characterId);
      if (!c) return '';
      const vary = [ce.position, ce.pose, ce.expression, ce.gaze].map((x) => clean(x)).filter(Boolean);
      return `- ${describeCharacter(c, { scene: s, lang })}${vary.length ? `\n  ${t.inScene}: ${vary.join('; ')}.` : ''}`;
    }).filter(Boolean).join('\n')}`);
  }
  const props = s.propIds.map((id) => getEntity(p, id)).filter(Boolean);
  if (props.length) out.push(`${t.props}: ${props.map((e) => `[${e!.code}] ${e!.name}: ${clean(e!.description)}`).join('; ')}`);
  const st = stateText(p, s.startState, lang);
  if (st) out.push(`${t.start}: ${st}`);
  if (clean(s.action)) out.push(`${lang === 'vi' ? 'Khoảnh khắc' : 'Moment'}: ${clean(s.action).split(/[.;]/)[0]}.`);
  if (clean(s.camera)) out.push(`${t.camera}: ${clean(s.camera)}.`);
  out.push(`${t.consistency}: ${t.consistencyText}`);
  if (clean(s.negative)) out.push(`Negative prompt: ${clean(s.negative)}`);
  return out.join('\n\n');
}

export function totalDuration(p: Project): number {
  return p.scenes.reduce((a, s) => a + (Number(s.duration) || 0), 0);
}

/** Xuất toàn bộ kịch bản phân cảnh */
export function storyboardScript(p: Project, opts: ScenePromptOptions = {}): string {
  const head = [`KỊCH BẢN PHÂN CẢNH: ${p.name}`, p.description, `Tổng thời lượng: ${totalDuration(p)} giây • ${p.scenes.length} cảnh • Tỉ lệ ${p.aspectRatio}`].filter(Boolean).join('\n');
  const chars = p.characters.length ? `\nNHÂN VẬT:\n${p.characters.map((c) => `- ${describeCharacter(c, { includeVoice: true, includeBehavior: true })}`).join('\n')}` : '';
  const ents = p.entities.length ? `\nHỒ SƠ BỐI CẢNH & ĐẠO CỤ:\n${p.entities.map((e) => `- [${e.code}] (${ENTITY_LABEL[e.kind]}) ${e.name}: ${clean(e.description)}`).join('\n')}` : '';
  const scenes = p.scenes.map((s) => `${'='.repeat(60)}\n${buildSceneVideoPrompt(p, s, opts)}\n\n>> PROMPT ẢNH KHUNG HÌNH ĐẦU:\n${buildSceneImagePrompt(p, s, opts)}`).join('\n\n');
  return `${head}\n${chars}\n${ents}\n\n${scenes}`;
}
