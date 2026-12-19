import type { CharState, DialogueLine, Entity, Project, Scene, SceneState } from '../types';
import { createEntity, createScene, describeCharacter, emptyState } from './character';
import { clean, normalize, uid } from '../lib/text';

/**
 * Định dạng JSON storyboard trao đổi với AI bên ngoài.
 * AI trả về JSON theo schema này → người dùng dán lại → ứng dụng kiểm tra và nhập.
 */
export const STORYBOARD_SCHEMA_EXAMPLE = {
  title: 'Tên video',
  scenes: [
    {
      title: 'Tên ngắn của cảnh',
      duration: 8,
      characters: ['NV01'],
      location: 'BC01 hoặc tên bối cảnh mới',
      props: ['DC01'],
      action: 'Mô tả hành động theo trình tự thời gian',
      camera: 'Trung cảnh, ngang tầm mắt',
      cameraMovement: 'Đẩy máy vào chậm',
      transition: 'Cắt thẳng',
      characterDetails: [{ code: 'NV01', expression: 'mỉm cười', pose: 'đứng', gaze: 'nhìn ra cửa sổ', position: 'bên trái khung hình', action: 'cầm tách trà' }],
      dialogue: [{ speaker: 'NV01', line: 'Lời thoại', tone: 'nhẹ nhàng' }],
      audio: 'Âm thanh môi trường, nhạc nền',
      startState: { time: 'buổi sáng', lighting: 'nắng nhẹ qua cửa sổ', characters: { NV01: { position: 'bên trái', holding: 'tách trà', emotion: 'bình thản' } } },
      endState: { time: 'buổi sáng', lighting: 'nắng nhẹ qua cửa sổ', characters: { NV01: { position: 'giữa phòng', holding: 'tách trà', emotion: 'vui vẻ' } } },
      negative: 'Nội dung cần tránh',
    },
  ],
};

export function storyboardMetaPrompt(p: Project, idea: string, sceneCount: number, totalSeconds: number): string {
  const chars = p.characters.map((c) => `- ${describeCharacter(c, { includeVoice: true })}`).join('\n') || '- (Chưa có nhân vật — hãy đề xuất nhân vật với mã NV01, NV02… và mô tả chi tiết ở phần "newCharacters")';
  const ents = p.entities.map((e) => `- [${e.code}] ${e.name}: ${e.description}`).join('\n') || '- (Chưa có)';
  return `# VAI TRÒ
Bạn là đạo diễn và biên kịch phân cảnh (storyboard artist) chuyên nghiệp cho video AI.

# Ý TƯỞNG VIDEO
"""
${idea.trim() || '[Nhập ý tưởng]'}
"""

# THÔNG SỐ
- Số cảnh: ${sceneCount}
- Tổng thời lượng: ${totalSeconds} giây (tổng duration các cảnh phải bằng con số này)
- Tỉ lệ khung hình: ${p.aspectRatio}

# NHÂN VẬT ĐÃ CÓ (dùng ĐÚNG mã, KHÔNG đổi mô tả)
${chars}

# BỐI CẢNH / ĐẠO CỤ ĐÃ CÓ
${ents}

# NHIỆM VỤ
1. Chia ý tưởng thành đúng ${sceneCount} cảnh có mở đầu – phát triển – cao trào – kết thúc.
2. Mỗi cảnh: chỉ một hành động chính, khả thi trong thời lượng cảnh.
3. Đảm bảo tính liên tục: endState của cảnh trước khớp startState của cảnh sau (vị trí, vật đang cầm, trang phục, thời gian, ánh sáng, cảm xúc).
4. Lời thoại phải gán đúng mã nhân vật có mặt trong cảnh.
5. Không thay đổi ngoại hình, trang phục nhân vật trừ khi kịch bản bắt buộc (nếu có, ghi vào "outfitChange": {"NV01": "mô tả mới — lý do"}).

# ĐỊNH DẠNG ĐẦU RA — BẮT BUỘC
Chỉ trả về MỘT khối JSON hợp lệ (không chú thích, không văn bản ngoài JSON) theo đúng cấu trúc:
\`\`\`json
${JSON.stringify(STORYBOARD_SCHEMA_EXAMPLE, null, 2)}
\`\`\`
- "duration": số giây (số dương).
- "characters": mảng mã nhân vật có mặt.
- "location": mã bối cảnh có sẵn (ví dụ BC01) hoặc tên bối cảnh mới.
- Các trường văn bản viết bằng tiếng Việt.`;
}

export interface ImportResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  scenes: Scene[];
  newEntities: Entity[];
  title?: string;
}

function stripFences(text: string): string {
  const t = text.trim();
  const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (m) return m[1].trim();
  const first = t.search(/[[{]/);
  const lastObj = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  return first >= 0 && lastObj > first ? t.slice(first, lastObj + 1) : t;
}

function jsonErrorPosition(src: string, err: Error): string {
  const m = err.message.match(/position (\d+)/i);
  if (!m) return err.message;
  const pos = Number(m[1]);
  const before = src.slice(0, pos);
  const line = before.split('\n').length;
  const col = pos - before.lastIndexOf('\n');
  return `${err.message} (dòng ${line}, cột ${col})`;
}

const str = (v: unknown) => (typeof v === 'string' ? v : v === undefined || v === null ? '' : String(v));

/** Kiểm tra cấu trúc JSON, báo lỗi cụ thể theo đường dẫn, chuyển thành Scene[] */
export function parseStoryboardJson(text: string, p: Project): ImportResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const newEntities: Entity[] = [];
  const src = stripFences(text);
  if (!src) return { ok: false, errors: ['Chưa có nội dung JSON.'], warnings, scenes: [], newEntities };
  let data: unknown;
  try {
    data = JSON.parse(src);
  } catch (e) {
    return { ok: false, errors: [`JSON không hợp lệ: ${jsonErrorPosition(src, e as Error)}`], warnings, scenes: [], newEntities };
  }
  const root = (Array.isArray(data) ? { scenes: data } : data) as Record<string, unknown>;
  if (!root || typeof root !== 'object' || !Array.isArray(root.scenes)) {
    return { ok: false, errors: ['Thiếu mảng "scenes" ở cấp gốc (hoặc JSON gốc phải là một mảng các cảnh).'], warnings, scenes: [], newEntities };
  }
  if (root.scenes.length === 0) errors.push('"scenes" là mảng rỗng.');

  const codeToChar = new Map(p.characters.map((c) => [c.code.toUpperCase(), c]));
  const nameToChar = new Map(p.characters.map((c) => [normalize(c.attrs.name ?? ''), c]));
  const allEntities = [...p.entities];
  const findChar = (ref: string) => codeToChar.get(ref.trim().toUpperCase()) ?? nameToChar.get(normalize(ref));
  const findOrCreateEntity = (ref: string, kind: 'location' | 'prop', path: string) => {
    const r = clean(ref);
    if (!r) return undefined;
    const ex = allEntities.find((e) => e.code.toUpperCase() === r.toUpperCase() || normalize(e.name) === normalize(r));
    if (ex) return ex;
    if (/^(BC|DC)\d+$/i.test(r)) {
      warnings.push(`${path}: mã "${r}" không tồn tại trong dự án — bỏ qua.`);
      return undefined;
    }
    const e = createEntity({ entities: allEntities }, kind, r, '');
    allEntities.push(e);
    newEntities.push(e);
    warnings.push(`${path}: tạo mới ${kind === 'location' ? 'bối cảnh' : 'đạo cụ'} ${e.code} "${r}" (cần bổ sung mô tả).`);
    return e;
  };
  const toState = (v: unknown, path: string): SceneState => {
    const st = emptyState();
    if (v === undefined || v === null) return st;
    if (typeof v !== 'object') {
      errors.push(`${path} phải là object.`);
      return st;
    }
    const o = v as Record<string, unknown>;
    st.time = str(o.time);
    st.lighting = str(o.lighting);
    if (o.characters && typeof o.characters === 'object') {
      for (const [code, cs] of Object.entries(o.characters as Record<string, unknown>)) {
        const c = findChar(code);
        if (!c) {
          warnings.push(`${path}.characters: không tìm thấy nhân vật "${code}" — bỏ qua.`);
          continue;
        }
        const x = (cs ?? {}) as Record<string, unknown>;
        const state: CharState = { position: str(x.position), direction: str(x.direction), holding: str(x.holding), outfit: str(x.outfit), emotion: str(x.emotion) };
        st.characters[c.id] = state;
      }
    }
    if (o.props && typeof o.props === 'object') {
      for (const [ref, val] of Object.entries(o.props as Record<string, unknown>)) {
        const e = findOrCreateEntity(ref, 'prop', `${path}.props`);
        if (e) st.props[e.id] = str(val);
      }
    }
    return st;
  };

  const scenes: Scene[] = [];
  (root.scenes as unknown[]).forEach((raw, i) => {
    const path = `scenes[${i}]`;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      errors.push(`${path} phải là object.`);
      return;
    }
    const o = raw as Record<string, unknown>;
    const duration = Number(o.duration);
    if (o.duration === undefined) errors.push(`${path}.duration bị thiếu.`);
    else if (!Number.isFinite(duration) || duration <= 0) errors.push(`${path}.duration phải là số dương (nhận được: ${JSON.stringify(o.duration)}).`);
    if (o.characters !== undefined && !Array.isArray(o.characters)) errors.push(`${path}.characters phải là mảng mã nhân vật.`);
    if (o.dialogue !== undefined && !Array.isArray(o.dialogue)) errors.push(`${path}.dialogue phải là mảng.`);
    if (!clean(str(o.action)) && !clean(str(o.title))) warnings.push(`${path}: thiếu "action" và "title".`);

    const cast = (Array.isArray(o.characters) ? o.characters : []).map((ref: unknown) => {
      const c = findChar(str(ref));
      if (!c) warnings.push(`${path}.characters: không tìm thấy nhân vật "${str(ref)}" — bỏ qua.`);
      return c;
    }).filter(Boolean).map((c) => ({ characterId: c!.id } as Scene['cast'][number]));
    if (Array.isArray(o.characterDetails)) {
      for (const [j, d] of (o.characterDetails as Record<string, unknown>[]).entries()) {
        const c = findChar(str(d?.code));
        if (!c) {
          warnings.push(`${path}.characterDetails[${j}]: không tìm thấy "${str(d?.code)}".`);
          continue;
        }
        let ce = cast.find((x) => x.characterId === c.id);
        if (!ce) {
          ce = { characterId: c.id };
          cast.push(ce);
        }
        Object.assign(ce, { expression: str(d.expression), pose: str(d.pose), gaze: str(d.gaze), position: str(d.position), action: str(d.action) });
      }
    }
    const dialogue: DialogueLine[] = [];
    if (Array.isArray(o.dialogue)) {
      (o.dialogue as Record<string, unknown>[]).forEach((d, j) => {
        if (!d || typeof d !== 'object') {
          errors.push(`${path}.dialogue[${j}] phải là object {speaker, line}.`);
          return;
        }
        if (!clean(str(d.line))) {
          errors.push(`${path}.dialogue[${j}].line bị thiếu.`);
          return;
        }
        const sp = str(d.speaker);
        const c = sp ? findChar(sp) : undefined;
        if (sp && !c && !/dan chuyen|narrator/.test(normalize(sp))) warnings.push(`${path}.dialogue[${j}]: người nói "${sp}" không có trong dự án — gán cho Người dẫn chuyện.`);
        dialogue.push({ id: uid('d_'), characterId: c?.id ?? '', line: str(d.line), tone: str(d.tone) });
      });
    }
    const loc = findOrCreateEntity(str(o.location), 'location', `${path}.location`);
    const propIds = (Array.isArray(o.props) ? o.props : []).map((r: unknown) => findOrCreateEntity(str(r), 'prop', `${path}.props`)).filter(Boolean).map((e) => e!.id);
    const overrides: Scene['overrides'] = [];
    if (o.outfitChange && typeof o.outfitChange === 'object') {
      for (const [code, v] of Object.entries(o.outfitChange as Record<string, unknown>)) {
        const c = findChar(code);
        if (!c) continue;
        const [value, reason] = str(v).split(/\s+—\s+|\s+-\s+/);
        overrides.push({ id: uid('o_'), characterId: c.id, attr: 'outfit', value: clean(value), reason: clean(reason) || 'Theo kịch bản AI đề xuất', confirmed: false });
        warnings.push(`${path}: AI đề xuất đổi trang phục ${c.code} — cần bạn xác nhận ngoại lệ tại cảnh.`);
      }
    }
    scenes.push(
      createScene({
        title: str(o.title),
        duration: Number.isFinite(duration) && duration > 0 ? duration : 8,
        cast,
        locationId: loc?.id,
        propIds,
        action: str(o.action),
        camera: str(o.camera),
        cameraMovement: str(o.cameraMovement),
        transition: str(o.transition),
        dialogue,
        audio: str(o.audio),
        startState: toState(o.startState, `${path}.startState`),
        endState: toState(o.endState, `${path}.endState`),
        negative: str(o.negative),
        overrides,
      }),
    );
  });
  return { ok: errors.length === 0, errors, warnings, scenes, newEntities, title: str(root.title) || undefined };
}
