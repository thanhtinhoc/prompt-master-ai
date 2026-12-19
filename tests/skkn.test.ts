import { describe, expect, it } from 'vitest';
import { createSkknProject, createSolution, createEvidence, createDataTable, visibleFields, INFO_GROUPS } from '../src/skkn/model';
import { missingInfo, detectConflicts, checkEvidence, checkAiResult, detectRubric, claimEvidenceTable } from '../src/skkn/checks';
import { coreMetaPrompt, QUICK_ACTIONS, ideationPrompt, titleAnalysisPrompt, splitStages, redactPersonal, webSimilarityPrompt } from '../src/skkn/prompts';
import { detectStructure } from '../src/docs/structure';

const TITLE = 'Một số biện pháp giúp học sinh lớp 5 học tốt phân số qua trò chơi';

function sample() {
  const p = createSkknProject();
  p.needs = ['writeByForm'];
  p.title = TITLE;
  p.info = { position: 'Giáo viên chủ nhiệm lớp 5', level: 'Tiểu học', subject: 'Toán', applyScope: 'Lớp 5A', target: 'Học sinh lớp 5A', period: '9/2025 đến 4/2026', status: 'Nhiều học sinh nhầm quy đồng mẫu số', authorName: 'Nguyễn Văn A', unit: 'Trường Tiểu học B' };
  const s = createSolution(1);
  s.name = 'Trò chơi thẻ phân số';
  s.steps = 'Chia nhóm, phát thẻ';
  s.result = 'Học sinh hứng thú hơn';
  s.evidenceCodes = 'MC01';
  p.solutions = [s];
  const e = createEvidence([]);
  e.name = 'Ảnh hoạt động nhóm';
  e.time = '10/2025';
  e.supports = 'Giải pháp 1';
  p.evidence = [e];
  const t = createDataTable();
  t.totalBefore = 30; t.totalAfter = 30;
  t.rows = [{ id: 'r', label: 'Làm đúng bài quy đồng', before: 12, after: 24 }];
  p.tables = [t];
  p.formSections = detectStructure('I. ĐẶT VẤN ĐỀ\nII. NỘI DUNG\nIII. KẾT LUẬN');
  p.formConfirmed = true;
  return p;
}

describe('SKKN – mặc định', () => {
  it('8 khóa tên và chế độ nguyên bản bật mặc định', () => {
    const p = createSkknProject();
    expect(Object.values(p.titleLocks).filter(Boolean)).toHaveLength(8);
    expect(p.originality).toBe(true);
    expect(Object.values(p.styles).filter(Boolean)).toHaveLength(20);
  });
  it('chỉ hiện trường phù hợp nhu cầu', () => {
    const f = INFO_GROUPS[1].fields;
    expect(visibleFields(['writeByTitle'], f).some((x) => x.key === 'ideaDirection')).toBe(false);
    expect(visibleFields(['ideate'], f).some((x) => x.key === 'ideaDirection')).toBe(true);
  });
  it('có đủ 25 nút chức năng nhanh với câu lệnh riêng', () => {
    expect(QUICK_ACTIONS).toHaveLength(25);
    const p = sample();
    const outs = QUICK_ACTIONS.map((a) => a.build(p));
    expect(new Set(outs).size).toBe(25);
    for (const o of outs) expect(o.length).toBeGreaterThan(200);
  });
});

describe('SKKN – tên sáng kiến không bao giờ bị tự đổi', () => {
  it('mọi câu lệnh có tên giữ nguyên văn', () => {
    const p = sample();
    for (const a of QUICK_ACTIONS.filter((x) => x.id !== 'suggestTitle' && x.id !== 'checkRefs' && x.id !== 'plagiarismReview' && x.id !== 'duplicateCheck' && x.id !== 'survey' && x.id !== 'analyzeData' && x.id !== 'tablesCharts' && x.id !== 'shorten' && x.id !== 'evidenceMatch')) {
      expect(a.build(p), a.id).toContain(TITLE);
    }
    expect(titleAnalysisPrompt(p)).toMatch(/KHÔNG TỰ ĐỔI TÊN/);
    expect(p.title).toBe(TITLE);
  });
  it('phát hiện kết quả AI đổi tên', () => {
    const p = sample();
    const r = checkAiResult('Tên sáng kiến: Biện pháp dạy phân số lớp 5\nI. ĐẶT VẤN ĐỀ\n...', p);
    expect(r.issues.map((i) => i.code)).toContain('title-missing');
    expect(r.issues.map((i) => i.code)).toContain('title-changed');
  });
  it('gợi ý tên: 5–15 tên, 10 tiêu chí, top 3, không khẳng định hoàn toàn mới', () => {
    const t = ideationPrompt(createSkknProject(), 30);
    expect(t).toMatch(/đề xuất 15 tên/);
    expect(t).toMatch(/10 tiêu chí/);
    expect(t).toMatch(/TOP 3/);
    expect(t).toMatch(/KHÔNG khẳng định/);
  });
});

describe('SKKN – biểu mẫu khóa và câu lệnh tổng hợp', () => {
  it('câu lệnh chứa đủ biến, cấu trúc khóa, 20 yêu cầu, Phần 1–7', () => {
    const t = coreMetaPrompt(sample());
    for (const k of ['[LINH_VUC]', '[VI_TRI_CONG_TAC]', '[TEN_SANG_KIEN]', '[THONG_TIN_TAC_GIA]', '[BOI_CANH_THUC_TE]', '[THUC_TRANG]', '[GIAI_PHAP_DA_THUC_HIEN]', '[SO_LIEU]', '[MINH_CHUNG]', '[TAI_LIEU_THAM_KHAO]', '[CAU_TRUC_BIEU_MAU]', '[TIEU_CHI_DANH_GIA]']) expect(t).toContain(k);
    expect(t).toContain('BIỂU MẪU ĐÃ ĐƯỢC TÁC GIẢ XÁC NHẬN VÀ KHÓA');
    expect(t).toMatch(/20\. Phần 2–7/);
    expect(t).toContain('Phần 7.');
    expect(t).toMatch(/80/); // 24/30 = 80% do ứng dụng tính cục bộ
  });
  it('không có biểu mẫu → cấu trúc tham khảo được ghi rõ', () => {
    const p = sample();
    p.formSections = [];
    p.formConfirmed = false;
    expect(coreMetaPrompt(p)).toMatch(/CẤU TRÚC THAM KHẢO/);
  });
  it('kết quả sai cấu trúc được phát hiện', () => {
    const r = checkAiResult(`${TITLE}\nI. ĐẶT VẤN ĐỀ\nx\nIII. KẾT LUẬN\ny`, sample());
    expect(r.structure.map((s) => s.type)).toContain('missing');
  });
  it('không có số liệu → yêu cầu không tự tạo số liệu', () => {
    const p = sample();
    p.tables = [];
    expect(coreMetaPrompt(p)).toMatch(/không được tự tạo số liệu/);
    expect(missingInfo(p).map((i) => i.code)).toContain('results');
  });
  it('chia giai đoạn khi quá dài', () => {
    const p = sample();
    p.docs = [{ id: 'd', fileId: 'f', name: 'Bản cũ.docx', group: 'C', type: 'Bản SKKN cũ / bản nháp', size: 1, hash: 'h', text: 'Nội dung dài. '.repeat(3000), pages: 1, warnings: [], addedAt: 0 }];
    const st = splitStages(p, 8000);
    expect(st.length).toBeGreaterThan(3);
    expect(st[0]).toMatch(/GIAI ĐOẠN 1\//);
    expect(st[st.length - 1]).toMatch(/GIAI ĐOẠN CUỐI|– CUỐI/);
  });
});

describe('SKKN – không bịa số liệu, minh chứng, kết quả kiểm tra', () => {
  it('số liệu lạ trong kết quả AI bị cảnh báo; số đã tính cục bộ được chấp nhận', () => {
    const p = sample();
    const ok = checkAiResult(`${TITLE}\nI. ĐẶT VẤN ĐỀ\nTỷ lệ làm đúng tăng từ 40% lên 80% (MC01).\nII. NỘI DUNG\nIII. KẾT LUẬN`, p);
    expect(ok.issues.map((i) => i.code)).not.toContain('unknown-numbers');
    const bad = checkAiResult(`${TITLE}\nI. ĐẶT VẤN ĐỀ\nTỷ lệ tăng lên 95% và 28 học sinh đạt giỏi (MC07).\nII. NỘI DUNG\nIII. KẾT LUẬN`, p);
    const codes = bad.issues.map((i) => i.code);
    expect(codes).toContain('unknown-numbers');
    expect(codes).toContain('unknown-evidence');
  });
  it('phát hiện khẳng định tuyệt đối và kết luận đạo văn không kiểm chứng', () => {
    const r = checkAiResult(`${TITLE} là giải pháp hoàn toàn mới. Bài viết 100% nguyên bản, đã kiểm tra Turnitin.`, sample());
    const codes = r.issues.map((i) => i.code).join(' ');
    expect(codes).toMatch(/abs:/);
    expect(codes).toMatch(/fakecheck:/);
  });
  it('giải pháp dự kiến không được viết như đã thực hiện', () => {
    const p = sample();
    p.solutions[0].status = 'planned';
    expect(detectConflicts(p).map((i) => i.code).join(' ')).toMatch(/planned-result/);
    const r = checkAiResult(`${TITLE}. Trò chơi thẻ phân số đã được áp dụng, kết quả cho thấy học sinh tiến bộ.`, p);
    expect(r.issues.map((i) => i.code).join(' ')).toMatch(/planned-done/);
  });
  it('tên nói lớp 5 nhưng phạm vi lớp 4 → cảnh báo, không tự sửa', () => {
    const p = sample();
    p.info.applyScope = 'Lớp 4A';
    p.info.target = 'Học sinh lớp 4A';
    expect(detectConflicts(p).map((i) => i.code)).toContain('title-scope');
    expect(p.title).toBe(TITLE);
  });
  it('thiếu thông tin thì báo thiếu, không mặc định "đạt"', () => {
    const p = createSkknProject();
    p.needs = ['writeByTitle'];
    const codes = missingInfo(p).map((i) => i.code);
    expect(codes).toContain('title');
    expect(codes).toContain('solutions');
    expect(codes).toContain('results');
  });
});

describe('SKKN – minh chứng', () => {
  it('phát hiện trùng mã, thiếu minh chứng được viện dẫn, ngoài thời gian', () => {
    const p = sample();
    const e2 = createEvidence(p.evidence);
    expect(e2.code).toBe('MC02');
    e2.code = 'MC01';
    e2.name = 'Phiếu khảo sát';
    e2.time = '5/2024';
    p.evidence.push(e2);
    p.solutions[0].evidenceCodes = 'MC01, MC05';
    const codes = checkEvidence(p).map((i) => i.code);
    expect(codes).toContain('ev-dup:MC01');
    expect(codes).toContain('ev-missing:MC05');
    expect(codes.some((c) => c.startsWith('ev-period'))).toBe(true);
  });
  it('bảng đối chiếu nhận định – minh chứng', () => {
    const p = sample();
    const rows = claimEvidenceTable(p, 'Sau áp dụng tỷ lệ học sinh làm đúng tăng lên 80% (MC01). Học sinh hứng thú và tiến bộ rõ rệt trong giờ học.');
    expect(rows[0].status).toBe('ok');
    expect(rows[1].status).toBe('missing');
  });
});

describe('SKKN – phiếu chấm & quyền riêng tư', () => {
  it('nhận diện tiêu chí, điểm tối đa, tổng, ngưỡng', () => {
    const r = detectRubric('1. Tính mới: 30 điểm\n2. Tính hiệu quả: 40 điểm\n3. Khả năng áp dụng: 30 điểm\nTổng: 100 điểm\nXếp loại đạt: từ 70 điểm trở lên');
    expect(r.criteria.map((c) => c.max)).toEqual([30, 40, 30]);
    expect(r.criteria[0].name).toBe('Tính mới');
    expect(r.total).toBe(100);
    expect(r.thresholds).toHaveLength(1);
  });
  it('câu lệnh rà soát web lược bỏ thông tin cá nhân', () => {
    const p = sample();
    const t = webSimilarityPrompt(p, 'Tôi là Nguyễn Văn A, Trường Tiểu học B, SĐT 0912345678, email a@b.vn.');
    expect(t).not.toContain('Nguyễn Văn A');
    expect(t).not.toContain('0912345678');
    expect(t).toMatch(/KHÔNG đưa ra "tỷ lệ đạo văn"/);
    expect(redactPersonal('Trường Tiểu học B', p)).toBe('[ẨN]');
  });
});
