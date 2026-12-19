import { describe, expect, it } from 'vitest';
import { createSampleProject } from '../src/data/sampleProject';
import { createCharacter, createScene, describeCharacter, effectiveAttrs, nextCode, referenceSheetPrompt } from '../src/consistency/character';
import { buildSceneImagePrompt, buildSceneVideoPrompt, storyboardScript, totalDuration } from '../src/consistency/scenePrompt';
import { checkContinuity, activeIssueCount } from '../src/consistency/continuity';
import { parseStoryboardJson, storyboardMetaPrompt, STORYBOARD_SCHEMA_EXAMPLE } from '../src/consistency/storyboardJson';
import { defaultLocks, ATTRS } from '../src/consistency/attributes';
import { DEFAULT_VIDEO_PLATFORMS } from '../src/engine/platforms';
import type { Project } from '../src/types';

const sample = (): Project => createSampleProject();

describe('Hồ sơ nhân vật & mã định danh', () => {
  it('mã NV tăng dần, không dùng lại', () => {
    expect(nextCode('NV', ['NV01', 'NV03'])).toBe('NV04');
    const p = sample();
    expect(createCharacter(p).code).toBe('NV04');
  });
  it('khóa mặc định đúng yêu cầu', () => {
    const l = defaultLocks();
    for (const k of ['name', 'age', 'faceShape', 'build', 'skin', 'hairStyle', 'outfit', 'accessories', 'voice']) expect(l[k]).toBe(true);
    expect(l.personality).toBe(false);
    expect(ATTRS.length).toBeGreaterThanOrEqual(27);
  });
});

describe('Dự án mẫu: 10 cảnh, 3 nhân vật', () => {
  const p = sample();
  it('có 10 cảnh, 3 nhân vật, tổng 80 giây', () => {
    expect(p.scenes).toHaveLength(10);
    expect(p.characters).toHaveLength(3);
    expect(totalDuration(p)).toBe(80);
  });
  it('không còn cảnh báo chưa xử lý (dữ liệu mẫu nhất quán)', () => {
    const issues = checkContinuity(p).filter((i) => !i.acknowledged && i.severity !== 'info');
    expect(issues.map((i) => i.message)).toEqual([]);
  });
  it('MỌI cảnh chèn đầy đủ mô tả cố định của từng nhân vật xuất hiện — không dùng "giống cảnh trước"', () => {
    for (const s of p.scenes) {
      const txt = buildSceneVideoPrompt(p, s);
      expect(txt).not.toMatch(/same character as previous|giống cảnh trước|giữ nguyên nhân vật cảnh trước/i);
      for (const ce of s.cast) {
        const c = p.characters.find((x) => x.id === ce.characterId)!;
        expect(txt).toContain(`[${c.code}]`);
        expect(txt).toContain(c.attrs.faceShape);
        expect(txt).toContain(c.attrs.hairStyle);
        expect(txt).toContain(c.attrs.marks);
        expect(txt).toContain(c.attrs.shoes);
        expect(txt).toContain(c.attrs.accessories);
      }
    }
  });
  it('mô tả nhân vật giống hệt nhau giữa các cảnh khi không có ngoại lệ', () => {
    const nv2 = p.characters[1];
    const withNv2 = p.scenes.filter((s) => s.cast.some((c) => c.characterId === nv2.id));
    const descs = new Set(withNv2.map((s) => describeCharacter(nv2, { scene: s })));
    expect(withNv2.length).toBeGreaterThanOrEqual(6);
    expect(descs.size).toBe(1);
  });
  it('thay đổi trang phục có chủ đích (cảnh 6) được áp dụng và ghi lý do', () => {
    const nv1 = p.characters[0];
    const s6 = p.scenes[5];
    const txt = buildSceneVideoPrompt(p, s6);
    expect(txt).toContain('Áo dài lụa xanh ngọc');
    expect(txt).toContain('Lễ trao giải trang trọng');
    expect(txt).not.toContain('Áo blouse trắng');
    // cảnh 1 vẫn dùng trang phục gốc
    expect(buildSceneVideoPrompt(p, p.scenes[0])).toContain('Áo blouse trắng');
    // khuôn mặt vẫn giữ nguyên ở cảnh 6
    expect(txt).toContain(nv1.attrs.faceShape);
  });
  it('mỗi prompt dùng độc lập: có phong cách, bối cảnh, tỉ lệ', () => {
    const txt = buildSceneVideoPrompt(p, p.scenes[3]);
    expect(txt).toContain('[PC01]');
    expect(txt).toContain('[BC01]');
    expect(txt).toContain('16:9');
    expect(buildSceneImagePrompt(p, p.scenes[3])).toContain('KHUNG HÌNH TĨNH');
  });
  it('lời thoại gắn đúng người nói kèm giọng', () => {
    const txt = buildSceneVideoPrompt(p, p.scenes[1]);
    expect(txt).toMatch(/\[NV02\] Bảo \(.*Giọng Hà Nội\): "Em chào cô ạ!/);
  });
  it('nền tảng không có âm thanh: tách lời thoại sang hậu kỳ; Kling có ô negative', () => {
    const kling = DEFAULT_VIDEO_PLATFORMS.find((x) => x.id === 'kling')!;
    const txt = buildSceneVideoPrompt(p, p.scenes[1], { platform: kling });
    expect(txt).toContain('HẬU KỲ ÂM THANH');
    expect(txt).toContain('Negative prompt:');
  });
  it('xuất kịch bản toàn bộ có 10 cảnh', () => {
    const s = storyboardScript(p);
    expect(s.match(/\[CẢNH \d\d\/10/g)).toHaveLength(10);
  });
  it('prompt Character Reference Sheet', () => {
    const t = referenceSheetPrompt(p.characters[0]);
    expect(t).toContain('NV01');
    expect(t).toMatch(/Không mô hình AI nào bảo đảm giống 100%/);
  });
});

describe('Khóa thuộc tính', () => {
  it('thay đổi thuộc tính KHÓA chưa xác nhận bị chặn và báo lỗi', () => {
    const p = sample();
    const nv2 = p.characters[1];
    p.scenes[2].overrides.push({ id: 'ov_x', characterId: nv2.id, attr: 'hairStyle', value: 'Tóc dài vàng', reason: '', confirmed: false });
    const eff = effectiveAttrs(nv2, p.scenes[2]);
    expect(eff.attrs.hairStyle).toBe(nv2.attrs.hairStyle);
    expect(eff.blocked).toHaveLength(1);
    expect(buildSceneVideoPrompt(p, p.scenes[2])).not.toContain('Tóc dài vàng');
    expect(checkContinuity(p).some((i) => i.code === 'lock:ov_x' && i.severity === 'error')).toBe(true);
  });
  it('sau khi xác nhận ngoại lệ thì được áp dụng', () => {
    const p = sample();
    const nv2 = p.characters[1];
    p.scenes[2].overrides.push({ id: 'ov_y', characterId: nv2.id, attr: 'hairStyle', value: 'Đội mũ bảo hộ', reason: 'An toàn thí nghiệm', confirmed: true });
    expect(buildSceneVideoPrompt(p, p.scenes[2])).toContain('Đội mũ bảo hộ');
  });
  it('mở khóa thuộc tính thì thay đổi tự do', () => {
    const p = sample();
    const nv2 = p.characters[1];
    nv2.locks.hairStyle = false;
    p.scenes[2].overrides.push({ id: 'ov_z', characterId: nv2.id, attr: 'hairStyle', value: 'Tóc rối', reason: '', confirmed: false });
    expect(effectiveAttrs(nv2, p.scenes[2]).attrs.hairStyle).toBe('Tóc rối');
  });
});

describe('Kiểm tra tính liên tục', () => {
  it('phát hiện trang phục đổi giữa cảnh mà không xác nhận', () => {
    const p = sample();
    // bỏ ngoại lệ ở cảnh 7 → cảnh 6 (áo dài) sang 7 (blouse) không có xác nhận
    p.scenes[6].overrides = [];
    const codes = checkContinuity(p).filter((i) => i.sceneId === p.scenes[6].id && !i.acknowledged).map((i) => i.code);
    expect(codes.some((c) => c.startsWith('attr-change:outfit'))).toBe(true);
  });
  it('phát hiện mâu thuẫn vị trí / vật đang cầm / thời gian giữa hai cảnh', () => {
    const p = sample();
    const nv2 = p.characters[1].id;
    p.scenes[3].startState.characters[nv2] = { position: 'ngoài hành lang', holding: 'quả bóng', emotion: 'hồi hộp' };
    p.scenes[3].startState.time = 'buổi tối';
    const msgs = checkContinuity(p).filter((i) => i.sceneId === p.scenes[3].id).map((i) => i.code);
    expect(msgs).toContain(`cont-position:${nv2}`);
    expect(msgs).toContain('cont-time');
  });
  it('lời thoại của nhân vật không có trong cảnh → lỗi', () => {
    const p = sample();
    p.scenes[0].dialogue.push({ id: 'dx', characterId: p.characters[2].id, line: 'Xin chào' });
    expect(checkContinuity(p).some((i) => i.code === 'dlg-speaker:dx')).toBe(true);
  });
  it('hai nhân vật trùng trang phục / trùng vị trí → cảnh báo', () => {
    const p = sample();
    p.characters[2].attrs.outfit = p.characters[1].attrs.outfit;
    p.scenes[1].cast[2].position = p.scenes[1].cast[1].position;
    const codes = checkContinuity(p).map((i) => i.code);
    expect(codes.some((c) => c.startsWith('dup-outfit'))).toBe(true);
    expect(codes.some((c) => c.startsWith('same-pos'))).toBe(true);
  });
  it('xác nhận có chủ đích làm cảnh báo không còn tính', () => {
    const p = sample();
    p.scenes[3].startState.time = 'buổi tối';
    const before = activeIssueCount(checkContinuity(p));
    p.scenes[3].acknowledged.push('cont-time');
    expect(activeIssueCount(checkContinuity(p))).toBe(before - 1);
  });
  it('tổng thời lượng lệch mục tiêu', () => {
    const p = sample();
    p.scenes[0].duration = 20;
    expect(checkContinuity(p).some((i) => i.code === 'duration-total')).toBe(true);
  });
});

describe('Nhập storyboard JSON', () => {
  it('meta-prompt chứa schema và mã nhân vật', () => {
    const m = storyboardMetaPrompt(sample(), 'Ý tưởng', 10, 80);
    expect(m).toContain('NV01');
    expect(m).toContain('"scenes"');
  });
  it('nhập JSON hợp lệ (kể cả trong khối ```json) vào storyboard', () => {
    const p = sample();
    const json = '```json\n' + JSON.stringify({ title: 'Thử', scenes: [
      { title: 'A', duration: 6, characters: ['NV01', 'NV02'], location: 'BC01', action: 'Cô và Bảo trò chuyện', dialogue: [{ speaker: 'NV02', line: 'Dạ' }], startState: { time: 'sáng', characters: { NV02: { position: 'trái' } } } },
      { title: 'B', duration: 5, characters: ['NV03'], location: 'Thư viện', action: 'Linh đọc sách', props: ['Cuốn sách đỏ'] },
    ] }) + '\n```';
    const r = parseStoryboardJson(json, p);
    expect(r.errors).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.scenes).toHaveLength(2);
    expect(r.scenes[0].cast).toHaveLength(2);
    expect(r.scenes[0].dialogue[0].characterId).toBe(p.characters[1].id);
    expect(r.newEntities.map((e) => e.code)).toEqual(['BC04', 'DC03']);
  });
  it('báo lỗi cụ thể theo đường dẫn', () => {
    const r = parseStoryboardJson(JSON.stringify({ scenes: [{ title: 'x', duration: -2, characters: 'NV01', dialogue: [{ speaker: 'NV01' }] }] }), sample());
    expect(r.ok).toBe(false);
    expect(r.errors.join('\n')).toContain('scenes[0].duration phải là số dương');
    expect(r.errors.join('\n')).toContain('scenes[0].characters phải là mảng');
    expect(r.errors.join('\n')).toContain('scenes[0].dialogue[0].line bị thiếu');
  });
  it('báo lỗi cú pháp JSON có vị trí', () => {
    const r = parseStoryboardJson('{"scenes": [ {"duration": 5,, } ]}', sample());
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toMatch(/JSON không hợp lệ/);
  });
  it('thiếu mảng scenes', () => {
    expect(parseStoryboardJson('{"a":1}', sample()).errors[0]).toMatch(/scenes/);
  });
  it('mẫu schema tự nhập được', () => {
    expect(parseStoryboardJson(JSON.stringify(STORYBOARD_SCHEMA_EXAMPLE), sample()).ok).toBe(true);
  });
  it('mã nhân vật không tồn tại → cảnh báo, bỏ qua', () => {
    const r = parseStoryboardJson(JSON.stringify({ scenes: [{ duration: 4, characters: ['NV99'], action: 'x' }] }), sample());
    expect(r.ok).toBe(true);
    expect(r.warnings.join(' ')).toContain('NV99');
  });
  it('scene tạo mới có cấu trúc đầy đủ', () => {
    const s = createScene();
    expect(s.startState.characters).toEqual({});
  });
});
