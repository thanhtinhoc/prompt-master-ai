/**
 * Tính toán & kiểm tra số liệu hiệu quả sáng kiến — hoàn toàn cục bộ.
 * Không chia cho 0, không mặc định hai nhóm cùng số lượng, không tự thêm số liệu.
 */

export interface DataRow {
  id: string;
  label: string;
  before: number | null;
  after: number | null;
}

export type TableKind = 'beforeAfter' | 'compare' | 'category' | 'byClass' | 'byTime' | 'cost' | 'time';

export interface DataTable {
  id: string;
  name: string;
  kind: TableKind;
  unit: string; // "học sinh", "%", "giờ", "đồng"
  beforeLabel: string;
  afterLabel: string;
  totalBefore: number | null; // tổng số đối tượng nhóm trước (mẫu số)
  totalAfter: number | null;
  valuesArePercent: boolean;
  rows: DataRow[];
  source: string; // nguồn số liệu
  note: string; // nhận xét do tác giả viết (đối chiếu mâu thuẫn)
}

export const TABLE_KIND_LABEL: Record<TableKind, string> = {
  beforeAfter: 'Khảo sát trước – sau',
  compare: 'So sánh kết quả hai nhóm',
  category: 'Phân loại đối tượng',
  byClass: 'Thống kê theo lớp',
  byTime: 'Thống kê theo thời gian',
  cost: 'Tính chi phí',
  time: 'Tính thời gian tiết kiệm',
};

export function pct(part: number | null, total: number | null): number | null {
  if (part === null || total === null || !Number.isFinite(part) || !Number.isFinite(total) || total === 0) return null;
  return Math.round((part / total) * 10000) / 100;
}

export function round2(x: number) {
  return Math.round(x * 100) / 100;
}

export interface RowCalc {
  row: DataRow;
  pBefore: number | null; // %
  pAfter: number | null;
  absDiff: number | null; // chênh lệch tuyệt đối (đơn vị gốc)
  ppDiff: number | null; // chênh lệch điểm phần trăm
  relChange: number | null; // mức tăng/giảm tương đối (%)
}

export interface TableCalc {
  rows: RowCalc[];
  sumBefore: number | null;
  sumAfter: number | null;
  meanBefore: number | null;
  meanAfter: number | null;
  issues: { level: 'error' | 'warning' | 'info'; message: string }[];
}

const num = (x: number | null | undefined): x is number => typeof x === 'number' && Number.isFinite(x);

export function calcTable(t: DataTable): TableCalc {
  const issues: TableCalc['issues'] = [];
  const rows: RowCalc[] = t.rows.map((row) => {
    const pBefore = t.valuesArePercent ? (num(row.before) ? row.before : null) : pct(row.before, t.totalBefore);
    const pAfter = t.valuesArePercent ? (num(row.after) ? row.after : null) : pct(row.after, t.totalAfter);
    const absDiff = num(row.before) && num(row.after) ? round2(row.after - row.before) : null;
    const ppDiff = pBefore !== null && pAfter !== null ? round2(pAfter - pBefore) : null;
    const relChange = num(row.before) && num(row.after) && row.before !== 0 ? round2(((row.after - row.before) / Math.abs(row.before)) * 100) : null;
    return { row, pBefore, pAfter, absDiff, ppDiff, relChange };
  });
  const bs = t.rows.map((r) => r.before).filter(num);
  const as = t.rows.map((r) => r.after).filter(num);
  const sumBefore = bs.length ? round2(bs.reduce((a, b) => a + b, 0)) : null;
  const sumAfter = as.length ? round2(as.reduce((a, b) => a + b, 0)) : null;

  // ===== Kiểm tra =====
  if (!t.rows.length) issues.push({ level: 'info', message: 'Bảng chưa có dòng dữ liệu. Có thể dùng bảng trống làm phiếu thu thập số liệu.' });
  t.rows.forEach((r, i) => {
    const name = r.label || `Dòng ${i + 1}`;
    if (!r.label.trim()) issues.push({ level: 'warning', message: `Dòng ${i + 1} chưa có tên tiêu chí.` });
    if (r.before === null) issues.push({ level: 'warning', message: `"${name}": thiếu số liệu ${t.beforeLabel.toLowerCase()}.` });
    if (r.after === null) issues.push({ level: 'warning', message: `"${name}": thiếu số liệu ${t.afterLabel.toLowerCase()}.` });
    for (const [v, lbl] of [[r.before, t.beforeLabel], [r.after, t.afterLabel]] as const) {
      if (num(v) && v < 0 && t.kind !== 'byTime') issues.push({ level: 'error', message: `"${name}": giá trị âm (${v}) ở cột ${lbl} — không hợp lý với số lượng/tỷ lệ.` });
      if (num(v) && t.valuesArePercent && v > 100) issues.push({ level: 'error', message: `"${name}": tỷ lệ ${v}% vượt 100% ở cột ${lbl}.` });
    }
    if (!t.valuesArePercent) {
      if (num(r.before) && num(t.totalBefore) && r.before > t.totalBefore) issues.push({ level: 'error', message: `"${name}": ${r.before} vượt tổng số đối tượng (${t.totalBefore}) ở cột ${t.beforeLabel}.` });
      if (num(r.after) && num(t.totalAfter) && r.after > t.totalAfter) issues.push({ level: 'error', message: `"${name}": ${r.after} vượt tổng số đối tượng (${t.totalAfter}) ở cột ${t.afterLabel}.` });
    }
  });
  const labels = t.rows.map((r) => r.label.trim().toLowerCase()).filter(Boolean);
  const dups = labels.filter((l, i) => labels.indexOf(l) !== i);
  if (dups.length) issues.push({ level: 'warning', message: `Dữ liệu trùng lặp tiêu chí: ${[...new Set(dups)].join(', ')}.` });
  if (!t.valuesArePercent && ['beforeAfter', 'compare', 'category', 'byClass'].includes(t.kind)) {
    if (!num(t.totalBefore) || !num(t.totalAfter)) issues.push({ level: 'warning', message: 'Chưa nhập tổng số đối tượng (mẫu số) của từng nhóm — không thể tính tỷ lệ.' });
    else if (t.totalBefore === 0 || t.totalAfter === 0) issues.push({ level: 'error', message: 'Tổng số đối tượng bằng 0 — không thể tính tỷ lệ (không chia cho 0).' });
    if (num(t.totalBefore) && num(t.totalAfter) && t.totalBefore !== t.totalAfter) issues.push({ level: 'info', message: `Hai nhóm có số lượng khác nhau (${t.totalBefore} và ${t.totalAfter}): so sánh bằng tỷ lệ %, không so sánh số tuyệt đối.` });
    if (t.kind === 'category') {
      if (num(sumBefore) && num(t.totalBefore) && sumBefore !== t.totalBefore) issues.push({ level: 'error', message: `Tổng các mức (${sumBefore}) khác tổng số đối tượng (${t.totalBefore}) ở cột ${t.beforeLabel}.` });
      if (num(sumAfter) && num(t.totalAfter) && sumAfter !== t.totalAfter) issues.push({ level: 'error', message: `Tổng các mức (${sumAfter}) khác tổng số đối tượng (${t.totalAfter}) ở cột ${t.afterLabel}.` });
    }
  }
  if (t.valuesArePercent && t.kind === 'category') {
    for (const [s, lbl] of [[sumBefore, t.beforeLabel], [sumAfter, t.afterLabel]] as const) if (num(s) && Math.abs(s - 100) > 0.5) issues.push({ level: 'error', message: `Tổng tỷ lệ cột ${lbl} là ${s}% (khác 100%).` });
  }
  if (!t.source.trim()) issues.push({ level: 'warning', message: 'Chưa ghi nguồn số liệu (phiếu khảo sát, sổ điểm, biên bản…).' });

  // Đối chiếu nhận xét với bảng
  for (const c of checkNarrative(t.note, t, rows)) issues.push({ level: 'error', message: c });

  return {
    rows,
    sumBefore,
    sumAfter,
    meanBefore: bs.length ? round2(bs.reduce((a, b) => a + b, 0) / bs.length) : null,
    meanAfter: as.length ? round2(as.reduce((a, b) => a + b, 0) / as.length) : null,
    issues,
  };
}

/** Tìm số liệu % trong nhận xét không khớp với bất kỳ giá trị nào tính được từ bảng */
export function checkNarrative(note: string, t: DataTable, rows: RowCalc[]): string[] {
  if (!note.trim()) return [];
  const known = new Set<number>();
  const add = (x: number | null) => { if (x !== null) known.add(round2(x)); };
  for (const r of rows) [r.pBefore, r.pAfter, r.ppDiff, r.relChange, r.absDiff, r.row.before, r.row.after, r.ppDiff !== null ? Math.abs(r.ppDiff) : null, r.relChange !== null ? Math.abs(r.relChange) : null].forEach(add);
  add(t.totalBefore);
  add(t.totalAfter);
  const out: string[] = [];
  for (const m of note.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)) {
    const v = Number(m[1].replace(',', '.'));
    if (![...known].some((k) => Math.abs(k - v) <= 0.15)) out.push(`Nhận xét nêu "${m[0]}" nhưng không khớp số liệu nào tính được từ bảng "${t.name}".`);
  }
  return out;
}

export function fmt(x: number | null, suffix = ''): string {
  if (x === null) return '—';
  return `${x.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}${suffix}`;
}

/** Biểu đồ cột SVG (có nhãn số liệu, đơn vị, chú thích, nguồn) — không phụ thuộc thư viện */
export function barChartSvg(t: DataTable, calc: TableCalc, opts: { usePercent?: boolean; dark?: boolean } = {}): string {
  const usePct = opts.usePercent ?? !t.valuesArePercent;
  const vals = calc.rows.map((r) => (usePct ? [r.pBefore, r.pAfter] : [r.row.before, r.row.after]));
  const max = Math.max(1, ...vals.flat().filter(num));
  const W = 720;
  const H = 360;
  const pad = { l: 56, r: 16, t: 48, b: 92 };
  const cw = (W - pad.l - pad.r) / Math.max(1, calc.rows.length);
  const bw = Math.min(42, cw / 3);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const fg = opts.dark ? '#e5e9f6' : '#131a2e';
  const muted = opts.dark ? '#929cbd' : '#5a6482';
  const c1 = '#8aa3d8';
  const c2 = '#2f62e8';
  const unit = usePct ? '%' : t.unit;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let bars = '';
  calc.rows.forEach((r, i) => {
    const x0 = pad.l + i * cw + cw / 2 - bw - 2;
    vals[i].forEach((v, k) => {
      if (!num(v)) return;
      const x = x0 + k * (bw + 4);
      bars += `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="3" fill="${k ? c2 : c1}"/><text x="${x + bw / 2}" y="${y(v) - 5}" font-size="11" text-anchor="middle" fill="${fg}">${fmt(v)}</text>`;
    });
    bars += `<text x="${pad.l + i * cw + cw / 2}" y="${H - pad.b + 16}" font-size="11" text-anchor="middle" fill="${fg}">${esc(r.row.label.slice(0, 22))}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Be Vietnam Pro, sans-serif">
<text x="${pad.l}" y="22" font-size="15" font-weight="600" fill="${fg}">${esc(t.name)}</text>
<text x="${pad.l}" y="40" font-size="11" fill="${muted}">Đơn vị: ${esc(unit)}</text>
<line x1="${pad.l}" y1="${y(0)}" x2="${W - pad.r}" y2="${y(0)}" stroke="${muted}"/>
${bars}
<rect x="${pad.l}" y="${H - 52}" width="12" height="12" fill="${c1}"/><text x="${pad.l + 18}" y="${H - 42}" font-size="11" fill="${fg}">${esc(t.beforeLabel)}</text>
<rect x="${pad.l + 160}" y="${H - 52}" width="12" height="12" fill="${c2}"/><text x="${pad.l + 178}" y="${H - 42}" font-size="11" fill="${fg}">${esc(t.afterLabel)}</text>
<text x="${pad.l}" y="${H - 16}" font-size="10" fill="${muted}">Nguồn: ${esc(t.source || '[CẦN BỔ SUNG NGUỒN]')}</text>
</svg>`;
}

export function tableToText(t: DataTable, c: TableCalc): string {
  const head = `Bảng: ${t.name} (đơn vị: ${t.unit})${t.valuesArePercent ? '' : ` — Tổng số: ${t.beforeLabel} ${fmt(t.totalBefore)}; ${t.afterLabel} ${fmt(t.totalAfter)}`}`;
  const cols = `Tiêu chí | ${t.beforeLabel} | ${t.afterLabel} | Tỷ lệ trước | Tỷ lệ sau | Chênh lệch | Chênh lệch điểm % | Thay đổi tương đối`;
  const lines = c.rows.map((r) => `${r.row.label} | ${fmt(r.row.before)} | ${fmt(r.row.after)} | ${fmt(r.pBefore, '%')} | ${fmt(r.pAfter, '%')} | ${fmt(r.absDiff)} | ${fmt(r.ppDiff, ' điểm %')} | ${fmt(r.relChange, '%')}`);
  return [head, cols, ...lines, `Nguồn: ${t.source || '[CẦN BỔ SUNG NGUỒN]'}`].join('\n');
}
