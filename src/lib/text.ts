// Tiện ích xử lý văn bản tiếng Việt

/** Bỏ dấu tiếng Việt, chuyển chữ thường. "Đường" -> "duong" */
export function removeDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function normalize(input: string): string {
  return removeDiacritics(input.toLowerCase()).replace(/\s+/g, ' ').trim();
}

/** Tìm kiếm không phân biệt dấu: mọi từ trong query đều phải xuất hiện */
export function fuzzyIncludes(haystack: string, query: string): boolean {
  const h = normalize(haystack);
  const words = normalize(query).split(' ').filter(Boolean);
  return words.every((w) => h.includes(w));
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Kiểm tra cụm từ xuất hiện như một từ/cụm độc lập (đã chuẩn hóa) */
export function hasPhrase(normText: string, phrase: string): boolean {
  const p = normalize(phrase);
  if (!p) return false;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(p)}($|[^a-z0-9])`);
  return re.test(normText);
}

/** Khớp có dấu (chữ thường) — dùng cho từ khóa dễ nhầm khi bỏ dấu, ví dụ "ảnh" vs "anh" */
export function hasPhraseExact(lowerText: string, phrase: string): boolean {
  const p = phrase.toLowerCase();
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(p)}($|[^\\p{L}\\p{N}])`, 'u');
  return re.test(lowerText);
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Loại bỏ dòng trùng lặp (so sánh sau chuẩn hóa), trả về số dòng bị loại */
export function dedupeLines(lines: string[]): { lines: string[]; removed: number } {
  const seen = new Set<string>();
  const out: string[] = [];
  let removed = 0;
  for (const line of lines) {
    const key = normalize(line).replace(/[.;:,!-]+$/g, '').replace(/^[-*•\d.)\s]+/, '');
    if (!key) {
      out.push(line);
      continue;
    }
    if (seen.has(key)) {
      removed++;
      continue;
    }
    seen.add(key);
    out.push(line);
  }
  return { lines: out, removed };
}

export function uid(prefix = ''): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${prefix}${Date.now().toString(36)}${rnd}`;
}

export function clean(s: string | undefined | null): string {
  return (s ?? '').replace(/\s+/g, ' ').trim();
}

export function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m} phút ${r.toString().padStart(2, '0')} giây` : `${r} giây`;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function slugify(s: string): string {
  return normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'prompt';
}
