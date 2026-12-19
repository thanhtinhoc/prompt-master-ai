import JSZip from 'jszip';
import { calcTable, barChartSvg, TABLE_KIND_LABEL } from '../analysis/stats';
import type { SimilarityReport } from '../analysis/similarity';
import { insertIntoDocx, parseInsertBlocks, type DocxInsert, type InsertResult } from '../docs/docx';
import { buildDocx, buildPdf } from '../lib/exporters';
import { normalize, slugify } from '../lib/text';
import { buildXlsx, type XlsxSheet } from '../lib/xlsx';
import { getFile } from '../store/db';
import { claimEvidenceTable } from './checks';
import { coreMetaPrompt } from './prompts';
import type { SkknProject } from './model';

/** Xuất hồ sơ SKKN — toàn bộ chạy cục bộ */

export function evidenceSheet(p: SkknProject): XlsxSheet {
  return { name: 'Danh mục minh chứng', rows: [['Mã', 'Tên minh chứng', 'Loại', 'Thời gian', 'Địa điểm', 'Người thực hiện', 'Mô tả', 'Chứng minh cho', 'Có thông tin cá nhân'], ...p.evidence.map((e) => [e.code, e.name, e.type, e.time, e.place, e.creator, e.description, e.supports, e.confidential ? 'Có' : 'Không'])] };
}

export function dataSheets(p: SkknProject): XlsxSheet[] {
  return p.tables.map((t) => {
    const c = calcTable(t);
    const rows: XlsxSheet['rows'] = [[`${t.name} (${TABLE_KIND_LABEL[t.kind]}) – đơn vị: ${t.unit}`], ['Nội dung', t.beforeLabel, t.afterLabel, '% trước', '% sau', 'Chênh lệch', 'Chênh lệch điểm %', 'Thay đổi tương đối (%)']];
    for (const r of c.rows) rows.push([r.row.label, r.row.before, r.row.after, r.pBefore, r.pAfter, r.absDiff, r.ppDiff, r.relChange]);
    rows.push(['Tổng', c.sumBefore, c.sumAfter]);
    rows.push(['Tổng số đối tượng', t.totalBefore, t.totalAfter]);
    rows.push([`Nguồn: ${t.source || '[CHƯA GHI NGUỒN]'}`]);
    for (const i of c.issues) rows.push([`Lưu ý: ${i.message}`]);
    return { name: t.name, rows };
  });
}

export function similaritySheet(r: SimilarityReport): XlsxSheet {
  return { name: 'Rà soát trùng lặp', rows: [['STT', 'Vị trí', 'Đoạn', 'Nguồn', 'Nội dung tương đồng', 'Mức độ', 'Loại', 'Nhận xét', 'Đề xuất'], ...r.matches.map((m, i) => [i + 1, `Dòng ${m.a.line}`, m.a.text, m.sourceName ?? ('Cùng tài liệu'), m.b?.text ?? '', `${Math.round(m.score * 100)}%`, m.type, m.sharedPhrase ? `Cụm chung: “${m.sharedPhrase}”` : '', m.suggestion])] };
}

export function similarityText(r: SimilarityReport): string {
  return [
    'BÁO CÁO RÀ SOÁT TƯƠNG ĐỒNG (CỤC BỘ)',
    r.scopeNote,
    `Số câu đã kiểm tra: ${r.checkedSentences}. Số đoạn tương đồng: ${r.matches.length}.`,
    '',
    ...r.matches.map((m, i) => `${i + 1}. [${m.type}] Dòng ${m.a.line} – mức ${Math.round(m.score * 100)}%\n   Đoạn: ${m.a.text}\n   ${m.b ? `Tương đồng với (${m.sourceName ?? 'cùng tài liệu'}, dòng ${m.b.line}): ${m.b.text}` : ''}\n   Cụm từ chung: ${m.sharedPhrase || '—'}\n   Đề xuất: ${m.suggestion}`),
  ].join('\n');
}

export function evidenceText(p: SkknProject): string {
  const rows = claimEvidenceTable(p);
  return [
    'DANH MỤC MINH CHỨNG',
    ...p.evidence.map((e) => `- ${e.code}: ${e.name} (${e.type}${e.time ? `, ${e.time}` : ''}) — ${e.description}${e.supports ? ` → chứng minh: ${e.supports}` : ''}`),
    '',
    'BẢNG ĐỐI CHIẾU NHẬN ĐỊNH – MINH CHỨNG',
    ...rows.map((r, i) => `${i + 1}. ${r.claim} → ${r.codes.join(', ') || 'CHƯA CÓ MINH CHỨNG'}`),
  ].join('\n');
}

/** Tách bản thảo theo đề mục biểu mẫu đã khóa → danh sách chèn */
export function draftToInserts(p: SkknProject, draft = p.draft): DocxInsert[] {
  const explicit = parseInsertBlocks(draft);
  if (explicit.length) return explicit;
  const sections = p.formSections.filter((s) => s.kind === 'section' || s.kind === 'appendix' || s.kind === 'field');
  const lines = draft.replace(/\r/g, '').split('\n');
  const key = (s: string) => normalize(s.replace(/^#+\s*/, '').replace(/\*+/g, '')).replace(/[:.\s]+$/, '');
  const marks: { idx: number; title: string }[] = [];
  for (const s of sections) {
    const k = key(s.title);
    const idx = lines.findIndex((l, i) => !marks.some((m) => m.idx === i) && key(l) === k);
    if (idx >= 0) marks.push({ idx, title: s.title });
  }
  marks.sort((a, b) => a.idx - b.idx);
  return marks.map((m, i) => ({ anchor: m.title, text: lines.slice(m.idx + 1, marks[i + 1]?.idx ?? lines.length).join('\n').trim() })).filter((x) => x.text);
}

export async function fillOriginalTemplate(p: SkknProject, fileId: string, color?: string): Promise<{ blob: Blob; result: InsertResult; inserts: number }> {
  const f = await getFile(fileId);
  if (!f) throw new Error('Không tìm thấy tệp biểu mẫu gốc trên thiết bị.');
  const inserts = draftToInserts(p);
  if (!inserts.length) throw new Error('Không ghép được nội dung với đề mục nào của biểu mẫu. Bản thảo cần có đúng tên đề mục như biểu mẫu (hoặc dùng khối "### VỊ TRÍ: <tên mục>").');
  const result = await insertIntoDocx(await f.blob.arrayBuffer(), inserts, { color });
  return { blob: new Blob([result.data as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), result, inserts: inserts.length };
}

/** Hồ sơ ZIP đầy đủ */
export async function buildDossierZip(p: SkknProject, opts: { similarity?: SimilarityReport | null; includeOriginals: boolean }): Promise<Blob> {
  const zip = new JSZip();
  const title = p.title || p.name;
  const draft = p.draft.trim() || '[CHƯA CÓ BẢN THẢO — dán kết quả từ nền tảng AI ở bước 6]';
  zip.file('01_SKKN_ban_thao.docx', await buildDocx(draft, title));
  zip.file('01_SKKN_ban_thao.pdf', await buildPdf(draft, title));
  zip.file('01_SKKN_ban_thao.txt', `\ufeff${draft}`);
  zip.file('02_Cau_lenh_tong_hop.txt', `\ufeff${coreMetaPrompt(p)}`);
  zip.file('03_Minh_chung.docx', await buildDocx(evidenceText(p), 'Danh mục minh chứng'));
  zip.file('03_Minh_chung.xlsx', await buildXlsx([evidenceSheet(p)]));
  if (p.tables.length) {
    zip.file('04_So_lieu.xlsx', await buildXlsx(dataSheets(p)));
    for (const t of p.tables) zip.file(`04_Bieu_do/${slugify(t.name) || t.id}.svg`, barChartSvg(t, calcTable(t)));
  }
  if (opts.similarity) {
    zip.file('05_Ra_soat_trung_lap.xlsx', await buildXlsx([similaritySheet(opts.similarity)]));
    zip.file('05_Ra_soat_trung_lap.txt', `\ufeff${similarityText(opts.similarity)}`);
  }
  for (const r of p.rounds) zip.file(`06_Cac_vong/${String(r.round)}_${slugify(r.label)}_${r.id.slice(-4)}.txt`, `\ufeff# ${r.label}\n\n## CÂU LỆNH\n${r.prompt}\n\n## KẾT QUẢ AI (do tác giả dán)\n${r.result}`);
  zip.file('07_Du_lieu_du_an.json', JSON.stringify({ app: 'prompt-master-ai', kind: 'skkn', project: p }, null, 2));
  if (opts.includeOriginals) {
    for (const d of p.docs) {
      const f = await getFile(d.fileId);
      if (f) zip.file(`08_Tai_lieu_goc/${d.group}_${d.name}`, f.blob);
    }
  }
  zip.file('DOC_TRUOC.txt', '\ufeffHồ sơ được tạo cục bộ bởi PROMPT MASTER AI.\n- Nội dung do AI hỗ trợ phải được tác giả kiểm tra, chỉnh sửa và chịu trách nhiệm.\n- Ứng dụng không kiểm tra đạo văn trên Internet; báo cáo trùng lặp chỉ so với tài liệu tác giả tải lên.\n- Tài liệu gốc được giữ nguyên trong thư mục 08_Tai_lieu_goc (nếu chọn).\n');
  return zip.generateAsync({ type: 'blob' });
}
