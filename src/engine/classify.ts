import type { Classification, Domain, Extracted } from '../types';
import { DOMAINS, DOMAIN_LIST } from './domains';
import { hasPhrase, hasPhraseExact, normalize } from '../lib/text';

/**
 * Phân loại lĩnh vực theo từ khóa tiếng Việt (quy tắc cục bộ, không dùng AI).
 * - Từ khóa "strong" khớp có dấu (tránh nhầm "ảnh" với "anh") — 3 điểm
 * - Từ khóa thường khớp sau khi bỏ dấu (hỗ trợ gõ không dấu) — 2 điểm
 */
export function classify(idea: string): Classification {
  const lower = idea.toLowerCase();
  const norm = normalize(idea);
  const scores: Partial<Record<Domain, number>> = {};
  const matched: string[] = [];

  for (const d of DOMAIN_LIST) {
    if (d.id === 'general') continue;
    let s = 0;
    for (const kw of d.strong) {
      if (hasPhraseExact(lower, kw)) {
        s += 3;
        matched.push(kw);
      }
    }
    for (const kw of d.keywords) {
      const isRegex = /\\/.test(kw);
      const ok = isRegex ? new RegExp(`(^|[^a-z0-9])${kw}`).test(norm) : hasPhrase(norm, kw);
      // Bỏ qua từ khóa 1 âm tiết ngắn dễ gây nhầm khi bỏ dấu
      if (ok && (kw.length > 3 || isRegex)) {
        s += 2;
        if (!matched.includes(kw)) matched.push(kw);
      }
    }
    if (s > 0) scores[d.id] = s;
  }

  // Quy tắc ưu tiên đặc thù
  if (/\banh\b.{0,40}\bthanh video\b|\btu (mot )?(buc )?anh\b.{0,30}\bvideo\b|image.to.video/.test(norm) && /ảnh|image/i.test(idea)) {
    scores.image_to_video = (scores.image_to_video ?? 0) + 8;
  }
  if ((scores.image_to_video ?? 0) > 0) scores.image_to_video = (scores.image_to_video ?? 0) + 4;
  if ((scores.image_edit ?? 0) > 0) scores.image_edit = (scores.image_edit ?? 0) + 3;
  // "kế hoạch bài dạy" thuộc giáo dục, không phải hành chính
  if (hasPhrase(norm, 'ke hoach bai day') || hasPhrase(norm, 'giao an')) {
    scores.admin = Math.max(0, (scores.admin ?? 0) - 3);
  }
  // poster/infographic: ưu tiên thiết kế hơn ảnh
  if ((scores.design ?? 0) > 0 && (scores.image ?? 0) > 0) scores.design = (scores.design ?? 0) + 2;

  const ranked = (Object.entries(scores) as [Domain, number][])
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) {
    return { domain: 'general', confidence: 0.2, scores, secondary: [], matched };
  }
  const [top, topScore] = ranked[0];
  const second = ranked[1]?.[1] ?? 0;
  const total = ranked.reduce((a, [, v]) => a + v, 0);
  const confidence = Math.min(0.97, 0.35 + (topScore - second) / (total + 2) + Math.min(topScore, 9) / 30);
  return {
    domain: top,
    confidence: Math.round(confidence * 100) / 100,
    scores,
    secondary: ranked.slice(1, 3).filter(([, v]) => v >= topScore * 0.5).map(([d]) => d),
    matched,
  };
}

/** Trích xuất thông tin có cấu trúc từ ý tưởng bằng biểu thức chính quy */
export function extract(idea: string): Extracted {
  const norm = normalize(idea);
  const out: Extracted = {};
  const m = (re: RegExp) => idea.match(re);

  const grade = norm.match(/\blop\s*(\d{1,2})\b/);
  if (grade) out.grade = `Lớp ${grade[1]}`;

  const aud = m(/(?:cho|dành cho|đối tượng(?: là)?)\s+((?:học sinh|sinh viên|phụ huynh|lãnh đạo|giáo viên|khách hàng|cán bộ|người mới|trẻ em|nhân viên|đảng viên|độc giả|người dùng)[^,.;\n]{0,40})/i);
  if (aud) out.audience = aud[1].trim();

  const len = m(/(\d+\s*(?:-\s*\d+\s*)?(?:từ|chữ|trang|đoạn|câu|slide|trang chiếu))/i);
  if (len) out.length = len[1];

  const dur = m(/(\d+\s*(?:giây|phút|tiết|s)\b)/i);
  if (dur) out.duration = dur[1];

  const ar = idea.match(/\b(\d{1,2}\s*:\s*\d{1,2})\b/);
  if (ar) out.aspectRatio = ar[1].replace(/\s/g, '');
  else if (/tiktok|reels|shorts/.test(norm)) out.aspectRatio = '9:16';

  if (/\bjson\b/.test(norm)) out.format = 'JSON';
  else if (/\bbang\b|dang bang/.test(norm)) out.format = 'Bảng';
  else if (/markdown/.test(norm)) out.format = 'Markdown';
  else if (/gach dau dong/.test(norm)) out.format = 'Gạch đầu dòng';

  if (/tieng anh|english/.test(norm)) out.language = 'Tiếng Anh';

  const qty = m(/(\d+)\s*(câu hỏi|câu|ý tưởng|phương án|bài|cảnh|phân cảnh|slide|mục)/i);
  if (qty) out.quantity = `${qty[1]} ${qty[2]}`;

  const subj = norm.match(/\bmon\s+(toan|ngu van|van|tieng anh|hoa hoc|hoa|vat ly|ly|sinh hoc|sinh|lich su|dia ly|tin hoc|cong nghe|khtn|gdcd)/);
  if (subj) {
    const map: Record<string, string> = { toan: 'Toán', 'ngu van': 'Ngữ văn', van: 'Ngữ văn', 'tieng anh': 'Tiếng Anh', 'hoa hoc': 'Hóa học', hoa: 'Hóa học', 'vat ly': 'Vật lý', ly: 'Vật lý', 'sinh hoc': 'Sinh học', sinh: 'Sinh học', 'lich su': 'Lịch sử', 'dia ly': 'Địa lý', 'tin hoc': 'Tin học', 'cong nghe': 'Công nghệ', khtn: 'Khoa học tự nhiên', gdcd: 'GDCD' };
    out.subject = map[subj[1]];
  } else if (/hoa hoc/.test(norm)) out.subject = 'Hóa học';

  return out;
}

export function domainLabel(d: Domain): string {
  return DOMAINS[d].label;
}
