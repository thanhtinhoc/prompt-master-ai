import * as D from './imageData';
import type { Opt } from './imageData';
import { SDXL_SIZES, type ImagePlatform } from './platforms';
import { clean } from '../lib/text';

export interface ImageSpec {
  subject: string;
  identity: string;
  age: string;
  gender: string;
  face: string;
  hair: string;
  outfit: string;
  accessories: string;
  expression: string;
  pose: string;
  action: string;
  setting: string;
  time: string;
  weather: string;
  style: string;
  material: string;
  composition: string;
  angle: string;
  distance: string;
  lens: string;
  focal: string;
  aperture: string;
  dof: string;
  light: string;
  color: string;
  mood: string;
  realism: string;
  aspect: string;
  resolution: string;
  negative: string;
  keep: string;
  change: string;
  extra: string;
  seed: string;
}

export const EMPTY_IMAGE_SPEC: ImageSpec = {
  subject: '', identity: '', age: '', gender: '', face: '', hair: '', outfit: '', accessories: '', expression: '', pose: '', action: '', setting: '', time: '', weather: '', style: '', material: '', composition: '', angle: '', distance: '', lens: '', focal: '', aperture: '', dof: '', light: '', color: '', mood: '', realism: '', aspect: '1:1', resolution: '', negative: D.DEFAULT_IMAGE_NEGATIVE, keep: '', change: '', extra: '', seed: '',
};

const ALL_OPTS: Opt[] = [
  ...D.IMAGE_STYLES, ...D.AGES, ...D.GENDERS, ...D.EXPRESSIONS, ...D.POSES, ...D.TIMES, ...D.WEATHERS, ...D.MATERIALS, ...D.COMPOSITIONS, ...D.ANGLES, ...D.DISTANCES, ...D.LENSES, ...D.DOFS, ...D.LIGHTS, ...D.COLORS, ...D.MOODS, ...D.REALISM, ...D.RESOLUTIONS, ...D.CAMERA_MOVES, ...D.PACINGS, ...D.TRANSITIONS,
];
const EN_MAP = new Map(ALL_OPTS.map((x) => [x.vi, x.en]));

/** Dịch giá trị chọn sẵn sang tiếng Anh; giá trị người dùng tự nhập giữ nguyên */
export function tr(v: string, lang: 'vi' | 'en'): string {
  const c = clean(v);
  if (!c) return '';
  return lang === 'en' ? EN_MAP.get(c) ?? c : c;
}

export interface ImagePromptOutput {
  prompt: string;
  negative: string;
  params: string;
  notes: string[];
  full: string;
}

export function buildImagePrompt(spec: ImageSpec, platform: ImagePlatform, opts: { mode: 'create' | 'edit'; lang: 'vi' | 'en'; characterBlock?: string }): ImagePromptOutput {
  const lang: 'vi' | 'en' = platform.language === 'en' ? 'en' : opts.lang;
  const t = (v: string) => tr(v, lang);
  const notes: string[] = [platform.notes];
  const L = lang === 'en';

  const person = [t(spec.age), t(spec.gender)].filter(Boolean).join(' ');
  const subjectParts = [
    clean(spec.subject),
    person,
    clean(spec.identity),
    spec.face && (L ? `face: ${clean(spec.face)}` : `khuôn mặt ${clean(spec.face)}`),
    spec.hair && (L ? `hair: ${clean(spec.hair)}` : `tóc ${clean(spec.hair)}`),
    spec.outfit && (L ? `wearing ${clean(spec.outfit)}` : `mặc ${clean(spec.outfit)}`),
    spec.accessories && (L ? `accessories: ${clean(spec.accessories)}` : `phụ kiện: ${clean(spec.accessories)}`),
    t(spec.expression),
    t(spec.pose),
    clean(spec.action),
  ].filter(Boolean) as string[];

  const sceneParts = [clean(spec.setting) && (L ? `setting: ${clean(spec.setting)}` : `bối cảnh: ${clean(spec.setting)}`), t(spec.time), t(spec.weather)].filter(Boolean) as string[];
  const cameraParts = [t(spec.composition), t(spec.distance), t(spec.angle), t(spec.lens), spec.focal, spec.aperture, t(spec.dof)].filter(Boolean) as string[];
  const lookParts = [t(spec.style), t(spec.material), t(spec.light), t(spec.color), t(spec.mood), t(spec.realism), t(spec.resolution)].filter(Boolean) as string[];

  let prompt: string;
  if (opts.mode === 'edit') {
    const keep = clean(spec.keep);
    const change = clean(spec.change);
    prompt = L
      ? [
          'Edit the attached image.',
          keep && `KEEP EXACTLY UNCHANGED: ${keep}.`,
          change && `CHANGE: ${change}.`,
          subjectParts.length ? `Target details: ${subjectParts.join(', ')}.` : '',
          sceneParts.length ? `Scene: ${sceneParts.join(', ')}.` : '',
          lookParts.length ? `Look: ${lookParts.join(', ')}.` : '',
          'Match the original lighting, perspective, grain and color so the edit blends seamlessly. Do not alter anything outside the requested change.',
        ].filter(Boolean).join('\n')
      : [
          'Chỉnh sửa ảnh đính kèm.',
          keep && `GIỮ NGUYÊN TUYỆT ĐỐI: ${keep}.`,
          change && `THAY ĐỔI: ${change}.`,
          subjectParts.length ? `Chi tiết mong muốn: ${subjectParts.join(', ')}.` : '',
          sceneParts.length ? `Bối cảnh: ${sceneParts.join(', ')}.` : '',
          lookParts.length ? `Phong cách: ${lookParts.join(', ')}.` : '',
          'Khớp ánh sáng, phối cảnh, độ hạt và màu sắc của ảnh gốc để vùng chỉnh sửa hòa hợp tự nhiên. Không thay đổi bất cứ chi tiết nào ngoài phạm vi yêu cầu.',
        ].filter(Boolean).join('\n');
  } else if (platform.style === 'tags') {
    prompt = [...lookParts.slice(0, 1), ...subjectParts, ...sceneParts, ...cameraParts, ...lookParts.slice(1)].join(', ');
  } else if (L) {
    prompt = [
      `${lookParts[0] ? capitalizeFirst(lookParts[0]) + ' of ' : 'An image of '}${subjectParts.join(', ') || '[subject]'}.`,
      sceneParts.length ? `Scene: ${sceneParts.join(', ')}.` : '',
      cameraParts.length ? `Camera: ${cameraParts.join(', ')}.` : '',
      lookParts.length > 1 ? `Look and feel: ${lookParts.slice(1).join(', ')}.` : '',
    ].filter(Boolean).join(' ');
  } else {
    prompt = [
      `Tạo một bức ảnh${lookParts[0] ? ` phong cách ${lookParts[0].toLowerCase()}` : ''}: ${subjectParts.join(', ') || '[chủ thể]'}.`,
      sceneParts.length ? `${capitalizeFirst(sceneParts.join(', '))}.` : '',
      cameraParts.length ? `Máy ảnh: ${cameraParts.join(', ')}.` : '',
      lookParts.length > 1 ? `Hình ảnh: ${lookParts.slice(1).join(', ')}.` : '',
    ].filter(Boolean).join(' ');
  }
  if (opts.characterBlock) prompt = `${prompt}\n\n${opts.characterBlock}`;
  if (clean(spec.extra)) prompt += `${platform.style === 'tags' && opts.mode === 'create' ? ', ' : '\n'}${clean(spec.extra)}`;

  // Tỉ lệ khung hình
  const params: string[] = [];
  const ar = clean(spec.aspect);
  if (ar) {
    if (platform.aspect === 'param-ar') params.push(`--ar ${ar}`);
    else if (platform.aspect === 'size') {
      notes.push(`Kích thước gợi ý cho tỉ lệ ${ar}: ${SDXL_SIZES[ar] ?? 'chọn trong giao diện'} (theo khuyến nghị SDXL).`);
      if (platform.style === 'natural') prompt += L ? ` Aspect ratio ${ar}.` : ` Tỉ lệ khung hình ${ar}.`;
    } else prompt += L ? `\nAspect ratio: ${ar}.` : `\nTỉ lệ khung hình: ${ar}.`;
  }

  // Negative
  let negative = clean(spec.negative);
  if (negative) {
    switch (platform.negative) {
      case 'inline-no':
        params.push(`--no ${negative}`);
        negative = '';
        break;
      case 'sentence':
        prompt += L ? `\nAvoid: ${negative}.` : `\nTránh: ${negative}.`;
        negative = '';
        break;
      case 'none':
        notes.push('Nền tảng này thường không hỗ trợ Negative Prompt: các nội dung cần tránh đã được lược bỏ, hãy mô tả điều mong muốn theo hướng khẳng định.');
        negative = '';
        break;
      case 'field':
        break;
    }
  }

  // Seed
  if (clean(spec.seed)) {
    if (platform.seed === 'param') params.push(`--seed ${clean(spec.seed)}`);
    else if (platform.seed === 'field') notes.push(`Nhập seed ${clean(spec.seed)} vào ô Seed của giao diện.`);
    else notes.push('Nền tảng này không công bố tùy chọn seed; seed được bỏ qua.');
  }
  if (platform.language === 'en') notes.push('Nền tảng hoạt động tốt nhất với tiếng Anh: các lựa chọn có sẵn đã được chuyển sang tiếng Anh; nội dung bạn tự nhập được giữ nguyên.');

  const paramStr = params.join(' ');
  const full = [prompt + (paramStr ? ` ${paramStr}` : ''), negative ? `\nNegative prompt: ${negative}` : ''].join('');
  return { prompt, negative, params: paramStr, notes, full };
}

function capitalizeFirst(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
