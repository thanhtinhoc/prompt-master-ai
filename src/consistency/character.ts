import type { AttrOverride, Character, Entity, EntityKind, Project, Scene, SceneState } from '../types';
import { ATTR_MAP, ATTRS, BEHAVIOR_KEYS, defaultLocks, VISUAL_KEYS, VOICE_KEYS } from './attributes';
import { clean, uid } from '../lib/text';

export const ENTITY_PREFIX: Record<EntityKind, string> = {
  location: 'BC',
  prop: 'DC',
  vehicle: 'PT',
  style: 'PC',
  palette: 'BM',
  lighting: 'AS',
  voice: 'GN',
};

export const ENTITY_LABEL: Record<EntityKind, string> = {
  location: 'Bối cảnh / Không gian',
  prop: 'Đồ vật / Đạo cụ',
  vehicle: 'Phương tiện',
  style: 'Phong cách hình ảnh',
  palette: 'Bảng màu',
  lighting: 'Ánh sáng',
  voice: 'Giọng nói',
};

/** Sinh mã kế tiếp: NV01, NV02… (không dùng lại mã đã có) */
export function nextCode(prefix: string, existing: string[]): string {
  let max = 0;
  for (const c of existing) {
    const m = c.match(new RegExp(`^${prefix}(\\d+)$`));
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${String(max + 1).padStart(2, '0')}`;
}

export function createCharacter(project: Pick<Project, 'characters'>, attrs: Record<string, string> = {}): Character {
  return {
    id: uid('c_'),
    code: nextCode('NV', project.characters.map((c) => c.code)),
    attrs: { ...attrs },
    locks: defaultLocks(),
    refImages: [],
    consistency: {},
  };
}

export function createEntity(project: Pick<Project, 'entities'>, kind: EntityKind, name: string, description = ''): Entity {
  const prefix = ENTITY_PREFIX[kind];
  return {
    id: uid('e_'),
    code: nextCode(prefix, project.entities.filter((e) => e.kind === kind).map((e) => e.code)),
    kind,
    name,
    description,
    locked: true,
    refImages: [],
  };
}

export function emptyState(): SceneState {
  return { characters: {}, props: {} };
}

export function createScene(partial: Partial<Scene> = {}): Scene {
  return {
    id: uid('s_'),
    title: '',
    duration: 8,
    cast: [],
    propIds: [],
    action: '',
    camera: '',
    cameraMovement: '',
    dialogue: [],
    audio: '',
    startState: emptyState(),
    endState: emptyState(),
    negative: '',
    overrides: [],
    acknowledged: [],
    ...partial,
  };
}

export function charName(c: Character): string {
  return clean(c.attrs.name) || c.code;
}

/**
 * Áp dụng ngoại lệ tại cảnh. Thuộc tính ĐÃ KHÓA chỉ thay đổi khi ngoại lệ
 * được người dùng xác nhận (confirmed). Thuộc tính không khóa thay đổi tự do.
 */
export function effectiveAttrs(c: Character, scene?: Scene): { attrs: Record<string, string>; applied: AttrOverride[]; blocked: AttrOverride[] } {
  const attrs = { ...c.attrs };
  const applied: AttrOverride[] = [];
  const blocked: AttrOverride[] = [];
  for (const ov of scene?.overrides ?? []) {
    if (ov.characterId !== c.id) continue;
    const locked = c.locks[ov.attr] ?? ATTR_MAP.get(ov.attr)?.defaultLocked ?? false;
    if (locked && !ov.confirmed) {
      blocked.push(ov);
      continue;
    }
    attrs[ov.attr] = ov.value;
    applied.push(ov);
  }
  return { attrs, applied, blocked };
}

type Lang = 'vi' | 'en';

const LBL = {
  vi: { role: 'vai trò', age: 'tuổi', fixed: 'MÔ TẢ CỐ ĐỊNH', voice: 'Giọng nói', behavior: 'Phong thái', inScene: 'Trong cảnh này', change: 'Thay đổi có chủ đích tại cảnh này', reason: 'lý do' },
  en: { role: 'role', age: 'age', fixed: 'FIXED DESCRIPTION', voice: 'Voice', behavior: 'Demeanor', inScene: 'In this scene', change: 'Intentional change in this scene', reason: 'reason' },
};

/**
 * Mô tả đầy đủ, độc lập của nhân vật để chèn vào MỖI prompt cảnh.
 * Không dùng các câu kiểu "giống cảnh trước".
 */
export function describeCharacter(c: Character, opts: { scene?: Scene; lang?: Lang; includeVoice?: boolean; includeBehavior?: boolean } = {}): string {
  const lang = opts.lang ?? 'vi';
  const L = LBL[lang];
  const { attrs, applied } = effectiveAttrs(c, opts.scene);
  const label = (k: string) => {
    const d = ATTR_MAP.get(k)!;
    return lang === 'en' ? d.en : d.label;
  };
  const visual = VISUAL_KEYS.filter((k) => clean(attrs[k])).map((k) => `${label(k)}: ${clean(attrs[k])}`);
  const head = `[${c.code}] ${charName(c)}${clean(attrs.role) ? ` (${L.role}: ${clean(attrs.role)})` : ''}`;
  const parts = [`${head} — ${L.fixed}: ${visual.join('; ') || '[chưa có mô tả ngoại hình]'}.`];
  if (opts.includeBehavior) {
    const b = BEHAVIOR_KEYS.filter((k) => clean(attrs[k])).map((k) => `${label(k)}: ${clean(attrs[k])}`);
    if (b.length) parts.push(`${L.behavior}: ${b.join('; ')}.`);
  }
  if (opts.includeVoice) {
    const v = VOICE_KEYS.filter((k) => clean(attrs[k])).map((k) => `${label(k)}: ${clean(attrs[k])}`);
    if (v.length) parts.push(`${L.voice}: ${v.join('; ')}.`);
  }
  if (applied.length) {
    parts.push(`${L.change}: ${applied.map((a) => `${label(a.attr)} → ${a.value}${a.reason ? ` (${L.reason}: ${a.reason})` : ''}`).join('; ')}.`);
  }
  return parts.join(' ');
}

export function getCharacter(p: Project, id: string): Character | undefined {
  return p.characters.find((c) => c.id === id);
}

export function getEntity(p: Project, id?: string): Entity | undefined {
  return id ? p.entities.find((e) => e.id === id) : undefined;
}

/** Hồ sơ nhân vật đầy đủ dạng văn bản (xuất Character Bible) */
export function characterBibleText(c: Character): string {
  const lines = [`${c.code} — ${charName(c)}`];
  for (const a of ATTRS) {
    const v = clean(c.attrs[a.key]);
    if (v) lines.push(`  ${c.locks[a.key] ? '[KHÓA]' : '[MỞ]  '} ${a.label}: ${v}`);
  }
  if (c.consistency.seed) lines.push(`  Seed: ${c.consistency.seed}`);
  if (c.consistency.referenceId) lines.push(`  Reference ID / URL: ${c.consistency.referenceId}`);
  if (c.consistency.platformNotes) lines.push(`  Ghi chú nền tảng: ${c.consistency.platformNotes}`);
  if (c.refImages.length) lines.push(`  Ảnh tham chiếu: ${c.refImages.length} ảnh (${c.refImages.map((r) => r.kind).join(', ')})`);
  return lines.join('\n');
}

/** Meta-Prompt yêu cầu AI tạo Character Reference Sheet */
export function referenceSheetPrompt(c: Character, styleText = ''): string {
  return `# HƯỚNG DẪN: Nếu có ảnh tham chiếu của nhân vật, hãy ĐÍNH KÈM vào cuộc trò chuyện trước khi gửi.

Tạo một CHARACTER REFERENCE SHEET (bảng tham chiếu nhân vật) trên nền trắng trơn, ánh sáng studio đều, không đổ bóng gắt.

${describeCharacter(c, { lang: 'vi', includeBehavior: true })}
${styleText ? `\nPhong cách hình ảnh: ${styleText}\n` : ''}
Bố cục bảng (cùng một nhân vật, cùng trang phục, cùng tỉ lệ cơ thể trong mọi hình):
1. Hàng trên: toàn thân — chính diện, góc 3/4, góc nghiêng 90°, phía sau.
2. Hàng dưới: cận mặt — trung tính, mỉm cười, ngạc nhiên, nghiêm túc.
3. Góc phải: chi tiết phụ kiện, giày, đặc điểm nhận dạng riêng.

Yêu cầu nhất quán:
- Khuôn mặt, kiểu tóc, màu tóc, màu da, trang phục, phụ kiện GIỐNG HỆT nhau ở mọi góc nhìn.
- Không thêm chi tiết trang phục mới, không đổi màu.
- Tỉ lệ khung hình 16:9, độ chi tiết cao.
- Không chữ viết ngoài nhãn ngắn "${c.code}".

Lưu ý: Không mô hình AI nào bảo đảm giống 100%. Hãy chọn kết quả nhất quán nhất để dùng làm ảnh tham chiếu cho các cảnh sau.`;
}
