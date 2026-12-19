import { describe, expect, it } from 'vitest';
import { createSkknProject } from '../src/skkn/model';
import { applySimpleSolutions, effectiveSimple, setSimpleTask, simplePrompt, simpleTaskOf, simpleTodo } from '../src/skkn/simple';
import { detectConflicts } from '../src/skkn/checks';

const TITLE = 'Một số biện pháp giúp học sinh lớp 4 học tốt phân số';
const base = () => ({ ...setSimpleTask(createSkknProject(), 'write'), title: TITLE });

describe('SKKN – chế độ đơn giản', () => {
  it('mặc định là "Viết SKKN"; chọn việc chỉ giữ một nhu cầu', () => {
    expect(simpleTaskOf(createSkknProject())).toBe('write');
    const p = setSimpleTask(createSkknProject(), 'ideate');
    expect(p.needs).toEqual(['ideate']);
    expect(p.hasTitle).toBe(false);
    expect(simpleTaskOf(setSimpleTask(p, 'council'))).toBe('council');
  });
  it('tự nhận cấp học, môn, vị trí từ tên nhưng không ghi đè dữ liệu người dùng', () => {
    const e = effectiveSimple(base());
    expect(e.info.level).toBe('Tiểu học');
    expect(e.info.subject).toBe('Toán');
    expect(e.info.position).toBe('Giáo viên dạy Toán');
    const own = effectiveSimple({ ...base(), info: { level: 'THCS', position: 'Tổ trưởng' } });
    expect(own.info.level).toBe('THCS');
    expect(own.info.position).toBe('Tổ trưởng');
  });
  it('chưa có giải pháp → chỉ lập đề cương, không viết như đã làm', () => {
    const r = simplePrompt(base());
    expect(r.label).toMatch(/đề cương/i);
    expect(r.text).toContain(`"${TITLE}"`);
    expect(r.text).toMatch(/KHÔNG viết như thể sáng kiến đã thực hiện xong/);
  });
  it('mỗi dòng một giải pháp; giữ ô nhập nguyên văn (kể cả dòng trống đang gõ)', () => {
    const p = applySimpleSolutions(base(), '1. Trò chơi khởi động\n- Phiếu phân hóa\n', 'done');
    expect(p.solutions.map((s) => s.name)).toEqual(['Trò chơi khởi động', 'Phiếu phân hóa']);
    expect(p.info.simpleSolutions).toBe('1. Trò chơi khởi động\n- Phiếu phân hóa\n');
    const r = simplePrompt(p);
    expect(r.label).toBe('Viết SKKN theo tên đã có');
    expect(r.text).toMatch(/Giải pháp 1: Trò chơi khởi động — TRẠNG THÁI: ĐÃ THỰC HIỆN/);
    expect(r.text).toMatch(/\[CẦN BỔ SUNG/);
  });
  it('giữ chi tiết giải pháp đã nhập ở chế độ đầy đủ khi trùng tên', () => {
    let p = applySimpleSolutions(base(), 'Trò chơi khởi động', 'done');
    p = { ...p, solutions: [{ ...p.solutions[0], steps: 'Bước 1, bước 2', result: '30/35 em hứng thú' }] };
    p = applySimpleSolutions(p, 'Trò chơi khởi động\nPhiếu phân hóa', 'done');
    expect(p.solutions[0].steps).toBe('Bước 1, bước 2');
    expect(p.solutions).toHaveLength(2);
  });
  it('chuyển sang "dự kiến" thì xóa kết quả, không còn mâu thuẫn', () => {
    let p = applySimpleSolutions(base(), 'Trò chơi khởi động', 'done');
    p = { ...p, solutions: [{ ...p.solutions[0], result: 'Tăng 20%' }] };
    p = applySimpleSolutions(p, 'Trò chơi khởi động', 'planned');
    expect(p.solutions[0].result).toBe('');
    expect(simplePrompt(p).text).toMatch(/TRẠNG THÁI: DỰ KIẾN/);
    expect(detectConflicts(p).filter((x) => x.severity === 'error')).toHaveLength(0);
  });
  it('báo việc bắt buộc còn thiếu', () => {
    expect(simpleTodo(setSimpleTask(createSkknProject(), 'write')).some((t) => t.required && /tên sáng kiến/i.test(t.text))).toBe(true);
    const up = { ...setSimpleTask(createSkknProject(), 'upgrade'), title: TITLE };
    expect(simpleTodo(up).some((t) => t.required && /Tải tệp Word\/PDF hoặc dán bài/.test(t.text))).toBe(true);
    expect(simpleTodo({ ...up, draft: 'Nội dung' }).some((t) => t.required)).toBe(false);
    expect(simpleTodo(setSimpleTask(createSkknProject(), 'ideate')).some((t) => t.required)).toBe(false);
  });
  it('nâng cấp / phản biện đưa bài đã dán vào câu lệnh, giữ nguyên tên', () => {
    const p = { ...setSimpleTask(createSkknProject(), 'upgrade'), title: TITLE, draft: 'NỘI DUNG BÀI CŨ' };
    expect(simplePrompt(p).text).toContain('NỘI DUNG BÀI CŨ');
    const c = simplePrompt(setSimpleTask(p, 'council'));
    expect(c.text).toContain('NỘI DUNG BÀI CŨ');
    expect(c.text).toContain(`"${TITLE}"`);
  });
});
