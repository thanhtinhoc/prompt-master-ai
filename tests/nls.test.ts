/**
 * LƯU Ý: Toàn bộ mã và nội dung trong tệp này là DỮ LIỆU GIẢ LẬP DÙNG ĐỂ KIỂM THỬ,
 * không phải trích từ tài liệu chính thức và không được đưa vào ứng dụng.
 */
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { emptyKb, defaultInput, tiersForGrade, createPlanRow, type KnowledgeBase } from '../src/nls/model';
import { extractNlsCandidates, extractAiCandidates, importRows, parseCsv, rowsFromMatrix, findConflicts, mergeCandidates } from '../src/nls/extract';
import { filterForLesson, reviewIntegration, planStats, NO_MATCH_MESSAGE } from '../src/nls/engine';
import { integrationMetaPrompt, selectedFromFilter, NLS_ACTIONS, reviewMetaPrompt } from '../src/nls/prompts';
import { sha256 } from '../src/docs/extract';
import { kvGet, kvSet } from '../src/store/db';

const DOC = { id: 'doc_test', name: 'TAI_LIEU_KIEM_THU.pdf' };
const NLS_TEXT = `[Trang 12]
1. Khai thác dữ liệu và thông tin
1.1. Duyệt, tìm kiếm và lọc dữ liệu
1.1.CB1a Nêu được nhu cầu tìm kiếm thông tin đơn giản (giả lập kiểm thử)
khi được hướng dẫn.
1.1.CB2a Thực hiện tìm kiếm thông tin trên máy tính theo từ khóa (giả lập kiểm thử).
[Trang 13]
2. Giao tiếp và hợp tác
2.1. Tương tác thông qua công nghệ số
2.1.CB1a Nhận biết được cách chào hỏi lịch sự khi trao đổi qua tranh ảnh (giả lập kiểm thử).
2.1.CB2a Trao đổi lịch sự với bạn bè qua thư điện tử trên Internet (giả lập kiểm thử).`;
const AI_TEXT = `[Trang 40]
NLa – Tư duy lấy con người làm trung tâm
Lớp 2
D1. Nhận biết máy móc thông minh
2.D1.1 Kể được tên một số đồ vật có thể nói chuyện với con người (giả lập kiểm thử).
2.D1.MR1 Thảo luận về đồ chơi thông minh trong gia đình (giả lập kiểm thử).
Lớp 3
3.B2.1 Phân biệt được tranh do người vẽ và tranh do máy tạo ra (giả lập kiểm thử).`;

function kb(): KnowledgeBase {
  const k = emptyKb();
  k.docs.push({ id: DOC.id, fileId: 'f', name: DOC.name, category: 'Khung năng lực số', issuer: '', number: '', date: '', level: 'Tiểu học', grades: '1-5', subject: '', scope: '', version: '', status: 'verified', hash: 'x', text: '', pages: 2, size: 1, addedAt: 0, useAsBasis: true, warnings: [] });
  k.nls = extractNlsCandidates(NLS_TEXT, DOC, 'Tiểu học').map((x) => ({ ...x, verified: true }));
  k.ai = extractAiCandidates(AI_TEXT, DOC, 'Tiểu học').map((x) => ({ ...x, verified: true }));
  k.atm = [{ id: 'atm1', topic: 'Mật khẩu và bảo vệ tài khoản', title: 'Giữ bí mật mật khẩu (giả lập)', content: 'Không chia sẻ mật khẩu cho người lạ, giữ bí mật mật khẩu', grades: '3-5', level: 'Tiểu học', source: { ...DOC, docId: DOC.id, docName: DOC.name, page: 1, section: '' }, verified: true }];
  return k;
}

describe('Trích xuất ứng viên mã', () => {
  it('trích mã NLS nguyên văn, có trang, miền, thành phần, chưa xác minh', () => {
    const xs = extractNlsCandidates(NLS_TEXT, DOC, 'Tiểu học');
    expect(xs.map((x) => x.code)).toEqual(['1.1.CB1a', '1.1.CB2a', '2.1.CB1a', '2.1.CB2a']);
    expect(xs[0].text).toBe('Nêu được nhu cầu tìm kiếm thông tin đơn giản (giả lập kiểm thử) khi được hướng dẫn.');
    expect(xs[0].source.page).toBe(12);
    expect(xs[2].source.page).toBe(13);
    expect(xs[0].domainName).toBe('Khai thác dữ liệu và thông tin');
    expect(xs[0].componentName).toBe('Duyệt, tìm kiếm và lọc dữ liệu');
    expect(xs.every((x) => !x.verified)).toBe(true);
  });
  it('trích yêu cầu AI, phân biệt cốt lõi / mở rộng, lớp, năng lực', () => {
    const xs = extractAiCandidates(AI_TEXT, DOC, 'Tiểu học');
    expect(xs.map((x) => x.code)).toEqual(['2.D1.1', '2.D1.MR1', '3.B2.1']);
    expect(xs[1].extension).toBe(true);
    expect(xs[0].extension).toBe(false);
    expect(xs[0].grade).toBe(2);
    expect(xs[2].grade).toBe(3);
    expect(xs[0].competency).toBe('NLa');
    expect(xs[0].topicName).toBe('Nhận biết máy móc thông minh');
  });
  it('văn bản không có mã → không tạo mã nào', () => {
    expect(extractNlsCandidates('Tài liệu không có bảng mã.', DOC, 'Tiểu học')).toEqual([]);
    expect(extractAiCandidates('Không có yêu cầu.', DOC, 'Tiểu học')).toEqual([]);
  });
  it('nhập CSV: từ chối mã sai định dạng, không nhầm hệ thống', () => {
    const rows = rowsFromMatrix(parseCsv('Mã;Nội dung;Bậc\n1.1.CB1a;Nội dung A (giả lập);CB1\n2.D1.1;Đây là mã AI;\n'));
    const r = importRows(rows, 'nls', DOC, 'Tiểu học');
    expect(r.items).toHaveLength(1);
    expect(r.errors[0]).toMatch(/không đúng dạng mã năng lực số/);
    const r2 = importRows(rows, 'ai', DOC, 'Tiểu học');
    expect(r2.items).toHaveLength(1);
    expect(r2.errors[0]).toMatch(/không đúng dạng yêu cầu giáo dục AI/);
  });
  it('phát hiện xung đột nội dung giữa nguồn và bỏ trùng khi hợp nhất', () => {
    const k = kb();
    const dup = { ...k.nls[0], id: 'z', text: 'Nội dung khác (giả lập)', source: { ...k.nls[0].source, docId: 'doc2', docName: 'Bản khác.pdf' } };
    k.nls.push(dup);
    expect(findConflicts(k)[0]).toMatch(/1\.1\.CB1a/);
    const m = mergeCandidates(k.nls, [k.nls[0]]);
    expect(m.added).toBe(0);
  });
  it('phát hiện tài liệu trùng bằng mã băm SHA-256', async () => {
    const a = new TextEncoder().encode('cùng nội dung').buffer as ArrayBuffer;
    const b = new TextEncoder().encode('cùng nội dung').buffer as ArrayBuffer;
    const c = new TextEncoder().encode('khác').buffer as ArrayBuffer;
    expect(await sha256(a)).toBe(await sha256(b));
    expect(await sha256(a)).not.toBe(await sha256(c));
  });
});

describe('Lọc theo khối lớp', () => {
  const base = () => ({ ...defaultInput(), subject: 'Tin học', lessonName: 'Tìm kiếm thông tin', requirements: 'Nêu được nhu cầu tìm kiếm thông tin; thực hiện tìm kiếm thông tin theo từ khóa', content: 'Học sinh tìm kiếm thông tin đơn giản theo từ khóa', conditions: { ...defaultInput().conditions, devices: 'perStudent' as const, computerLab: true } });
  it('lớp 3 chỉ dùng CB1', () => {
    expect(tiersForGrade(kb(), 'Tiểu học', 3)).toEqual(['CB1']);
    const r = filterForLesson(kb(), { ...base(), grade: 3 });
    expect(r.nls.length).toBeGreaterThan(0);
    expect(r.nls.every((c) => c.item.tier === 'CB1')).toBe(true);
  });
  it('lớp 4 chỉ dùng CB2', () => {
    const r = filterForLesson(kb(), { ...base(), grade: 4 });
    expect(r.nls.length).toBeGreaterThan(0);
    expect(r.nls.every((c) => c.item.tier === 'CB2')).toBe(true);
  });
  it('yêu cầu AI lọc đúng lớp', () => {
    const r = filterForLesson(kb(), { ...base(), grade: 2, kinds: { nls: false, ai: true, atm: false }, requirements: 'Kể được tên đồ vật có thể nói chuyện với con người; đồ chơi thông minh', content: '' });
    expect(r.ai.map((c) => c.item.code).sort()).toEqual(['2.D1.1', '2.D1.MR1']);
    expect(r.ai.find((c) => c.item.code === '2.D1.MR1')!.flags.join()).toMatch(/MỞ RỘNG/);
  });
  it('bài không cần tích hợp → "Chưa xác định được nội dung tích hợp phù hợp"', () => {
    const r = filterForLesson(kb(), { ...base(), grade: 3, lessonName: 'Phép cộng có nhớ', requirements: 'Thực hiện phép cộng có nhớ trong phạm vi 100', content: 'Học sinh làm bài tập cộng' });
    expect(r.nls).toHaveLength(0);
    expect(r.messages.join(' ')).toContain(NO_MATCH_MESSAGE);
  });
  it('không có thiết bị → mục cần thiết bị bị đánh dấu không dùng được', () => {
    const r = filterForLesson(kb(), { ...base(), grade: 4, conditions: { ...defaultInput().conditions, devices: 'none', computerLab: false, internet: 'none' } });
    const c = r.nls.find((x) => x.item.code === '1.1.CB2a')!;
    expect(c.usable).toBe(false);
    expect(c.flags.join()).toMatch(/thiết bị/);
  });
  it('cấp học chưa có tài liệu → thông báo thiếu, không suy ra mã', () => {
    const r = filterForLesson(kb(), { ...base(), level: 'THCS', grade: 7 });
    expect(r.nls).toHaveLength(0);
    expect(r.messages.join()).toContain('Chưa có đủ tài liệu chuẩn cho cấp học này. Vui lòng bổ sung tài liệu để đối chiếu.');
  });
  it('mục chưa xác minh không được dùng mặc định', () => {
    const k = kb();
    k.nls = k.nls.map((x) => ({ ...x, verified: false }));
    expect(filterForLesson(k, { ...base(), grade: 3 }).nls).toHaveLength(0);
  });
});

describe('Rà soát hồ sơ đã tích hợp', () => {
  const k = kb();
  it('mã không tồn tại, sai khối, nhầm hệ thống, GV thay HS, HS thụ động, mã ATM tự đặt', () => {
    const text = [
      'Hoạt động 1: Học sinh thực hiện tìm kiếm theo từ khóa, sản phẩm là phiếu kết quả (NLS 1.1.CB2a).',
      'Hoạt động 2: Năng lực số 9.9.CB1z — học sinh làm phiếu.',
      'Hoạt động 3: Giáo dục AI 1.1.CB2a học sinh trình bày sản phẩm.',
      'Hoạt động 4: Giáo viên trình chiếu PowerPoint (NLS 2.1.CB2a).',
      'Hoạt động 5: Học sinh xem video về AI (giáo dục AI 3.B2.1), đánh giá qua nhận xét.',
      'Hoạt động 6: An toàn mạng ATM1 — học sinh làm phiếu.',
    ].join('\n');
    const r = reviewIntegration(text, k, { level: 'Tiểu học', grade: 4 });
    const cls = (line: number) => r.rows.filter((x) => x.line === line).flatMap((x) => x.classes);
    expect(cls(1)).toEqual(['Phù hợp']);
    expect(cls(2)).toContain('Mã không tồn tại trong kho');
    expect(cls(3)).toContain('Nhầm hệ thống mã');
    expect(cls(4)).toContain('Hoạt động của giáo viên, không phải học sinh');
    expect(cls(5)).toContain('Học sinh thụ động, chưa thể hiện năng lực');
    expect(cls(5)).toContain('Sai khối lớp / bậc'); // 3.B2.1 là lớp 3
    expect(cls(6)).toContain('Mã không tồn tại trong kho');
    const r3 = reviewIntegration('Học sinh nêu nhu cầu tìm kiếm, làm phiếu (NLS 1.1.CB2a).', k, { level: 'Tiểu học', grade: 3 });
    expect(r3.rows[0].classes).toContain('Sai khối lớp / bậc');
  });
  it('thống kê nhiều bài (Dạng 5)', () => {
    const rows = [createPlanRow({ lesson: 'Bài 1', code: '1.1.CB1a', studentTask: 'x', product: 'y', assessment: 'z' }), createPlanRow({ lesson: 'Bài 2', code: '1.1.CB1a' }), createPlanRow({ lesson: 'Bài 2', kind: 'ai', code: '9.Z9.9' })];
    const s = planStats(rows, k);
    expect(s.total).toBe(3);
    expect(s.byLesson).toHaveLength(2);
    expect(s.missingProduct).toBe(2);
    expect(s.unknownCodes).toEqual(['9.Z9.9']);
    expect(s.notes[0]).toMatch(/không phải thước đo chất lượng/);
  });
});

describe('Câu lệnh tích hợp', () => {
  it('chứa đủ biến, chỉ mã đã lọc, 16 yêu cầu, Phần 1–5, hồ sơ gốc nguyên văn', () => {
    const i = { ...defaultInput(), grade: 3, subject: 'Tin học', lessonName: 'Tìm kiếm', requirements: 'Nêu được nhu cầu tìm kiếm thông tin', content: 'NỘI DUNG GỐC KHÔNG ĐỔI' };
    const f = filterForLesson(kb(), i);
    const t = integrationMetaPrompt(i, selectedFromFilter(f), kb());
    for (const k of ['[CAP_HOC]', '[KHOI_LOP]', '[MON_HOC]', '[BO_SACH]', '[TEN_BAI]', '[THOI_LUONG]', '[LOAI_HO_SO]', '[PHAM_VI]', '[NOI_DUNG_TICH_HOP]', '[DIEU_KIEN]', '[YEU_CAU_CAN_DAT]', '[DANH_MUC_TAI_LIEU]', '[TRICH_DOAN_NGUON]', '[BANG_MA_NLS_PHU_HOP]', '[YEU_CAU_CAN_DAT_AI_PHU_HOP]', '[NOI_DUNG_AN_TOAN_MANG_PHU_HOP]', '[NOI_DUNG_HO_SO_GOC]']) expect(t).toContain(k);
    expect(t).toContain('1.1.CB1a');
    expect(t).not.toContain('1.1.CB2a');
    expect(t).toContain('[CHƯA ĐỦ CĂN CỨ ĐỂ TÍCH HỢP]');
    expect(t).toContain('16. Số lượng mã');
    expect(t).toContain('Phần 5.');
    expect(t).toContain('NỘI DUNG GỐC KHÔNG ĐỔI');
  });
  it('17 câu lệnh nhanh khác nhau + vai trò chuyên viên Sở', () => {
    const i = { ...defaultInput(), grade: 3 };
    const sel = selectedFromFilter(filterForLesson(kb(), i));
    const outs = NLS_ACTIONS.map((a) => a.build(i, sel, kb()));
    expect(new Set(outs).size).toBe(NLS_ACTIONS.length);
    expect(reviewMetaPrompt(i, sel, kb(), 'x')).toMatch(/RÀ SOÁT TÍCH HỢP VỚI VAI TRÒ CHUYÊN VIÊN SỞ GDĐT/);
  });
});

describe('Lưu trữ & không gọi AI API', () => {
  it('lưu và khôi phục kho tri thức', async () => {
    await kvSet('nls.kb.v1', kb());
    const back = await kvGet<KnowledgeBase>('nls.kb.v1');
    expect(back?.nls.map((x) => x.code)).toEqual(kb().nls.map((x) => x.code));
  });
  it('mã nguồn không chứa endpoint AI hay khóa API', () => {
    const files: string[] = [];
    const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(f)) files.push(p); } };
    walk(join(__dirname, '../src'));
    const bad = /(api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis\.com|x-api-key|Authorization:\s*Bearer|OPENAI_API_KEY)/i;
    for (const f of files) expect(bad.test(readFileSync(f, 'utf8')), f).toBe(false);
  });
});
