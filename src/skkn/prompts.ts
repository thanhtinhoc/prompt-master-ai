import { calcTable, tableToText } from '../analysis/stats';
import { structureToText } from '../docs/structure';
import { clean } from '../lib/text';
import { claimEvidenceTable } from './checks';
import {
  DOC_GROUPS, FORM_LOCKS, OUTPUT_PARTS, SOLUTION_STATUS_LABEL, STYLE_TOGGLES, TITLE_LOCKS,
  type SkknProject,
} from './model';

/**
 * Bộ tạo câu lệnh SKKN PRO. Mọi câu lệnh được tạo cục bộ theo dữ liệu người dùng;
 * người dùng tự sao chép sang nền tảng AI. Không có lệnh nào yêu cầu AI bịa số liệu,
 * minh chứng, nguồn, hay tự đổi tên sáng kiến / cấu trúc biểu mẫu.
 */

const v = (s: string | undefined, fallback = '[CHƯA CUNG CẤP]') => (clean(s) ? String(s).trim() : fallback);
const trunc = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}\n…[đã rút gọn ${s.length - n} ký tự — dán thêm nếu cần]` : s);

export function authorInfo(p: SkknProject, anonymous = false): string {
  const i = p.info;
  if (anonymous) return `- Vị trí: ${v(i.position)}\n- Cấp học: ${v(i.level)}\n- Môn/lĩnh vực: ${v(i.subject)}`;
  return [
    `- Họ tên: ${v(i.authorName)}`, i.coAuthors ? `- Đồng tác giả: ${i.coAuthors}` : '',
    `- Chức vụ/vị trí: ${v(i.position)}`, `- Đơn vị: ${v(i.unit)}`, `- Cấp học: ${v(i.level)}`, `- Môn/lĩnh vực phụ trách: ${v(i.subject)}`,
  ].filter(Boolean).join('\n');
}

export function solutionsText(p: SkknProject): string {
  if (!p.solutions.length) return '[CHƯA CUNG CẤP GIẢI PHÁP]';
  return p.solutions.map((s, k) => [
    `Giải pháp ${k + 1}: ${v(s.name)} — TRẠNG THÁI: ${SOLUTION_STATUS_LABEL[s.status].toUpperCase()}`,
    `  • Mục tiêu: ${v(s.purpose)}`, `  • Các bước thực hiện: ${v(s.steps)}`, `  • Điều kiện thực hiện: ${v(s.conditions)}`,
    s.status === 'planned' ? '  • Kết quả: CHƯA CÓ (giải pháp dự kiến — chỉ viết thành kế hoạch, không viết như đã làm)' : `  • Kết quả quan sát được: ${v(s.result)}`,
    `  • Minh chứng: ${v(s.evidenceCodes, '[chưa gắn]')}`,
  ].join('\n')).join('\n\n');
}

export function dataText(p: SkknProject): string {
  const withData = p.tables.filter((t) => t.rows.length);
  if (!withData.length) return '[CHƯA CÓ SỐ LIỆU THẬT — không được tự tạo số liệu; chỉ đề xuất bảng trống, phiếu khảo sát và kế hoạch thu thập]';
  return withData.map((t) => tableToText(t, calcTable(t))).join('\n\n') + '\n(Các tỷ lệ, chênh lệch ở trên đã được ứng dụng tính cục bộ từ số liệu tác giả nhập.)';
}

export function evidenceText(p: SkknProject): string {
  if (!p.evidence.length) return '[CHƯA CÓ DANH MỤC MINH CHỨNG]';
  return p.evidence.map((e) => `${e.code} | ${v(e.name)} | ${e.type} | thời gian: ${v(e.time, '?')} | ${e.confidential ? 'có thông tin cá nhân — chỉ mô tả, không trích chi tiết' : ''} | chứng minh: ${v(e.supports, '?')}`).join('\n');
}

export function formText(p: SkknProject): string {
  if (p.formConfirmed && p.formSections.length) return `BIỂU MẪU ĐÃ ĐƯỢC TÁC GIẢ XÁC NHẬN VÀ KHÓA:\n${structureToText(p.formSections)}`;
  if (p.formSections.length) return `CẤU TRÚC NHẬN DIỆN TỪ BIỂU MẪU (chưa được tác giả xác nhận — vẫn ưu tiên bám theo):\n${structureToText(p.formSections)}`;
  return '[KHÔNG CÓ BIỂU MẪU] Hãy đề xuất một CẤU TRÚC THAM KHẢO và ghi rõ "Cấu trúc tham khảo — cần đối chiếu với hướng dẫn của đơn vị".';
}

export function rubricText(p: SkknProject): string {
  if (!p.rubric.length) return '[KHÔNG CÓ PHIẾU CHẤM] Chỉ dùng tiêu chí tham khảo phổ biến (tính mới, tính khoa học, tính hiệu quả, khả năng áp dụng) và ghi rõ là THAM KHẢO.';
  return p.rubric.map((c, k) => `${k + 1}. ${c.name} — tối đa: ${c.max ?? '?'} điểm${c.conditions ? ` (${c.conditions})` : ''}`).join('\n');
}

export function docsText(p: SkknProject, groups: (keyof typeof DOC_GROUPS)[] = ['B', 'C'], max = 3500): string {
  const lines: string[] = [];
  for (const g of groups) {
    const docs = p.docs.filter((d) => d.group === g);
    if (!docs.length) continue;
    lines.push(`--- ${DOC_GROUPS[g].label} ---`);
    for (const d of docs) {
      if (g === 'D') lines.push(`• ${d.name} (${d.type}) — CHỈ THAM KHẢO Ý, KHÔNG SAO CHÉP CÂU CHỮ`);
      else lines.push(`• ${d.name} (${d.type}):\n${d.text ? trunc(d.text, max) : '[Không trích xuất được văn bản — tác giả đính kèm tệp gốc khi gửi AI]'}`);
    }
  }
  return lines.join('\n') || '[KHÔNG CÓ TÀI LIỆU]';
}

export function rulesBlock(p: SkknProject): string {
  const locks = TITLE_LOCKS.filter((l) => p.titleLocks[l.id]).map((l) => `- ${l.label}`);
  const form = FORM_LOCKS.filter((l) => p.formLocks[l.id]).map((l) => `- ${l.label}`);
  const styles = STYLE_TOGGLES.filter((s) => p.styles[s.id]).map((s) => s.label);
  return [
    p.title ? `RÀNG BUỘC TÊN SÁNG KIẾN ("${p.title}"):\n${locks.join('\n')}\n- Nếu thấy tên có điểm chưa ổn: CHỈ NHẬN XÉT riêng, TUYỆT ĐỐI không tự đổi tên trong nội dung.` : '',
    p.formSections.length ? `RÀNG BUỘC BIỂU MẪU:\n${form.join('\n')}` : '',
    p.originality ? 'NGUYÊN BẢN: viết bằng ngôn ngữ của tác giả, không sao chép tài liệu tham khảo hay SKKN khác; ý tham khảo phải ghi nguồn; không đưa kết luận "không đạo văn" hay tỷ lệ trùng lặp.' : '',
    `NGÔI KỂ: ${p.person === 'Theo biểu mẫu' ? 'theo đúng quy định của biểu mẫu' : `xưng "${p.person}" thống nhất toàn bài`}.`,
    `VĂN PHONG: ${styles.join('; ')}.`,
  ].filter(Boolean).join('\n\n');
}

const MANDATORY = [
  'Giữ nguyên chính xác tên sáng kiến; không tự đổi, rút gọn, mở rộng tên.',
  'Giữ nguyên cấu trúc biểu mẫu: tên đề mục, thứ tự, cách đánh số; không thêm/bớt/gộp mục.',
  'Không nhầm phần hướng dẫn của biểu mẫu với nội dung cần viết.',
  'Không sử dụng nội dung của SKKN mẫu hoặc của người khác.',
  'Không bịa số liệu, minh chứng, kết quả, giải thưởng, tên người, tên đơn vị.',
  'Không bịa tài liệu tham khảo, văn bản pháp lý, số hiệu văn bản; nguồn chưa chắc chắn ghi [CẦN XÁC MINH NGUỒN].',
  'Thông tin còn thiếu ghi [CẦN BỔ SUNG: …], không tự suy diễn.',
  'Giải pháp DỰ KIẾN chỉ được viết thành kế hoạch, không được viết như đã thực hiện.',
  'Mọi nhận định về hiệu quả phải gắn số liệu hoặc mã minh chứng (MC..) có trong danh mục.',
  'Giữ thống nhất số liệu giữa các mục; tỷ lệ phải khớp với bảng số liệu đã cung cấp.',
  'Không dùng khẳng định tuyệt đối ("hoàn toàn mới", "duy nhất", "100% học sinh tiến bộ") nếu không có căn cứ.',
  'Việc ứng dụng AI hay phần mềm không tự động là tính mới; phải chỉ rõ cái mới trong cách tổ chức, quy trình, sản phẩm.',
  'Bảo đảm mạch logic: thực trạng → nguyên nhân → giải pháp → kết quả → bài học.',
  'Mỗi giải pháp mô tả đủ: mục tiêu, nội dung, cách thực hiện, điều kiện, kết quả, minh chứng.',
  'Không phóng đại hiệu quả; nêu cả hạn chế.',
  'Bảng, biểu đồ phải có tên, đơn vị, nguồn số liệu.',
  'Không đưa thông tin cá nhân học sinh (họ tên, ảnh nhận diện) vào nội dung.',
  'Văn phong khoa học, chuẩn chính tả tiếng Việt, đúng ngôi kể đã chọn.',
  'Không để lại câu trả lời kiểu hội thoại của AI trong nội dung hồ sơ.',
  'Phần 2–7 trình bày TÁCH RIÊNG, không chèn vào nội dung SKKN chính thức.',
];

/** Câu lệnh tổng hợp chuẩn (mục 18) */
export function coreMetaPrompt(p: SkknProject, task = 'Viết hoàn chỉnh nội dung SKKN theo đúng biểu mẫu.'): string {
  const i = p.info;
  const parts = OUTPUT_PARTS.filter((x) => p.outputParts[x.id]);
  return `Bạn là chuyên gia tư vấn viết sáng kiến kinh nghiệm (SKKN) trong ngành giáo dục Việt Nam, đồng thời là người phản biện khắt khe của hội đồng chấm.

NHIỆM VỤ: ${task}

═══ DỮ LIỆU ĐẦU VÀO (do tác giả cung cấp) ═══
[LINH_VUC]: ${v(i.field || i.subject)}
[VI_TRI_CONG_TAC]: ${v(i.position)} — ${v(i.level)}
[TEN_SANG_KIEN]: ${p.title ? `"${p.title}" (ĐÃ KHÓA)` : '[CHƯA CÓ TÊN]'}
[THONG_TIN_TAC_GIA]:
${authorInfo(p)}
- Phạm vi áp dụng: ${v(i.applyScope)}
- Đối tượng: ${v(i.target)}
- Thời gian áp dụng: ${v(i.period)}
[BOI_CANH_THUC_TE]: ${v(i.context)}
[THUC_TRANG]: ${v(i.status)}
- Nguyên nhân: ${v(i.causes)}
- Thuận lợi: ${v(i.advantages)} | Khó khăn: ${v(i.difficulties)}
- Khảo sát ban đầu: ${v(i.surveyBefore)}
- Cách làm cũ: ${v(i.oldWay)} | Điểm mới tác giả nêu: ${v(i.newPoint)}
[GIAI_PHAP_DA_THUC_HIEN]:
${solutionsText(p)}
[SO_LIEU]:
${dataText(p)}
- Kết quả định tính: ${v(i.resultsText)}
[MINH_CHUNG]:
${evidenceText(p)}
[TAI_LIEU_THAM_KHAO]:
${v(i.references)}
- Căn cứ pháp lý: ${v(i.legalBasis)}
[CAU_TRUC_BIEU_MAU]:
${formText(p)}
[TIEU_CHI_DANH_GIA]:
${rubricText(p)}
[TAI_LIEU_DINH_KEM]:
${docsText(p, ['B', 'C', 'D'])}
${i.pageLimit ? `[GIỚI HẠN]: ${i.pageLimit}` : ''}
${i.otherNotes ? `[GHI CHÚ]: ${i.otherNotes}` : ''}

═══ RÀNG BUỘC ═══
${rulesBlock(p)}

═══ 20 YÊU CẦU BẮT BUỘC ═══
${MANDATORY.map((m, k) => `${k + 1}. ${m}`).join('\n')}

═══ ĐẦU RA ═══
${parts.map((x) => x.label).join('\n')}
${parts.some((x) => x.id === 'p1') ? '- Phần 1 trình bày đúng từng đề mục của biểu mẫu, đúng thứ tự, đúng cách đánh số.' : ''}
- Nếu nội dung quá dài, dừng ở cuối một mục trọn vẹn và ghi "[CÒN TIẾP – hãy yêu cầu: Tiếp tục từ mục …]".
- Không viết lời chào, không giải thích về bản thân AI.`.replace(/\n{3,}/g, '\n\n');
}

/** Gợi ý tên khi chưa có tên */
export function ideationPrompt(p: SkknProject, count = 10): string {
  const i = p.info;
  const n = Math.min(15, Math.max(5, count));
  return `Bạn là chuyên gia tư vấn SKKN ngành giáo dục. Tôi CHƯA có tên sáng kiến. Hãy đề xuất ${n} tên sáng kiến phù hợp với tôi.

THÔNG TIN CỦA TÔI:
${authorInfo(p)}
- Lĩnh vực: ${v(i.field)}
- Phạm vi có thể áp dụng: ${v(i.applyScope)}
- Đối tượng: ${v(i.target)}
- Hướng ý tưởng: ${v(i.ideaDirection)}
- Thế mạnh/điều kiện riêng: ${v(i.strengths)}
- Thực trạng tôi đang gặp: ${v(i.status)}
- Cấp công nhận dự kiến: ${v(i.desiredLevel)}

YÊU CẦU:
1. Mỗi tên gắn với một vấn đề thực tế cụ thể ở vị trí công tác của tôi, phạm vi vừa sức, đo lường được kết quả.
2. Phân tích từng tên theo 10 tiêu chí (chấm 1–5): (1) tính mới tương đối, (2) tính khả thi, (3) phù hợp vị trí công tác, (4) giải quyết vấn đề thực tế, (5) đo lường được kết quả, (6) có thể thu thập minh chứng, (7) khả năng nhân rộng, (8) rủi ro trùng với đề tài phổ biến, (9) phạm vi vừa sức, (10) phù hợp định hướng ngành.
3. Trình bày BẢNG: STT | Tên đề xuất | 10 điểm tiêu chí | Tổng | Rủi ro chính.
4. Chọn TOP 3, giải thích lý do, gợi ý các giải pháp chính và minh chứng cần thu thập cho mỗi tên.
5. KHÔNG khẳng định tên nào "hoàn toàn mới" hay "chưa ai làm"; ghi rõ tôi cần tự tra cứu các SKKN đã công nhận để tránh trùng.
6. Không bịa số liệu, giải thưởng, văn bản.`;
}

/** Phân tích tên đã có — 12 điểm, không đổi tên */
export function titleAnalysisPrompt(p: SkknProject): string {
  return `Bạn là chuyên gia phản biện SKKN. Hãy PHÂN TÍCH tên sáng kiến dưới đây. TUYỆT ĐỐI KHÔNG TỰ ĐỔI TÊN — mọi góp ý chỉ là nhận xét để tác giả tự quyết định.

TÊN SÁNG KIẾN (giữ nguyên): "${v(p.title)}"
${authorInfo(p)}
- Phạm vi: ${v(p.info.applyScope)} | Đối tượng: ${v(p.info.target)} | Thời gian: ${v(p.info.period)}

PHÂN TÍCH 12 ĐIỂM:
1. Phạm vi thể hiện trong tên. 2. Đối tượng. 3. Lĩnh vực/môn học. 4. Vấn đề cần giải quyết. 5. Giải pháp được hàm ý. 6. Mức độ cụ thể. 7. Tính khả thi với vị trí công tác. 8. Khả năng đo lường kết quả. 9. Rủi ro trùng với các đề tài phổ biến. 10. Độ dài, cách diễn đạt, chính tả. 11. Sự khớp giữa tên và phạm vi/đối tượng tôi khai. 12. Mức phù hợp với tiêu chí cấp công nhận.

ĐẦU RA:
- Bảng: STT | Khía cạnh | Nhận xét | Mức độ (Tốt/Cần lưu ý/Rủi ro) | Gợi ý cho nội dung.
- Danh sách nội dung BẮT BUỘC phải có để bám sát tên.
- Những nội dung KHÔNG được đưa vào vì vượt phạm vi tên.
- (Tùy chọn, tách riêng) Nếu tên có rủi ro lớn: nêu nhận xét và để tác giả tự cân nhắc; không viết lại tên thay tác giả.`;
}

/** Hỗ trợ khi chỉ có tên — không biến "dự kiến" thành "đã làm" */
export function titleOnlySupportPrompt(p: SkknProject): string {
  return `Tôi mới chỉ có tên sáng kiến: "${v(p.title)}" (giữ nguyên, không đổi). Tôi CHƯA có đủ dữ liệu thực tế.
${authorInfo(p)}

Hãy hỗ trợ tôi chuẩn bị, KHÔNG viết như thể sáng kiến đã thực hiện xong:
1. Đề cương chi tiết bám sát tên${p.formSections.length ? ' và đúng cấu trúc biểu mẫu dưới đây' : ''}.
2. Các hướng triển khai và 3–5 giải pháp đề xuất (ghi rõ là DỰ KIẾN).
3. Công cụ khảo sát trước – sau (phiếu khảo sát, phiếu quan sát, bài kiểm tra).
4. Các bảng số liệu TRỐNG cần thu thập (tên bảng, cột, đơn vị, thời điểm thu thập).
5. Danh mục minh chứng cần chuẩn bị (MC01, MC02…) gắn với từng giải pháp.
6. Kế hoạch thực nghiệm/áp dụng theo thời gian.
7. Bản nháp khung có chỗ trống [CẦN BỔ SUNG: …] tại mọi vị trí cần số liệu, kết quả, minh chứng.
${p.formSections.length ? `\n${formText(p)}` : ''}
Không bịa số liệu, kết quả, minh chứng hay tài liệu tham khảo.`;
}

export function councilPrompt(p: SkknProject, text = p.draft): string {
  return `Hãy đóng vai HỘI ĐỒNG CHẤM SKKN gồm 8 thành viên, phản biện độc lập bản SKKN dưới đây:
1. Chủ tịch hội đồng (tổng thể, tính thuyết phục). 2. Chuyên gia chuyên môn bộ môn (nội dung, kiến thức). 3. Chuyên gia phương pháp nghiên cứu (logic thực trạng → giải pháp → kết quả). 4. Chuyên gia thống kê (số liệu, cách tính, mâu thuẫn). 5. Chuyên gia thể thức, pháp lý (biểu mẫu, căn cứ, trình bày). 6. Cán bộ quản lý (khả năng áp dụng, nhân rộng, chi phí). 7. Giáo viên đồng nghiệp (có làm theo được không). 8. Chuyên gia liêm chính học thuật (nguy cơ sao chép, trích dẫn, khẳng định quá mức).

TÊN SÁNG KIẾN (không đổi): "${v(p.title)}"
${p.rubric.length ? `TIÊU CHÍ CHẤM:\n${rubricText(p)}` : ''}

YÊU CẦU:
- Mỗi thành viên nêu nhận xét cụ thể, chỉ rõ VỊ TRÍ (mục, đoạn) trong bài.
- Tổng hợp BẢNG: STT | Thành viên | Vị trí | Vấn đề | Phân loại | Đề xuất sửa.
- Phân loại theo 4 nhóm: (A) Lỗi nghiêm trọng phải sửa; (B) Cần bổ sung; (C) Nên cải thiện; (D) Điểm mạnh nên giữ.
- 10 câu hỏi hội đồng có thể hỏi khi bảo vệ, kèm gợi ý hướng trả lời DỰA TRÊN nội dung bài (không bịa thêm).
- Không đưa ra cam kết "chắc chắn đạt", không cho điểm nếu không có phiếu chấm.

BẢN SKKN:
"""
${v(text, '[DÁN NỘI DUNG SKKN VÀO ĐÂY]')}
"""`;
}

export function rubricScoringPrompt(p: SkknProject, text = p.draft): string {
  return `Hãy tự đánh giá bản SKKN "${v(p.title)}" dưới đây ${p.rubric.length ? 'THEO ĐÚNG PHIẾU CHẤM do tôi cung cấp' : 'theo TIÊU CHÍ THAM KHẢO (ghi rõ là tham khảo vì tôi chưa có phiếu chấm)'}.

${rubricText(p)}

YÊU CẦU:
- Bảng: STT | Tiêu chí | Điểm tối đa | Địa chỉ minh chứng trong bài (mục/trang/MC..) | Nhận xét | Điểm dự kiến | Lý do trừ điểm | Nội dung cần bổ sung.
- Chấm khắt khe như hội đồng; KHÔNG mặc định cho điểm tối đa; tiêu chí nào thiếu minh chứng thì trừ điểm và ghi rõ.
- Không bịa minh chứng; chỉ dẫn chiếu MC có trong danh mục: ${p.evidence.map((e) => e.code).join(', ') || '(chưa có)'}.
- Kết luận chỉ là DỰ KIẾN tham khảo, không bảo đảm kết quả công nhận.

BẢN SKKN:
"""
${v(text, '[DÁN NỘI DUNG SKKN VÀO ĐÂY]')}
"""`;
}

/** Câu lệnh nhờ AI có công cụ tìm kiếm web rà soát — KHÔNG gửi thông tin cá nhân */
export function webSimilarityPrompt(p: SkknProject, excerpt: string): string {
  return `Hãy dùng công cụ tìm kiếm web (nếu bạn có) để rà soát mức độ tương đồng của các đoạn văn dưới đây với nội dung đã công bố trên Internet.
LƯU Ý: Các đoạn đã được tác giả lược bỏ thông tin cá nhân. Nếu bạn KHÔNG có quyền truy cập web, hãy nói rõ là không thể kiểm tra Internet và chỉ phân tích nguy cơ dựa trên văn phong.

Với mỗi đoạn, trả về BẢNG: STT | Đoạn | Nguồn tìm thấy (URL thật, nếu có) | Nội dung tương đồng | Mức độ | Phân loại (Tương đồng do biểu mẫu / Thuật ngữ chuyên môn phổ biến / Trích dẫn có nguồn / Có nguy cơ sao chép / Cần kiểm tra thêm / Cần bổ sung trích dẫn) | Đề xuất viết lại.
KHÔNG đưa ra "tỷ lệ đạo văn" tổng, không khẳng định "không đạo văn", không bịa URL. Tương đồng không đồng nghĩa với đạo văn.

CÁC ĐOẠN CẦN RÀ SOÁT:
"""
${redactPersonal(excerpt, p)}
"""`;
}

/** Lược bỏ thông tin cá nhân trước khi người dùng mang văn bản đi rà soát bên ngoài */
export function redactPersonal(text: string, p: SkknProject): string {
  let t = text;
  for (const k of ['authorName', 'coAuthors', 'unit']) {
    const val = clean(p.info[k]);
    if (!val) continue;
    for (const part of val.split(/[,;]/).map(clean).filter((x) => x.length > 2)) t = t.split(part).join('[ẨN]');
  }
  t = t.replace(/\b0\d{9,10}\b/g, '[SĐT]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[EMAIL]');
  return t;
}

export function referencesCheckPrompt(p: SkknProject): string {
  return `Hãy kiểm tra danh mục tài liệu tham khảo và căn cứ pháp lý dưới đây:
1. Đánh giá định dạng trích dẫn (tác giả, năm, tên, nơi xuất bản) và chuẩn hóa thống nhất.
2. Với văn bản pháp lý: kiểm tra số hiệu, ngày ban hành, cơ quan ban hành có hợp lý không; văn bản nào có khả năng đã hết hiệu lực hoặc bị thay thế thì đánh dấu.
3. Nếu bạn KHÔNG chắc chắn về một nguồn, ghi [CẦN XÁC MINH NGUỒN] — tuyệt đối không bịa thông tin, không bịa nguồn thay thế.
4. Đề xuất vị trí trích dẫn trong bài cho từng tài liệu nếu có thể.

TÀI LIỆU THAM KHẢO:
${v(p.info.references)}

CĂN CỨ PHÁP LÝ:
${v(p.info.legalBasis)}`;
}

const SOLUTION_16 = 'tên giải pháp; mục tiêu; cơ sở khoa học/thực tiễn; vấn đề giải quyết; đối tượng; điều kiện; nguồn lực; các bước thực hiện; vai trò giáo viên; vai trò học sinh/đối tượng; sản phẩm; công cụ đánh giá; kết quả; minh chứng; điểm khác cách làm cũ; hạn chế và lưu ý';

export interface QuickAction {
  id: string;
  label: string;
  round: number; // vòng gợi ý
  build: (p: SkknProject) => string;
}

export const QUICK_ACTIONS: QuickAction[] = [
  { id: 'suggestTitle', label: 'Đề xuất tên sáng kiến', round: 1, build: (p) => ideationPrompt(p) },
  { id: 'analyzeTitle', label: 'Phân tích tên sáng kiến', round: 1, build: titleAnalysisPrompt },
  { id: 'writeByTitleForm', label: 'Viết theo tên và biểu mẫu', round: 2, build: (p) => coreMetaPrompt(p, `Viết nội dung SKKN bám sát tên "${v(p.title)}" và điền vào ĐÚNG từng mục của biểu mẫu đã khóa.`) },
  { id: 'outline', label: 'Lập đề cương', round: 1, build: (p) => `${coreMetaPrompt(p, 'Lập ĐỀ CƯƠNG CHI TIẾT (chưa viết toàn văn): với mỗi mục của biểu mẫu nêu các ý chính, số liệu cần dùng, minh chứng cần dẫn chiếu, và thông tin còn thiếu.')}` },
  { id: 'writeAll', label: 'Viết toàn bộ SKKN', round: 2, build: (p) => coreMetaPrompt(p) },
  { id: 'writeSection', label: 'Viết từng mục', round: 2, build: (p) => `${coreMetaPrompt(p, 'Chỉ viết MỤC sau đây (giữ nguyên tên mục): [GHI TÊN MỤC]. Không viết các mục khác. Bảo đảm thống nhất với các mục đã có.')}` },
  { id: 'proposeSolutions', label: 'Đề xuất giải pháp', round: 1, build: (p) => `Dựa trên tên sáng kiến "${v(p.title)}" (giữ nguyên) và thực trạng dưới đây, hãy đề xuất 3–5 giải pháp khả thi. Mỗi giải pháp phân tích đủ 16 điểm: ${SOLUTION_16}.\nGhi rõ đây là ĐỀ XUẤT; tôi sẽ chọn và thực hiện thực tế. Không viết kết quả giả định như kết quả thật.\n\n${authorInfo(p)}\n- Thực trạng: ${v(p.info.status)}\n- Nguyên nhân: ${v(p.info.causes)}\n- Điều kiện: ${v(p.info.resources)}\n- Giải pháp tôi đã có:\n${solutionsText(p)}` },
  { id: 'novelty', label: 'Phân tích tính mới', round: 3, build: (p) => `Hãy phân tích TÍNH MỚI của sáng kiến "${v(p.title)}" một cách thận trọng.\n- Cách làm cũ: ${v(p.info.oldWay)}\n- Điểm mới tác giả nêu: ${v(p.info.newPoint)}\n- Giải pháp:\n${solutionsText(p)}\n\nYÊU CẦU:\n1. Bảng so sánh: Khía cạnh | Cách làm cũ | Cách làm trong sáng kiến | Điểm khác biệt | Căn cứ/minh chứng.\n2. Phân biệt: mới hoàn toàn / cải tiến / áp dụng sáng tạo trong điều kiện cụ thể.\n3. Việc sử dụng AI, phần mềm, công nghệ KHÔNG tự động là tính mới — chỉ ra cái mới nằm ở cách tổ chức, quy trình, sản phẩm.\n4. Không khẳng định "hoàn toàn mới", "chưa ai làm"; nêu những điểm tác giả cần tra cứu thêm để tránh trùng.\n5. Đề xuất cách diễn đạt tính mới khiêm tốn, có căn cứ.` },
  { id: 'survey', label: 'Tạo phiếu khảo sát', round: 1, build: (p) => `Hãy thiết kế PHIẾU KHẢO SÁT trước và sau khi áp dụng sáng kiến "${v(p.title)}".\n- Đối tượng khảo sát: ${v(p.info.target)} | Phạm vi: ${v(p.info.applyScope)}\n- Mục tiêu đo lường gắn với từng giải pháp:\n${solutionsText(p)}\n\nYÊU CẦU: 10–15 câu hỏi (thang Likert 5 mức + câu hỏi mở), ngôn ngữ phù hợp lứa tuổi, không thu thập họ tên/thông tin nhận diện học sinh; kèm bảng tổng hợp TRỐNG và hướng dẫn tính tỷ lệ. Không điền số liệu mẫu.` },
  { id: 'analyzeData', label: 'Phân tích số liệu', round: 3, build: (p) => `Hãy phân tích số liệu hiệu quả dưới đây (ứng dụng đã tính sẵn tỷ lệ, chênh lệch cục bộ):\n${dataText(p)}\n\nYÊU CẦU:\n1. Kiểm tra lại cách tính; phát hiện mâu thuẫn (tổng, mẫu số, tỷ lệ >100%, nhóm khác cỡ mẫu).\n2. Viết nhận xét khách quan: phân biệt "điểm phần trăm" và "% tăng tương đối"; không suy diễn nhân quả quá mức.\n3. Nêu hạn chế của dữ liệu (cỡ mẫu, thời gian, yếu tố khác).\n4. KHÔNG thêm số liệu mới, không làm tròn sai lệch.` },
  { id: 'tablesCharts', label: 'Tạo bảng và biểu đồ', round: 3, build: (p) => `Từ số liệu thật dưới đây, hãy trình bày lại thành bảng chuẩn (tên bảng, đơn vị, nguồn) và đề xuất loại biểu đồ phù hợp (cột/tròn/đường) với tiêu đề, nhãn trục, chú thích, nguồn. Không thêm, không sửa số liệu.\n${dataText(p)}` },
  { id: 'evidenceMatch', label: 'Đối chiếu minh chứng', round: 3, build: (p) => `Hãy đối chiếu các nhận định trong bản SKKN với danh mục minh chứng.\n\nDANH MỤC MINH CHỨNG:\n${evidenceText(p)}\n\nBẢNG ĐỐI CHIẾU SƠ BỘ (ứng dụng tự lập):\n${claimEvidenceTable(p).map((r, k) => `${k + 1}. ${r.claim} → ${r.codes.join(', ') || 'CHƯA CÓ MC'}`).join('\n') || '(chưa có bản thảo)'}\n\nYÊU CẦU: Bảng Nhận định | Vị trí | Mã MC | Minh chứng có chứng minh được không | Đề xuất. Chỉ ra nhận định thiếu minh chứng, minh chứng không khớp, minh chứng ngoài thời gian áp dụng (${v(p.info.period)}). Không bịa thêm minh chứng.\n\nBẢN SKKN:\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'plagiarismReview', label: 'Rà soát đạo văn', round: 3, build: (p) => webSimilarityPrompt(p, p.draft || '[DÁN CÁC ĐOẠN CẦN RÀ SOÁT]') },
  { id: 'duplicateCheck', label: 'Kiểm tra trùng lặp', round: 3, build: (p) => `Hãy rà soát bản SKKN dưới đây để tìm: (1) câu/đoạn lặp ý trong cùng tài liệu; (2) đoạn mang văn phong "sao chép" (lý thuyết chung chung, định nghĩa dài không trích nguồn); (3) đoạn cần bổ sung trích dẫn. Trả về bảng STT | Vị trí | Đoạn | Loại | Đề xuất viết lại bằng ngôn ngữ của tác giả (giữ nguyên ý, số liệu). Không đưa ra tỷ lệ trùng lặp.\n\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'checkRefs', label: 'Kiểm tra tài liệu tham khảo', round: 3, build: referencesCheckPrompt },
  { id: 'upgradeContent', label: 'Nâng cấp nội dung', round: 5, build: (p) => `${coreMetaPrompt(p, 'NÂNG CẤP bản SKKN có sẵn (dán ở cuối): giữ nguyên tên, cấu trúc biểu mẫu, số liệu thật và ý của tác giả; tăng logic, độ cụ thể, sự gắn kết minh chứng; đánh dấu [ĐÃ SỬA] ở đoạn thay đổi lớn và liệt kê thay đổi ở cuối.')}\n\nBẢN HIỆN TẠI:\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'convertForm', label: 'Chuyển đổi biểu mẫu', round: 2, build: (p) => `Hãy CHUYỂN nội dung SKKN dưới đây sang BIỂU MẪU MỚI. Không thêm ý mới, không bỏ số liệu/minh chứng; nội dung nào không có mục tương ứng thì liệt kê riêng để tác giả quyết định; mục nào của biểu mẫu mới chưa có nội dung thì ghi [CẦN BỔ SUNG].\n\n${formText(p)}\n\nTÊN SÁNG KIẾN (giữ nguyên): "${v(p.title)}"\n\nNỘI DUNG CŨ:\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'shorten', label: 'Rút gọn theo số trang', round: 5, build: (p) => `Hãy RÚT GỌN bản SKKN xuống ${v(p.info.pageLimit, '[SỐ TRANG]')} (khổ A4, cỡ chữ 13–14). Ưu tiên giữ: giải pháp, số liệu, minh chứng, kết quả. Cắt: lý thuyết chung, ý lặp. Giữ nguyên tên sáng kiến và cấu trúc mục. Cuối bài liệt kê những gì đã lược bỏ.\n\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'council', label: 'Phản biện như hội đồng', round: 4, build: (p) => councilPrompt(p) },
  { id: 'rubricScore', label: 'Chấm điểm theo mẫu', round: 4, build: (p) => rubricScoringPrompt(p) },
  { id: 'finalize', label: 'Hoàn thiện trước khi nộp', round: 5, build: (p) => `Hãy rà soát LẦN CUỐI bản SKKN trước khi nộp theo danh sách:\n1. Tên sáng kiến đúng nguyên văn "${v(p.title)}" ở mọi vị trí.\n2. Đúng cấu trúc biểu mẫu, đánh số, thứ tự.\n3. Số liệu thống nhất giữa các mục và với bảng.\n4. Mọi nhận định hiệu quả có minh chứng (MC..).\n5. Không còn [CẦN BỔ SUNG]/[CẦN XÁC MINH] chưa xử lý — liệt kê nếu còn.\n6. Chính tả, dấu câu, viết hoa, thể thức.\n7. Không còn khẳng định tuyệt đối, phóng đại.\n8. Không còn thông tin cá nhân học sinh.\n9. Tài liệu tham khảo định dạng thống nhất.\n10. Không còn dấu vết hội thoại của AI.\nTrả về bảng: Hạng mục | Đạt/Chưa đạt | Vị trí | Cách sửa. KHÔNG tự sửa nội dung chuyên môn.\n\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'application', label: 'Viết đơn công nhận', round: 5, build: (p) => `Hãy soạn ĐƠN ĐỀ NGHỊ CÔNG NHẬN SÁNG KIẾN ${p.docs.some((d) => d.group === 'A' && /đơn/i.test(d.type)) ? 'theo ĐÚNG mẫu đơn tôi tải lên (giữ nguyên cấu trúc)' : 'theo mẫu phổ biến (ghi rõ là mẫu tham khảo, cần đối chiếu mẫu của đơn vị)'}.\nTên sáng kiến (giữ nguyên): "${v(p.title)}"\n${authorInfo(p)}\n- Lĩnh vực: ${v(p.info.field)} | Ngày áp dụng lần đầu: ${v(p.info.firstApplyDate)}\n- Tóm tắt giải pháp:\n${solutionsText(p)}\nThông tin thiếu ghi [CẦN BỔ SUNG]. Không bịa số liệu, lợi ích.\n${docsText(p, ['A'], 2500)}` },
  { id: 'effectReport', label: 'Báo cáo hiệu quả áp dụng', round: 5, build: (p) => `Hãy soạn BÁO CÁO HIỆU QUẢ ÁP DỤNG sáng kiến "${v(p.title)}" (giữ nguyên tên) chỉ dựa trên số liệu và minh chứng thật dưới đây; phân biệt rõ hiệu quả đã đo được và nhận định định tính.\n${dataText(p)}\n- Kết quả định tính: ${v(p.info.resultsText)}\n- Hiệu quả kinh tế/xã hội: ${v(p.info.effectiveness)}\nMINH CHỨNG:\n${evidenceText(p)}` },
  { id: 'defense', label: 'Bài thuyết trình bảo vệ', round: 5, build: (p) => `Hãy soạn BÀI THUYẾT TRÌNH BẢO VỆ SKKN "${v(p.title)}" trong 7–10 phút: dàn ý 10–12 slide (tiêu đề, ý chính, số liệu/biểu đồ cần đưa, minh chứng hình ảnh), lời nói cho từng slide, và 10 câu hỏi hội đồng hay hỏi kèm gợi ý trả lời dựa trên nội dung thật. Không thêm số liệu mới.\n\nNỘI DUNG SKKN:\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
  { id: 'fullDossier', label: 'Xuất hồ sơ hoàn chỉnh', round: 5, build: (p) => `${coreMetaPrompt(p, 'Hoàn thiện TOÀN BỘ HỒ SƠ: (1) nội dung SKKN theo biểu mẫu; (2) danh mục minh chứng; (3) phụ lục bảng số liệu; (4) danh sách việc tác giả còn phải làm. Giữ nguyên tên và biểu mẫu.')}\n\nBẢN HIỆN TẠI:\n"""\n${v(p.draft, '[DÁN NỘI DUNG]')}\n"""` },
];

/** Chia thành nhiều câu lệnh theo giai đoạn khi quá dài */
export function splitStages(p: SkknProject, maxChars = 14000): string[] {
  const full = coreMetaPrompt(p);
  if (full.length <= maxChars) return [full];
  const stages: string[] = [];
  stages.push(`${coreMetaPrompt({ ...p, docs: [] }, 'GIAI ĐOẠN 1/N: Đọc kỹ toàn bộ dữ liệu, KHÔNG viết bài. Chỉ trả về: (a) tóm tắt dữ liệu bạn hiểu, (b) danh sách thông tin còn thiếu, (c) đề cương theo đúng biểu mẫu. Tôi sẽ gửi tiếp phần tài liệu và yêu cầu viết từng mục.')}`);
  const docs = docsText(p, ['B', 'C'], 6000);
  if (docs.length > 50) {
    for (let k = 0; k < docs.length; k += maxChars - 800) stages.push(`GIAI ĐOẠN TÀI LIỆU (phần ${Math.floor(k / (maxChars - 800)) + 1}): Đây là tài liệu bổ sung. Chỉ đọc và ghi nhớ, trả lời "Đã nhận" kèm 3 ý chính.\n"""\n${docs.slice(k, k + maxChars - 800)}\n"""`);
  }
  const secs = p.formSections.filter((s) => s.kind === 'section' && s.level <= 2);
  const groups: string[][] = [];
  for (const s of secs) {
    if (!groups.length || groups[groups.length - 1].length >= 2) groups.push([]);
    groups[groups.length - 1].push(s.title);
  }
  for (const g of groups.length ? groups : [['Toàn bộ nội dung chính']]) stages.push(`GIAI ĐOẠN VIẾT: Dựa trên dữ liệu và đề cương đã thống nhất, hãy viết ĐẦY ĐỦ các mục: ${g.map((x) => `"${x}"`).join(', ')}. Giữ nguyên tên mục, thống nhất số liệu với các phần đã viết, tuân thủ toàn bộ ràng buộc ban đầu (tên "${v(p.title)}" đã khóa; không bịa số liệu/minh chứng).`);
  stages.push('GIAI ĐOẠN CUỐI: Rà soát toàn bộ các phần đã viết: thống nhất số liệu, thuật ngữ, ngôi kể; trả về Phần 2–7 (thông tin thiếu, bảng đối chiếu minh chứng, rủi ro trùng lặp, tự đánh giá, câu hỏi phản biện, việc cần làm) TÁCH RIÊNG khỏi nội dung SKKN.');
  const n = stages.length;
  return stages.map((s, k) => s.replace('GIAI ĐOẠN 1/N', `GIAI ĐOẠN 1/${n}`).replace(/^GIAI ĐOẠN (TÀI LIỆU|VIẾT|CUỐI)/, `GIAI ĐOẠN ${k + 1}/${n} – $1`));
}

/** Câu lệnh cho từng vòng trong quy trình 5 vòng */
export function roundPrompt(p: SkknProject, round: number): string {
  switch (round) {
    case 1: return p.title ? `${titleAnalysisPrompt(p)}\n\nSau đó lập đề cương theo biểu mẫu:\n${formText(p)}` : ideationPrompt(p);
    case 2: return splitStages(p)[0];
    case 3: return QUICK_ACTIONS.find((a) => a.id === 'evidenceMatch')!.build(p);
    case 4: return councilPrompt(p);
    default: return QUICK_ACTIONS.find((a) => a.id === 'finalize')!.build(p);
  }
}
