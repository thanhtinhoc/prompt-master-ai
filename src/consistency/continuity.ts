import type { CharState, Project, Scene } from '../types';
import { charName, effectiveAttrs, getCharacter, getEntity } from './character';
import { ATTR_MAP } from './attributes';
import { clean, normalize } from '../lib/text';
import { totalDuration } from './scenePrompt';

export interface ContinuityIssue {
  code: string; // khóa ổn định để xác nhận "có chủ đích"
  sceneId?: string; // undefined = cấp dự án
  severity: 'error' | 'warning' | 'info';
  message: string;
  hint: string;
  acknowledged?: boolean;
}

const same = (a?: string, b?: string) => normalize(a ?? '') === normalize(b ?? '');
const both = (a?: string, b?: string) => !!clean(a) && !!clean(b);

const STATE_FIELDS: { key: keyof CharState; label: string }[] = [
  { key: 'position', label: 'vị trí' },
  { key: 'direction', label: 'hướng chuyển động' },
  { key: 'holding', label: 'vật đang cầm' },
  { key: 'outfit', label: 'trang phục' },
  { key: 'emotion', label: 'trạng thái cảm xúc' },
];

/**
 * Kiểm tra tính liên tục & nhất quán dựa trên DỮ LIỆU CẤU TRÚC.
 * Chỉ phát hiện những mâu thuẫn có thể xác định từ dữ liệu đã nhập.
 */
export function checkContinuity(p: Project): ContinuityIssue[] {
  const issues: ContinuityIssue[] = [];
  const add = (i: ContinuityIssue) => issues.push(i);
  const n = (s: Scene) => p.scenes.indexOf(s) + 1;

  // ===== Cấp dự án =====
  for (const c of p.characters) {
    const missing = ['faceShape', 'hairStyle', 'outfit'].filter((k) => !clean(c.attrs[k]));
    if (missing.length) add({ code: `profile:${c.id}`, severity: 'warning', message: `Hồ sơ ${c.code} ${charName(c)} thiếu: ${missing.map((k) => ATTR_MAP.get(k)!.label.toLowerCase()).join(', ')}.`, hint: 'Mô tả càng cụ thể, AI càng giữ nhân vật ổn định giữa các cảnh.' });
  }
  for (let i = 0; i < p.characters.length; i++) {
    for (let j = i + 1; j < p.characters.length; j++) {
      const a = p.characters[i];
      const b = p.characters[j];
      if (both(a.attrs.outfit, b.attrs.outfit) && same(a.attrs.outfit, b.attrs.outfit)) add({ code: `dup-outfit:${a.id}:${b.id}`, severity: 'warning', message: `${a.code} và ${b.code} có mô tả trang phục giống hệt nhau.`, hint: 'AI dễ nhầm lẫn hai nhân vật. Hãy tạo khác biệt về màu sắc hoặc kiểu dáng.' });
      if (both(a.attrs.name, b.attrs.name) && same(a.attrs.name, b.attrs.name)) add({ code: `dup-name:${a.id}:${b.id}`, severity: 'error', message: `${a.code} và ${b.code} trùng tên "${a.attrs.name}".`, hint: 'Đặt tên khác nhau để phân biệt lời thoại và hành động.' });
    }
  }
  if (p.targetDuration && p.scenes.length) {
    const tot = totalDuration(p);
    if (Math.abs(tot - p.targetDuration) > 0.5) add({ code: 'duration-total', severity: 'warning', message: `Tổng thời lượng các cảnh (${tot}s) khác thời lượng mục tiêu (${p.targetDuration}s).`, hint: 'Điều chỉnh thời lượng từng cảnh hoặc thời lượng mục tiêu.' });
  }

  // ===== Từng cảnh =====
  p.scenes.forEach((s, idx) => {
    const castIds = new Set(s.cast.map((c) => c.characterId));
    if (!(Number(s.duration) > 0)) add({ code: 'duration', sceneId: s.id, severity: 'error', message: `Cảnh ${n(s)}: thời lượng phải lớn hơn 0.`, hint: 'Nhập số giây cho cảnh.' });
    for (const ce of s.cast) if (!getCharacter(p, ce.characterId)) add({ code: `cast-missing:${ce.characterId}`, sceneId: s.id, severity: 'error', message: `Cảnh ${n(s)}: nhân vật đã bị xóa khỏi dự án nhưng vẫn nằm trong cảnh.`, hint: 'Gỡ nhân vật khỏi cảnh.' });

    // Ngoại lệ thuộc tính khóa chưa được xác nhận
    for (const ov of s.overrides) {
      const c = getCharacter(p, ov.characterId);
      if (!c) continue;
      const locked = c.locks[ov.attr];
      const lbl = ATTR_MAP.get(ov.attr)?.label ?? ov.attr;
      if (locked && !ov.confirmed) add({ code: `lock:${ov.id}`, sceneId: s.id, severity: 'error', message: `Cảnh ${n(s)}: ${c.code} — thuộc tính "${lbl}" đang KHÓA, thay đổi "${ov.value}" chưa được xác nhận nên KHÔNG được áp dụng.`, hint: 'Xác nhận ngoại lệ tại cảnh nếu đây là thay đổi có chủ đích, hoặc xóa thay đổi.' });
      if (!castIds.has(ov.characterId)) add({ code: `ov-notcast:${ov.id}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(s)}: có thay đổi cho ${c.code} nhưng nhân vật không xuất hiện trong cảnh.`, hint: 'Thêm nhân vật vào cảnh hoặc xóa thay đổi.' });
    }

    // Lời thoại
    for (const d of s.dialogue) {
      if (!clean(d.line)) continue;
      if (d.characterId && !castIds.has(d.characterId)) {
        const c = getCharacter(p, d.characterId);
        add({ code: `dlg-speaker:${d.id}`, sceneId: s.id, severity: 'error', message: `Cảnh ${n(s)}: lời thoại của ${c ? `${c.code} ${charName(c)}` : 'nhân vật không tồn tại'} nhưng nhân vật không có trong cảnh.`, hint: 'Thêm nhân vật vào cảnh hoặc gán lời thoại cho đúng người nói.' });
      }
    }

    // Hai nhân vật cùng vị trí
    const pos = new Map<string, string>();
    for (const ce of s.cast) {
      const k = normalize(ce.position ?? '');
      if (!k) continue;
      if (pos.has(k)) {
        const a = getCharacter(p, pos.get(k)!);
        const b = getCharacter(p, ce.characterId);
        add({ code: `same-pos:${ce.characterId}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(s)}: ${a?.code} và ${b?.code} cùng vị trí "${ce.position}".`, hint: 'Phân biệt vị trí (trái/phải/tiền cảnh/hậu cảnh) để AI không nhầm nhân vật.' });
      } else pos.set(k, ce.characterId);
    }

    // Nhân vật trong trạng thái nhưng không trong cảnh; trang phục trạng thái mâu thuẫn hồ sơ
    for (const [label, st] of [['đầu', s.startState], ['cuối', s.endState]] as const) {
      for (const [cid, cs] of Object.entries(st.characters ?? {})) {
        const c = getCharacter(p, cid);
        if (!c) continue;
        const hasData = Object.values(cs).some((v) => clean(v as string));
        if (hasData && !castIds.has(cid)) add({ code: `state-notcast:${label}:${cid}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(s)}: trạng thái ${label} cảnh có ${c.code} nhưng nhân vật không xuất hiện trong cảnh.`, hint: 'Thêm nhân vật vào cảnh hoặc xóa trạng thái.' });
        const eff = effectiveAttrs(c, s).attrs.outfit;
        if (both(cs.outfit, eff) && !same(cs.outfit, eff) && !normalize(eff).includes(normalize(cs.outfit!)) && !normalize(cs.outfit!).includes(normalize(eff))) {
          add({ code: `state-outfit:${label}:${cid}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(s)}: trang phục ${c.code} ở trạng thái ${label} cảnh ("${cs.outfit}") khác hồ sơ đang áp dụng ("${eff}").`, hint: 'Nếu đổi trang phục có chủ đích, hãy tạo ngoại lệ "Trang phục" tại cảnh và xác nhận.' });
        }
      }
    }

    // ===== So sánh với cảnh trước =====
    if (idx === 0) return;
    const prev = p.scenes[idx - 1];
    const a = prev.endState;
    const b = s.startState;
    if (both(a.time, b.time) && !same(a.time, b.time)) add({ code: 'cont-time', sceneId: s.id, severity: 'warning', message: `Cảnh ${n(prev)} → ${n(s)}: thời gian thay đổi ("${a.time}" → "${b.time}").`, hint: 'Xác nhận nếu có bước nhảy thời gian có chủ đích.' });
    if (both(a.lighting, b.lighting) && !same(a.lighting, b.lighting)) add({ code: 'cont-light', sceneId: s.id, severity: 'warning', message: `Cảnh ${n(prev)} → ${n(s)}: ánh sáng thay đổi ("${a.lighting}" → "${b.lighting}").`, hint: 'Giữ ánh sáng liên tục hoặc xác nhận thay đổi.' });
    for (const cid of Object.keys(b.characters ?? {})) {
      const x = a.characters?.[cid];
      const y = b.characters[cid];
      if (!x || !y) continue;
      const c = getCharacter(p, cid);
      if (!c) continue;
      const locationChanged = !!prev.locationId && !!s.locationId && prev.locationId !== s.locationId;
      for (const f of STATE_FIELDS) {
        // Đổi bối cảnh: vị trí/hướng trong khung hình tất yếu thay đổi
        if (locationChanged && (f.key === 'position' || f.key === 'direction')) continue;
        if (both(x[f.key], y[f.key]) && !same(x[f.key], y[f.key])) add({ code: `cont-${f.key}:${cid}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(prev)} → ${n(s)}: ${c.code} ${charName(c)} — ${f.label} cuối cảnh trước "${x[f.key]}" khác đầu cảnh này "${y[f.key]}".`, hint: 'Đồng bộ trạng thái hoặc xác nhận thay đổi có chủ đích.' });
      }
      // Cuối cảnh trước đang cầm vật nhưng đầu cảnh sau không ghi
      if (clean(x.holding) && !clean(y.holding)) add({ code: `cont-holding-lost:${cid}`, sceneId: s.id, severity: 'info', message: `Cảnh ${n(prev)} → ${n(s)}: ${c.code} cuối cảnh trước đang cầm "${x.holding}" nhưng đầu cảnh này không ghi.`, hint: 'Ghi rõ nhân vật còn cầm vật hay đã đặt xuống.' });
    }
    for (const pid of Object.keys(b.props ?? {})) {
      if (both(a.props?.[pid], b.props[pid]) && !same(a.props[pid], b.props[pid])) {
        const e = getEntity(p, pid);
        add({ code: `cont-prop:${pid}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(prev)} → ${n(s)}: trạng thái ${e?.code ?? ''} ${e?.name ?? 'đạo cụ'} thay đổi ("${a.props[pid]}" → "${b.props[pid]}").`, hint: 'Xác nhận nếu đạo cụ thay đổi có chủ đích.' });
      }
    }
    // Trang phục hiệu lực thay đổi giữa hai cảnh liên tiếp
    const prevCast = new Set(prev.cast.map((c) => c.characterId));
    for (const cid of castIds) {
      if (!prevCast.has(cid)) continue;
      const c = getCharacter(p, cid);
      if (!c) continue;
      for (const key of ['outfit', 'hairStyle', 'accessories']) {
        const before = effectiveAttrs(c, prev).attrs[key];
        const now = effectiveAttrs(c, s);
        if (same(before, now.attrs[key])) continue;
        const intentional = now.applied.some((o) => o.attr === key && o.confirmed);
        if (intentional) {
          add({ code: `attr-change-ok:${key}:${cid}`, sceneId: s.id, severity: 'info', message: `Cảnh ${n(s)}: ${c.code} đổi ${ATTR_MAP.get(key)!.label.toLowerCase()} có chủ đích ("${now.attrs[key]}").`, hint: 'Đã xác nhận — các cảnh sau sẽ quay về hồ sơ gốc trừ khi bạn tạo ngoại lệ tiếp.' });
        } else {
          add({ code: `attr-change:${key}:${cid}`, sceneId: s.id, severity: 'warning', message: `Cảnh ${n(prev)} → ${n(s)}: ${c.code} ${charName(c)} ${ATTR_MAP.get(key)!.label.toLowerCase()} thay đổi ("${before}" → "${now.attrs[key]}") mà không có xác nhận tại cảnh ${n(s)}.`, hint: 'Nếu nhân vật vẫn mặc trang phục thay đổi, hãy tạo ngoại lệ tương tự ở cảnh này; nếu quay về trang phục gốc có chủ đích, nhấn "Xác nhận có chủ đích".' });
        }
      }
    }
  });

  // Đánh dấu đã xác nhận
  for (const i of issues) {
    if (!i.sceneId) continue;
    const s = p.scenes.find((x) => x.id === i.sceneId);
    if (s?.acknowledged.includes(i.code)) i.acknowledged = true;
  }
  return issues;
}

export function issuesForScene(all: ContinuityIssue[], sceneId: string) {
  return all.filter((i) => i.sceneId === sceneId);
}

export function activeIssueCount(all: ContinuityIssue[]) {
  return all.filter((i) => !i.acknowledged && i.severity !== 'info').length;
}
