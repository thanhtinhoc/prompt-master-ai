import type { BuildResult, MetaOptions, MetaOutputMode } from '../types';
import { DOMAINS } from './domains';

export const META_MODE_LABELS: Record<MetaOutputMode, string> = {
  final_only: 'Chỉ trả về Prompt hoàn chỉnh',
  with_explanation: 'Trả về Prompt kèm giải thích',
  three_variants: 'Tạo 3 phương án khác nhau',
  bilingual: 'Tạo phiên bản tiếng Việt và tiếng Anh',
  execute: 'Thực hiện luôn nhiệm vụ sau khi tối ưu',
};

function outputInstruction(modes: MetaOutputMode[]): string {
  const lines: string[] = [];
  const set = new Set(modes);
  if (set.has('three_variants')) {
    lines.push('Tạo 3 phương án Prompt khác nhau về cách tiếp cận (A: ngắn gọn – dùng ngay; B: cân bằng; C: chuyên sâu nhất). Mỗi phương án đặt trong một khối mã riêng, có tiêu đề và 1 câu nêu khi nào nên dùng.');
  } else {
    lines.push('Viết MỘT Prompt cuối cùng hoàn chỉnh, đặt trong một khối mã (```) để tôi sao chép ngay.');
  }
  if (set.has('bilingual')) lines.push('Với mỗi Prompt, cung cấp cả bản tiếng Việt và bản tiếng Anh tương đương (hai khối mã riêng).');
  if (set.has('with_explanation')) lines.push('Sau Prompt, giải thích ngắn gọn (tối đa 8 gạch đầu dòng): đã thay đổi gì so với ý tưởng ban đầu và vì sao.');
  if (set.has('final_only') && !set.has('with_explanation')) lines.push('Không giải thích thêm ngoài phần câu hỏi bổ sung (nếu có) và Prompt cuối cùng.');
  if (set.has('execute')) lines.push('Sau khi hoàn thiện Prompt, hãy THỰC HIỆN LUÔN nhiệm vụ theo đúng Prompt đó và trình bày kết quả dưới tiêu đề "KẾT QUẢ THỰC HIỆN".');
  return lines.map((l, i) => `${i + 1}. ${l}`).join('\n');
}

/**
 * Tạo Meta-Prompt: câu lệnh yêu cầu AI bên ngoài (ChatGPT/Claude/Gemini)
 * phân tích, phản biện và viết lại Prompt hoàn chỉnh.
 * Phần phân tích cục bộ được đưa vào để AI có điểm khởi đầu tốt hơn.
 */
export function buildMetaPrompt(idea: string, local: BuildResult | null, opts: MetaOptions): string {
  const d = local ? DOMAINS[local.classification.domain] : null;
  const localBlock = local
    ? [
        `- Lĩnh vực dự đoán (theo từ khóa): ${d!.label} (độ tin cậy ${Math.round(local.classification.confidence * 100)}%)`,
        local.missing.length ? `- Thông tin có thể còn thiếu: ${local.missing.map((m) => m.label).join('; ')}` : '- Chưa phát hiện thiếu thông tin bắt buộc theo quy tắc.',
        local.conflicts.length ? `- Mâu thuẫn phát hiện: ${local.conflicts.map((c) => c.message).join(' | ')}` : '- Chưa phát hiện mâu thuẫn theo quy tắc.',
      ].join('\n')
    : '- (Không có phân tích cục bộ)';

  const ask = opts.askQuestions
    ? 'Nếu thiếu thông tin QUAN TRỌNG khiến kết quả có thể sai hướng, hãy đặt tối đa 5 câu hỏi bổ sung ngắn gọn (kèm gợi ý đáp án) TRƯỚC, rồi dừng lại chờ tôi trả lời. Nếu thông tin đã đủ để làm tốt, KHÔNG hỏi mà thực hiện ngay, ghi rõ các giả định.'
    : 'Không đặt câu hỏi. Với thông tin còn thiếu, hãy tự đưa ra giả định hợp lý và đánh dấu [GIẢ ĐỊNH] ngay trong Prompt để tôi chỉnh sửa.';

  return `# VAI TRÒ
Bạn là chuyên gia Prompt Engineering hàng đầu, đồng thời là chuyên gia trong lĩnh vực của yêu cầu dưới đây. Bạn có tư duy phản biện, hiểu rõ cách các mô hình AI diễn giải câu lệnh.

# Ý TƯỞNG BAN ĐẦU CỦA TÔI
"""
${idea.trim() || '[Chưa nhập ý tưởng]'}
"""

# PHÂN TÍCH SƠ BỘ (do ứng dụng thực hiện bằng quy tắc cục bộ, có thể chưa chính xác)
${localBlock}
${local ? `\n# BẢN NHÁP PROMPT (tham khảo, được phép thay đổi toàn bộ)\n"""\n${local.prompt}\n"""\n` : ''}
# NHIỆM VỤ CỦA BẠN
Thực hiện tuần tự các bước sau:
1. Phân tích mục đích THỰC SỰ của tôi (điều tôi cần đạt được, không chỉ điều tôi viết ra).
2. Xác định lĩnh vực chuyên môn và vai trò chuyên gia phù hợp nhất.
3. Xác định thông tin còn thiếu và mức độ ảnh hưởng của từng thông tin.
4. ${ask}
5. Lựa chọn cấu trúc Prompt phù hợp nhất với loại nhiệm vụ (không dùng khuôn mẫu máy móc; chỉ giữ thành phần thực sự cần thiết).
6. Phát hiện và xử lý các yêu cầu mâu thuẫn hoặc mơ hồ; nêu rõ cách bạn đã xử lý.
7. Đề xuất các tiêu chí giúp nâng cao chất lượng kết quả (độ chính xác, kiểm chứng, định dạng…).
8. Viết lại Prompt hoàn chỉnh: rõ vai trò, bối cảnh, nhiệm vụ, ràng buộc, định dạng đầu ra, cách kiểm chứng.
9. Tự kiểm tra và phản biện Prompt vừa viết: tìm điểm yếu, chỗ có thể khiến AI hiểu sai, rồi sửa lại.
10. Xuất Prompt cuối cùng có thể sao chép và sử dụng ngay.

# YÊU CẦU ĐẦU RA
${outputInstruction(opts.modes)}

# NGUYÊN TẮC
- Không bịa đặt số liệu, căn cứ pháp lý, tài liệu tham khảo; nếu cần, để chỗ trống dạng [CẦN BỔ SUNG].
- Prompt cuối cùng phải dùng được độc lập trong một cuộc trò chuyện mới.
- Viết bằng tiếng Việt chuẩn (trừ khi được yêu cầu bản tiếng Anh).${opts.targetAI ? `\n- Prompt cuối cùng sẽ được dùng trên: ${opts.targetAI}. Tối ưu theo đặc điểm của nền tảng này.` : ''}`;
}

/** Meta-Prompt yêu cầu AI phản biện một prompt sẵn có */
export function buildCritiqueMetaPrompt(prompt: string, localScore?: number): string {
  return `# VAI TRÒ
Bạn là chuyên gia đánh giá và tối ưu Prompt cho các mô hình ngôn ngữ lớn.

# PROMPT CẦN ĐÁNH GIÁ
"""
${prompt.trim()}
"""
${localScore !== undefined ? `\n(Điểm tham khảo theo quy tắc cục bộ của ứng dụng: ${localScore}/100 — chỉ dựa trên cấu trúc, chưa đánh giá ngữ nghĩa.)\n` : ''}
# NHIỆM VỤ
1. Chấm điểm Prompt theo thang 100 với các tiêu chí: mục tiêu rõ ràng (15), bối cảnh (10), nhiệm vụ cụ thể (15), dữ liệu đầu vào (10), ràng buộc (10), định dạng đầu ra (10), tính nhất quán (10), khả năng kiểm chứng (10), tính khả thi (5), mức độ tối ưu (5). Trình bày bằng bảng: tiêu chí – điểm – nhận xét.
2. Chỉ ra các điểm mơ hồ, mâu thuẫn, hoặc có thể khiến AI hiểu sai (trích nguyên văn câu có vấn đề).
3. Chỉ ra thông tin còn thiếu và đặt câu hỏi cho tôi nếu cần.
4. Viết lại phiên bản tối ưu trong một khối mã để sao chép ngay.
5. Liệt kê ngắn gọn những thay đổi chính và lý do.

Không chấm điểm cao chỉ vì Prompt dài. Không bịa thông tin không có trong Prompt gốc; dùng [CẦN BỔ SUNG] cho chỗ thiếu.`;
}

/** Meta-Prompt phân tích ảnh — người dùng tự đính kèm ảnh trên nền tảng AI */
export function buildImageAnalysisMeta(purpose: 'recreate' | 'edit' | 'character' | 'video', extra = ''): string {
  const goals: Record<typeof purpose, string> = {
    recreate: 'viết Prompt tạo ảnh có thể tái tạo bức ảnh này với độ tương đồng cao nhất',
    edit: 'xác định các thành phần của ảnh để tôi viết lệnh chỉnh sửa chính xác (giữ nguyên gì, thay đổi gì)',
    character: 'trích xuất HỒ SƠ NHÂN VẬT chi tiết để giữ nhân vật đồng nhất khi tạo nhiều ảnh/video',
    video: 'viết Prompt chuyển ảnh này thành video ngắn (image-to-video) tự nhiên, giữ nguyên danh tính và bố cục',
  };
  return `# HƯỚNG DẪN: Hãy ĐÍNH KÈM ẢNH vào cuộc trò chuyện trước khi gửi câu lệnh này.

# VAI TRÒ
Bạn là chuyên gia phân tích hình ảnh, nhiếp ảnh và Prompt Engineering cho mô hình tạo ảnh/video.

# NHIỆM VỤ
Quan sát kỹ ảnh đính kèm để ${goals[purpose]}.

# PHÂN TÍCH THEO CẤU TRÚC
1. Chủ thể: số lượng, giới tính, độ tuổi ước lượng, khuôn mặt, tóc, trang phục, phụ kiện, biểu cảm, tư thế.
2. Bối cảnh: địa điểm, thời gian, thời tiết, đồ vật xung quanh.
3. Kỹ thuật: góc máy, khoảng cách, tiêu cự ước lượng, độ sâu trường ảnh, bố cục.
4. Ánh sáng: hướng, chất lượng (cứng/mềm), nhiệt độ màu.
5. Màu sắc & phong cách: bảng màu chủ đạo, phong cách nghệ thuật, chất liệu.
${purpose === 'character' ? '6. Hồ sơ nhân vật: liệt kê đặc điểm CỐ ĐỊNH (khuôn mặt, tóc, màu da, vóc dáng, trang phục, phụ kiện) bằng mô tả khách quan, đo lường được; tách riêng đặc điểm có thể thay đổi (biểu cảm, tư thế).\n' : ''}
# QUY TẮC
- Chỉ mô tả những gì quan sát được; điểm nào không chắc chắn ghi "(ước lượng)".
- Không nhận diện danh tính người thật; chỉ mô tả đặc điểm ngoại hình.
${extra ? `- ${extra}\n` : ''}
# ĐẦU RA
- Bảng phân tích theo 5 mục trên.
- Prompt cuối cùng (tiếng Anh và tiếng Việt) trong khối mã để sao chép.
- Negative Prompt đề xuất.`;
}
