import { describe, expect, it } from 'vitest';
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, Header } from 'docx';
import JSZip from 'jszip';
import { parseDocx, insertIntoDocx, parseInsertBlocks } from '../src/docs/docx';
import { detectStructure, checkStructureCompliance, structureToText, compareFormWithGuideline } from '../src/docs/structure';
import { compareDocuments } from '../src/analysis/similarity';
import { calcTable, pct, checkNarrative, barChartSvg, type DataTable } from '../src/analysis/stats';

async function makeForm(): Promise<Uint8Array> {
  const doc = new Document({
    styles: { default: { document: { run: { font: 'Times New Roman', size: 28 } } } },
    sections: [{
      properties: { page: { margin: { left: 1701, right: 1134, top: 1134, bottom: 1134 } } },
      headers: { default: new Header({ children: [new Paragraph('SỞ GIÁO DỤC VÀ ĐÀO TẠO')] }) },
      children: [
        new Paragraph({ text: 'BÁO CÁO MÔ TẢ SÁNG KIẾN', heading: HeadingLevel.TITLE }),
        new Paragraph({ children: [new TextRun({ text: 'I. ĐẶT VẤN ĐỀ', bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: '(Nêu rõ lý do chọn sáng kiến, không quá 1 trang)', italics: true })] }),
        new Paragraph({ children: [new TextRun({ text: 'II. NỘI DUNG SÁNG KIẾN', bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: '1. Thực trạng', bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: '2. Các giải pháp', bold: true })] }),
        new Paragraph({ children: [new TextRun('Đây là đoạn văn thường dùng làm mẫu định dạng nội dung của biểu mẫu sáng kiến.')] }),
        new Table({ rows: [new TableRow({ children: [new TableCell({ children: [new Paragraph('Tiêu chí')] }), new TableCell({ children: [new Paragraph('Trước')] })] })] }),
        new Paragraph({ children: [new TextRun({ text: 'III. KẾT LUẬN', bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: 'Người viết sáng kiến', bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: '(Ký, ghi rõ họ tên)', italics: true })] }),
      ],
    }],
  });
  return new Uint8Array(await (await Packer.toBlob(doc)).arrayBuffer());
}

describe('DOCX cục bộ', () => {
  it('đọc đoạn, định dạng, bảng', async () => {
    const d = await parseDocx(await makeForm());
    expect(d.paragraphs.find((p) => p.text === 'I. ĐẶT VẤN ĐỀ')?.bold).toBe(true);
    expect(d.tables[0][0]).toEqual(['Tiêu chí', 'Trước']);
    expect(d.text).toContain('III. KẾT LUẬN');
  });
  it('nhận diện cấu trúc: mục, mục con, hướng dẫn, giới hạn, bảng, chữ ký', async () => {
    const d = await parseDocx(await makeForm());
    const s = detectStructure(d.paragraphs);
    const titles = s.map((x) => x.title);
    expect(titles).toContain('I. ĐẶT VẤN ĐỀ');
    expect(titles).toContain('1. Thực trạng');
    const dv = s.find((x) => x.title === 'I. ĐẶT VẤN ĐỀ')!;
    expect(dv.guidance).toMatch(/lý do chọn/);
    expect(dv.limit).toMatch(/không quá 1 trang/);
    expect(s.some((x) => x.kind === 'table')).toBe(true);
    expect(s.some((x) => x.kind === 'signature')).toBe(true);
    expect(s.findIndex((x) => x.title.startsWith('II.'))).toBeLessThan(s.findIndex((x) => x.title.startsWith('III.')));
    expect(structureToText(s)).toContain('KHÔNG phải nội dung cần viết');
  });
  it('chèn nội dung vào mẫu gốc, giữ nguyên header, lề, đoạn cũ', async () => {
    const form = await makeForm();
    const r = await insertIntoDocx(form, [{ anchor: 'I. ĐẶT VẤN ĐỀ', text: 'Nội dung đặt vấn đề.\nDòng hai.' }, { anchor: 'Mục không tồn tại', text: 'x' }], { color: '1F4FD8' });
    expect(r.matched).toEqual(['I. ĐẶT VẤN ĐỀ']);
    expect(r.unmatched).toEqual(['Mục không tồn tại']);
    const d = await parseDocx(r.data);
    const i = d.paragraphs.findIndex((p) => p.text === 'I. ĐẶT VẤN ĐỀ');
    expect(d.paragraphs[i + 1].text).toBe('Nội dung đặt vấn đề.');
    expect(d.paragraphs[i + 2].text).toBe('Dòng hai.');
    expect(d.paragraphs[i + 3].text).toMatch(/Nêu rõ lý do/); // hướng dẫn gốc vẫn còn
    const before = await JSZip.loadAsync(form);
    const after = await JSZip.loadAsync(r.data);
    for (const f of Object.keys(before.files).filter((f) => f !== 'word/document.xml')) {
      expect(await after.file(f)?.async('string'), f).toBe(await before.file(f)!.async('string'));
    }
    const xml = await after.file('word/document.xml')!.async('string');
    expect(xml).toContain('w:pgMar');
    expect(xml).toContain('1F4FD8');
  });
  it('phân tích khối "### VỊ TRÍ:"', () => {
    const b = parseInsertBlocks('### VỊ TRÍ: I. ĐẶT VẤN ĐỀ\nabc\n\n### VỊ TRÍ: 1. Thực trạng\ndef');
    expect(b).toEqual([{ anchor: 'I. ĐẶT VẤN ĐỀ', text: 'abc' }, { anchor: '1. Thực trạng', text: 'def' }]);
  });
});

describe('Kiểm tra tuân thủ cấu trúc', () => {
  const sec = detectStructure('I. ĐẶT VẤN ĐỀ\nII. NỘI DUNG\nIII. KẾT LUẬN');
  it('phát hiện thiếu mục, sai thứ tự, đề mục lạ', () => {
    const issues = checkStructureCompliance('## III. KẾT LUẬN\nabc\n## I. ĐẶT VẤN ĐỀ\nx\n## IV. KIẾN NGHỊ THÊM\ny', sec);
    const types = issues.map((i) => i.type);
    expect(types).toContain('missing');
    expect(types).toContain('order');
    expect(types).toContain('extra');
  });
  it('kết quả đúng cấu trúc không có lỗi', () => {
    expect(checkStructureCompliance('I. ĐẶT VẤN ĐỀ\na\nII. NỘI DUNG\nb\nIII. KẾT LUẬN\nc', sec)).toEqual([]);
  });
  it('chỉ ra khác biệt giữa biểu mẫu và hướng dẫn', () => {
    const g = detectStructure('I. ĐẶT VẤN ĐỀ\nII. NỘI DUNG\nIII. KẾT LUẬN\nIV. KHẢ NĂNG NHÂN RỘNG');
    expect(compareFormWithGuideline(sec, g).join(' ')).toMatch(/KHẢ NĂNG NHÂN RỘNG/);
  });
});

describe('Kiểm tra trùng lặp cục bộ', () => {
  const ref = 'Học sinh lớp 10 gặp nhiều khó khăn khi ghi nhớ công thức hóa học do phương pháp học thụ động. Giáo viên tổ chức trò chơi ô chữ để củng cố kiến thức cuối mỗi tiết học.';
  it('phát hiện câu trùng và đánh dấu nguy cơ sao chép, có vị trí hai phía', () => {
    const mine = 'Năm học này tôi khảo sát lớp 10A2. Học sinh lớp 10 gặp nhiều khó khăn khi ghi nhớ công thức hóa học do phương pháp học thụ động. Tôi tự thiết kế bộ thẻ màu theo nhóm chức.';
    const r = compareDocuments(mine, ref);
    expect(r.matches).toHaveLength(1);
    expect(r.matches[0].type).toBe('Nội dung có nguy cơ sao chép');
    expect(r.matches[0].a.line).toBe(1);
    expect(r.matches[0].b.text).toMatch(/^Học sinh lớp 10/);
    expect(r.scopeNote).toMatch(/KHÔNG đồng nghĩa tỷ lệ đạo văn/);
  });
  it('phát hiện câu diễn đạt lại (cosine) ', () => {
    const r = compareDocuments('Giáo viên tổ chức trò chơi ô chữ nhằm củng cố kiến thức vào cuối mỗi tiết học.', ref);
    expect(r.matches.length).toBe(1);
  });
  it('loại trừ đề mục biểu mẫu / thuật ngữ', () => {
    const r = compareDocuments('Học sinh lớp 10 gặp nhiều khó khăn khi ghi nhớ công thức hóa học do phương pháp học thụ động.', ref, { formHeadings: ['Học sinh lớp 10 gặp nhiều khó khăn khi ghi nhớ công thức hóa học do phương pháp học thụ động'] });
    expect(r.matches[0].type).toBe('Tương đồng do biểu mẫu');
    const r2 = compareDocuments('Học sinh lớp 10 gặp nhiều khó khăn khi ghi nhớ công thức hóa học do phương pháp học thụ động.', ref, { exclusions: ['học sinh lớp 10 gặp nhiều khó khăn khi ghi nhớ công thức hóa học do phương pháp học thụ động'] });
    expect(r2.matches).toHaveLength(0);
  });
  it('không báo trùng giữa hai văn bản khác nhau', () => {
    expect(compareDocuments('Hôm nay trời đẹp, chúng tôi đi dã ngoại ở công viên gần trường học.', ref).matches).toHaveLength(0);
  });
  it('phát hiện lặp ý trong cùng tài liệu', () => {
    const r = compareDocuments('Giải pháp giúp học sinh chủ động học tập trên lớp mỗi ngày. Ngoài ra còn nhiều điều khác nữa ở đây. Giải pháp giúp học sinh chủ động học tập trên lớp hằng ngày.', null);
    expect(r.matches[0].type).toBe('Lặp ý trong cùng tài liệu');
  });
});

describe('Số liệu hiệu quả', () => {
  const base: DataTable = { id: 't', name: 'Kết quả học tập', kind: 'category', unit: 'học sinh', beforeLabel: 'Trước áp dụng', afterLabel: 'Sau áp dụng', totalBefore: 40, totalAfter: 42, valuesArePercent: false, rows: [
    { id: '1', label: 'Giỏi', before: 4, after: 10 },
    { id: '2', label: 'Khá', before: 16, after: 20 },
    { id: '3', label: 'Trung bình', before: 20, after: 12 },
  ], source: 'Sổ điểm lớp 10A2', note: '' };
  it('không chia cho 0', () => {
    expect(pct(5, 0)).toBeNull();
    expect(pct(null, 10)).toBeNull();
  });
  it('tính tỷ lệ, chênh lệch tuyệt đối, điểm %, tương đối', () => {
    const c = calcTable(base);
    expect(c.rows[0].pBefore).toBe(10);
    expect(c.rows[0].pAfter).toBe(23.81);
    expect(c.rows[0].absDiff).toBe(6);
    expect(c.rows[0].ppDiff).toBe(13.81);
    expect(c.rows[0].relChange).toBe(150);
    expect(c.sumBefore).toBe(40);
    expect(c.issues.filter((i) => i.level === 'error')).toEqual([]);
    expect(c.issues.some((i) => /số lượng khác nhau/.test(i.message))).toBe(true);
  });
  it('phát hiện số liệu mâu thuẫn: tổng sai, âm, vượt 100%, trùng, thiếu, chia 0', () => {
    const c = calcTable({ ...base, totalBefore: 0, rows: [...base.rows, { id: '4', label: 'Giỏi', before: -1, after: null }] });
    const msg = c.issues.map((i) => i.message).join('\n');
    expect(msg).toMatch(/bằng 0/);
    expect(msg).toMatch(/giá trị âm/);
    expect(msg).toMatch(/trùng lặp/);
    expect(msg).toMatch(/thiếu số liệu/);
    const p = calcTable({ ...base, valuesArePercent: true, rows: [{ id: 'a', label: 'X', before: 120, after: 30 }] });
    expect(p.issues.map((i) => i.message).join(' ')).toMatch(/vượt 100%/);
    const sum = calcTable({ ...base, rows: base.rows.slice(0, 2) });
    expect(sum.issues.map((i) => i.message).join(' ')).toMatch(/Tổng các mức/);
  });
  it('phát hiện mâu thuẫn giữa nhận xét và bảng', () => {
    const c = calcTable(base);
    expect(checkNarrative('Tỷ lệ giỏi tăng từ 10% lên 23,81%', base, c.rows)).toEqual([]);
    expect(checkNarrative('Tỷ lệ giỏi tăng lên 35%', base, c.rows)).toHaveLength(1);
  });
  it('biểu đồ SVG có nhãn, đơn vị, nguồn', () => {
    const svg = barChartSvg(base, calcTable(base));
    expect(svg).toContain('Đơn vị: %');
    expect(svg).toContain('Nguồn: Sổ điểm lớp 10A2');
    expect(svg).toContain('23,81');
  });
});
