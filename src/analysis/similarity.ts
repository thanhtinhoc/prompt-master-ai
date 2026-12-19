import { normalize } from '../lib/text';

/**
 * Kiểm tra trùng lặp CỤC BỘ giữa các tài liệu do người dùng cung cấp.
 * Phương pháp: chuẩn hóa văn bản (bỏ dấu, chữ thường), so khớp n-gram từ
 * (phát hiện cụm từ dài giống nhau) + cosine TF-IDF theo câu (phát hiện câu
 * gần giống). Kết quả chỉ phản ánh phạm vi các tài liệu đã đối chiếu —
 * KHÔNG phải tỷ lệ đạo văn và KHÔNG phải kết quả kiểm tra Internet.
 */

export interface Sentence {
  index: number;
  text: string;
  start: number; // vị trí ký tự trong tài liệu
  line: number; // số dòng (1-based)
  tokens: string[];
}

export type SimilarityType =
  | 'Tương đồng do biểu mẫu'
  | 'Tương đồng do thuật ngữ'
  | 'Trích dẫn đã ghi nguồn'
  | 'Nội dung có nguy cơ sao chép'
  | 'Nội dung cần xác minh'
  | 'Nội dung cần bổ sung trích dẫn'
  | 'Lặp ý trong cùng tài liệu';

export interface SimilarityMatch {
  a: Sentence;
  b: Sentence;
  score: number; // 0..1
  sharedPhrase: string; // cụm n-gram dài nhất chung (đã chuẩn hóa)
  sharedWords: number;
  type: SimilarityType;
  suggestion: string;
  sourceName?: string; // tên tài liệu so sánh (gán khi so với nhiều tài liệu)
}

export interface SimilarityReport {
  matches: SimilarityMatch[];
  checkedSentences: number;
  coverage: number; // tỉ lệ từ của A nằm trong cụm trùng (phạm vi đối chiếu)
  scopeNote: string;
}

export interface SimilarityOptions {
  ngram?: number; // độ dài cụm từ tối thiểu, mặc định 7
  threshold?: number; // ngưỡng cosine câu, mặc định 0.72
  exclusions?: string[]; // tên biểu mẫu, đề mục, cơ quan, văn bản pháp luật, thuật ngữ…
  formHeadings?: string[];
  excludeCitedQuotes?: boolean;
}

const CITED = /(["“][^"”]{10,}["”])\s*\(([^()]*\d{4}[^()]*)\)|\[\d+(?:[,\-–]\s*\d+)*\]/;

export function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  const re = /[^.!?;\n]+(?:[.!?;]+|\n|$)/g;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    const raw = m[0].trim();
    if (m[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    const tokens = normalize(raw).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (tokens.length < 5) continue;
    out.push({ index: i++, text: raw, start: m.index, line: text.slice(0, m.index).split('\n').length, tokens });
  }
  return out;
}

function stripExclusions(tokens: string[], excl: string[][]): string[] {
  if (!excl.length) return tokens;
  const out = [...tokens];
  for (const ex of excl) {
    if (!ex.length) continue;
    for (let i = 0; i + ex.length <= out.length; i++) {
      let ok = true;
      for (let j = 0; j < ex.length; j++) if (out[i + j] !== ex[j]) { ok = false; break; }
      if (ok) for (let j = 0; j < ex.length; j++) out[i + j] = '';
    }
  }
  return out.filter(Boolean);
}

function tfidfVectors(docs: string[][]): Map<string, number>[] {
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);
  const N = docs.length;
  return docs.map((d) => {
    const tf = new Map<string, number>();
    for (const t of d) tf.set(t, (tf.get(t) ?? 0) + 1);
    const v = new Map<string, number>();
    for (const [t, f] of tf) v.set(t, (f / d.length) * (Math.log((N + 1) / ((df.get(t) ?? 0) + 1)) + 1));
    return v;
  });
}

export function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [, v] of a) na += v * v;
  for (const [, v] of b) nb += v * v;
  const [s, l] = a.size < b.size ? [a, b] : [b, a];
  for (const [t, v] of s) dot += v * (l.get(t) ?? 0);
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

function longestCommonRun(a: string[], b: string[]): string[] {
  // Quy hoạch động O(n*m) trên câu (ngắn) — đủ nhanh
  let best = 0;
  let end = 0;
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1] + 1;
        if (cur[j] > best) {
          best = cur[j];
          end = i;
        }
      }
    }
    prev = cur;
  }
  return a.slice(end - best, end);
}

function classify(a: Sentence, score: number, run: number, opts: SimilarityOptions, headingSet: Set<string>, sameDoc: boolean): { type: SimilarityType; suggestion: string } {
  const key = a.tokens.join(' ');
  if (sameDoc) return { type: 'Lặp ý trong cùng tài liệu', suggestion: 'Gộp hoặc diễn đạt lại để tránh lặp ý.' };
  if ([...headingSet].some((h) => h && (key.includes(h) || h.includes(key)))) return { type: 'Tương đồng do biểu mẫu', suggestion: 'Có thể giữ nguyên (nội dung bắt buộc của biểu mẫu).' };
  if (opts.excludeCitedQuotes !== false && CITED.test(a.text)) return { type: 'Trích dẫn đã ghi nguồn', suggestion: 'Kiểm tra trích dẫn đúng chuẩn và nguồn có thật.' };
  if (a.tokens.length <= 10 && run >= a.tokens.length - 1) return { type: 'Tương đồng do thuật ngữ', suggestion: 'Cụm ngắn/thuật ngữ — thường chấp nhận được; cân nhắc thêm vào danh sách loại trừ.' };
  if (score >= 0.9 || run >= 12) return { type: 'Nội dung có nguy cơ sao chép', suggestion: 'Viết lại bằng trải nghiệm, số liệu thực tế của tác giả; nếu kế thừa thì trích dẫn nguồn.' };
  if (score >= 0.8 || run >= 9) return { type: 'Nội dung cần bổ sung trích dẫn', suggestion: 'Ghi nhận nguồn nếu kế thừa ý tưởng/diễn đạt; làm rõ đóng góp riêng.' };
  return { type: 'Nội dung cần xác minh', suggestion: 'Đối chiếu thủ công với nguồn để xác định mức độ kế thừa.' };
}

export function compareDocuments(textA: string, textB: string | null, opts: SimilarityOptions = {}): SimilarityReport {
  const n = opts.ngram ?? 7;
  const threshold = opts.threshold ?? 0.72;
  const excl = (opts.exclusions ?? []).map((e) => normalize(e).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)).filter((x) => x.length);
  const headingSet = new Set((opts.formHeadings ?? []).map((h) => normalize(h).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()));
  const sameDoc = textB === null;
  const A = splitSentences(textA).map((s) => ({ ...s, tokens: stripExclusions(s.tokens, excl) })).filter((s) => s.tokens.length >= 5);
  const B = sameDoc ? A : splitSentences(textB!).map((s) => ({ ...s, tokens: stripExclusions(s.tokens, excl) })).filter((s) => s.tokens.length >= 5);

  // Chỉ mục n-gram của B để lọc nhanh cặp ứng viên
  const gramIndex = new Map<string, number[]>();
  B.forEach((s, bi) => {
    for (let i = 0; i + n <= s.tokens.length; i++) {
      const g = s.tokens.slice(i, i + n).join(' ');
      const arr = gramIndex.get(g) ?? [];
      if (arr[arr.length - 1] !== bi) arr.push(bi);
      gramIndex.set(g, arr);
    }
  });
  const vecs = tfidfVectors([...A.map((s) => s.tokens), ...(sameDoc ? [] : B.map((s) => s.tokens))]);
  const vA = vecs.slice(0, A.length);
  const vB = sameDoc ? vA : vecs.slice(A.length);

  const matches: SimilarityMatch[] = [];
  const coveredA = new Array(A.length).fill(0);
  A.forEach((sa, ai) => {
    const cands = new Set<number>();
    for (let i = 0; i + n <= sa.tokens.length; i++) for (const bi of gramIndex.get(sa.tokens.slice(i, i + n).join(' ')) ?? []) cands.add(bi);
    // Ứng viên bổ sung theo cosine (câu diễn đạt lại không còn n-gram dài)
    if (B.length <= 4000) B.forEach((_, bi) => { if (!cands.has(bi) && cosine(vA[ai], vB[bi]) >= threshold) cands.add(bi); });
    let best: SimilarityMatch | null = null;
    for (const bi of cands) {
      if (sameDoc && bi <= ai) continue;
      const sb = B[bi];
      const score = cosine(vA[ai], vB[bi]);
      const run = longestCommonRun(sa.tokens, sb.tokens);
      if (score < threshold && run.length < n) continue;
      const cls = classify(sa, score, run.length, opts, headingSet, sameDoc);
      const m: SimilarityMatch = { a: sa, b: sb, score: Math.round(score * 100) / 100, sharedPhrase: run.join(' '), sharedWords: run.length, ...cls };
      if (!best || m.score + m.sharedWords / 50 > best.score + best.sharedWords / 50) best = m;
    }
    if (best) {
      matches.push(best);
      coveredA[ai] = Math.max(best.sharedWords, Math.round(best.score >= 0.9 ? sa.tokens.length : 0));
    }
  });
  const totalWords = A.reduce((s, x) => s + x.tokens.length, 0);
  const covered = coveredA.reduce((s, x, i) => s + Math.min(x, A[i].tokens.length), 0);
  return {
    matches,
    checkedSentences: A.length,
    coverage: totalWords ? Math.round((covered / totalWords) * 1000) / 10 : 0,
    scopeNote: sameDoc
      ? 'Phạm vi: chỉ trong nội bộ tài liệu này (phát hiện lặp ý theo thuật toán cục bộ).'
      : 'Phạm vi: chỉ giữa hai tài liệu đã chọn trên thiết bị. Tỷ lệ tương đồng KHÔNG đồng nghĩa tỷ lệ đạo văn; ứng dụng không kiểm tra Internet.',
  };
}
