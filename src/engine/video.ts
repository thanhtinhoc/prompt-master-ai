import type { VideoPlatform } from './platforms';
import { tr } from './image';
import { clean } from '../lib/text';
import { DEFAULT_VIDEO_NEGATIVE } from './imageData';

export interface VideoSpec {
  type: string;
  idea: string;
  topic: string;
  script: string;
  totalDuration: string;
  sceneCount: string;
  sceneDuration: string;
  characters: string;
  setting: string;
  action: string;
  expression: string;
  cameraAngle: string;
  cameraMove: string;
  characterMove: string;
  light: string;
  style: string;
  pacing: string;
  transition: string;
  dialogue: string;
  language: string;
  voice: string;
  region: string;
  ambience: string;
  music: string;
  sfx: string;
  lipSync: boolean;
  firstFrame: string;
  lastFrame: string;
  aspect: string;
  negative: string;
}

export const EMPTY_VIDEO_SPEC: VideoSpec = {
  type: 'Text to Video', idea: '', topic: '', script: '', totalDuration: '8', sceneCount: '1', sceneDuration: '', characters: '', setting: '', action: '', expression: '', cameraAngle: '', cameraMove: '', characterMove: '', light: '', style: '', pacing: '', transition: '', dialogue: '', language: 'Tiếng Việt', voice: '', region: '', ambience: '', music: '', sfx: '', lipSync: false, firstFrame: '', lastFrame: '', aspect: '16:9', negative: DEFAULT_VIDEO_NEGATIVE,
};

export interface VideoPromptOutput {
  prompt: string;
  negative: string;
  notes: string[];
  full: string;
  warnings: string[];
}

export function buildVideoPrompt(s: VideoSpec, platform: VideoPlatform, lang: 'vi' | 'en' = 'vi'): VideoPromptOutput {
  const t = (v: string) => tr(v, lang);
  const L = lang === 'en';
  const notes = [platform.notes, `Thời lượng mỗi clip trên ${platform.name}: ${platform.clipSeconds}.`];
  const warnings: string[] = [];
  const total = Number(s.totalDuration) || 0;
  const count = Math.max(1, Number(s.sceneCount) || 1);
  if (count > 1) warnings.push(`Video có ${count} phân cảnh: nên dùng trình Quản lý phân cảnh để tạo prompt riêng cho từng cảnh và giữ nhân vật đồng nhất.`);
  if (s.sceneDuration && total && Number(s.sceneDuration) * count !== total) warnings.push(`Tổng thời lượng (${total}s) khác số cảnh × thời lượng cảnh (${count} × ${s.sceneDuration}s = ${count * Number(s.sceneDuration)}s).`);
  if (/tiktok|shorts|reels/i.test(s.type) && s.aspect && s.aspect !== '9:16') warnings.push('Video TikTok/Shorts/Reels thường dùng tỉ lệ 9:16.');

  const H = (vi: string, en: string) => (L ? en : vi);
  const lines: string[] = [];
  const push = (label: [string, string], v: string) => {
    const c = clean(v);
    if (c) lines.push(`${H(label[0], label[1])}: ${c}`);
  };
  push(['Loại video', 'Video type'], s.type);
  push(['Ý tưởng', 'Concept'], s.idea);
  push(['Chủ đề', 'Theme'], s.topic);
  push(['Nhân vật (mô tả cố định)', 'Characters (fixed description)'], s.characters);
  push(['Bối cảnh', 'Setting'], s.setting);
  push(['Hành động', 'Action'], s.action);
  push(['Biểu cảm', 'Expression'], t(s.expression));
  push(['Chuyển động nhân vật', 'Character motion'], s.characterMove);
  push(['Góc máy', 'Camera angle'], t(s.cameraAngle));
  push(['Chuyển động camera', 'Camera movement'], t(s.cameraMove));
  push(['Ánh sáng', 'Lighting'], t(s.light));
  push(['Phong cách', 'Visual style'], t(s.style));
  push(['Nhịp dựng', 'Pacing'], t(s.pacing));
  if (count > 1) push(['Chuyển cảnh', 'Transitions'], t(s.transition));
  push(['Khung hình đầu', 'First frame'], s.firstFrame);
  push(['Khung hình cuối', 'Last frame'], s.lastFrame);
  push(['Kịch bản', 'Script'], s.script);

  if (platform.audio) {
    if (clean(s.dialogue)) {
      const voice = [s.voice, s.region && s.region !== 'Không yêu cầu' ? H(`giọng ${s.region}`, `${s.region} Vietnamese accent`) : ''].filter(Boolean).join(', ');
      lines.push(`${H('Lời thoại', 'Dialogue')} (${clean(s.language)}${voice ? `; ${voice}` : ''}): ${clean(s.dialogue)}`);
      if (s.lipSync) lines.push(H('Khẩu hình miệng đồng bộ chính xác với lời thoại.', 'Accurate lip-sync with the dialogue.'));
    }
    push(['Âm thanh môi trường', 'Ambient sound'], s.ambience);
    push(['Nhạc nền', 'Music'], s.music);
    push(['Hiệu ứng âm thanh', 'Sound effects'], s.sfx);
  } else if (clean(s.dialogue) || clean(s.music) || clean(s.ambience)) {
    notes.push(`${platform.name} thường không tạo âm thanh trong video: lời thoại/âm thanh được tách ra phần "Hậu kỳ âm thanh" để bạn lồng tiếng sau.`);
  }
  push(['Thời lượng', 'Duration'], s.totalDuration ? `${s.totalDuration} ${H('giây', 'seconds')}` : '');
  push(['Tỉ lệ khung hình', 'Aspect ratio'], s.aspect);

  let prompt = lines.join('\n');
  let negative = clean(s.negative);
  if (negative) {
    if (platform.negative === 'sentence') {
      prompt += `\n${H('Tránh', 'Avoid')}: ${negative}`;
      negative = '';
    } else if (platform.negative === 'none') {
      notes.push(`${platform.name} khuyến nghị mô tả khẳng định; Negative Prompt đã được lược bỏ.`);
      negative = '';
    }
  }
  let post = '';
  if (!platform.audio && (clean(s.dialogue) || clean(s.music) || clean(s.ambience) || clean(s.sfx))) {
    post = [`\n\n--- ${H('HẬU KỲ ÂM THANH (dùng cho phần mềm dựng/lồng tiếng)', 'AUDIO POST-PRODUCTION')} ---`, s.dialogue && `${H('Lời thoại', 'Dialogue')}: ${clean(s.dialogue)}`, s.voice && `${H('Giọng', 'Voice')}: ${clean(s.voice)} ${s.region ? `(${s.region})` : ''}`, s.ambience && `${H('Âm thanh môi trường', 'Ambience')}: ${clean(s.ambience)}`, s.music && `${H('Nhạc nền', 'Music')}: ${clean(s.music)}`, s.sfx && `${H('Hiệu ứng', 'SFX')}: ${clean(s.sfx)}`].filter(Boolean).join('\n');
  }
  const full = `${prompt}${negative ? `\n\nNegative prompt: ${negative}` : ''}${post}`;
  return { prompt, negative, notes, full, warnings };
}
