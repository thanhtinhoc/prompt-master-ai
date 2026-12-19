import { parseDocx, type DocPara } from './docx';

/**
 * Trích xuất nội dung tệp HOÀN TOÀN CỤC BỘ trên trình duyệt.
 * Không gửi tệp đi bất kỳ đâu.
 */

export type FileKind = 'docx' | 'pdf' | 'xlsx' | 'txt' | 'image' | 'doc' | 'other';

export interface Extracted {
  kind: FileKind;
  text: string;
  pages?: string[]; // PDF: văn bản theo trang
  paragraphs?: DocPara[]; // DOCX
  tables?: string[][][];
  sheets?: { name: string; rows: (string | number | null)[][] }[];
  warnings: string[];
}

export function detectKind(name: string, type = ''): FileKind {
  const ext = name.toLowerCase().split('.').pop() ?? '';
  if (ext === 'docx') return 'docx';
  if (ext === 'doc') return 'doc';
  if (ext === 'pdf' || type === 'application/pdf') return 'pdf';
  if (['xlsx', 'xlsm'].includes(ext)) return 'xlsx';
  if (['txt', 'md', 'csv', 'json'].includes(ext) || type.startsWith('text/')) return 'txt';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) || type.startsWith('image/')) return 'image';
  return 'other';
}

export const ACCEPT_DOCS = '.docx,.doc,.pdf,.xlsx,.txt,.md,.csv,.png,.jpg,.jpeg,.webp';

export async function sha256(data: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Ghép các mục văn bản PDF thành dòng theo tọa độ y */
export async function extractPdf(data: ArrayBuffer): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist');
  if (typeof window !== 'undefined') {
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(data) });
  const doc = await task.promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines: { y: number; parts: { x: number; s: string }[] }[] = [];
    for (const it of content.items as { str: string; transform: number[]; hasEOL?: boolean }[]) {
      if (!('str' in it)) continue;
      const x = it.transform[4];
      const y = Math.round(it.transform[5]);
      let line = lines.find((l) => Math.abs(l.y - y) <= 2);
      if (!line) {
        line = { y, parts: [] };
        lines.push(line);
      }
      line.parts.push({ x, s: it.str });
    }
    lines.sort((a, b) => b.y - a.y);
    pages.push(lines.map((l) => l.parts.sort((a, b) => a.x - b.x).map((p) => p.s).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'));
    page.cleanup();
  }
  await task.destroy();
  return pages;
}

export async function extractXlsx(data: ArrayBuffer): Promise<{ name: string; rows: (string | number | null)[][] }[]> {
  const mod = await import('read-excel-file/browser');
  const sheets = await mod.default(new Blob([data]));
  return sheets.map((s) => ({
    name: s.sheet,
    rows: s.data.map((r) => r.map((c) => (c === null || c === undefined ? null : c instanceof Date ? c.toLocaleDateString('vi-VN') : typeof c === 'number' ? c : String(c)))),
  }));
}

export async function extractFile(file: Blob, name: string): Promise<Extracted> {
  const kind = detectKind(name, file.type);
  const warnings: string[] = [];
  const buf = await file.arrayBuffer();
  try {
    switch (kind) {
      case 'docx': {
        const d = await parseDocx(buf);
        return { kind, text: d.text, paragraphs: d.paragraphs, tables: d.tables, warnings };
      }
      case 'pdf': {
        const pages = await extractPdf(buf);
        const text = pages.map((p, i) => `[Trang ${i + 1}]\n${p}`).join('\n\n');
        if (!pages.some((p) => p.trim())) warnings.push('PDF không có lớp văn bản (có thể là bản scan). Ứng dụng chưa hỗ trợ nhận dạng chữ (OCR) cục bộ — hãy dùng bản PDF có văn bản hoặc nhập tay.');
        return { kind, text, pages, warnings };
      }
      case 'xlsx': {
        const sheets = await extractXlsx(buf);
        const text = sheets.map((s) => `[Sheet ${s.name}]\n${s.rows.map((r) => r.map((c) => c ?? '').join('\t')).join('\n')}`).join('\n\n');
        return { kind, text, sheets, warnings };
      }
      case 'txt':
        return { kind, text: new TextDecoder('utf-8').decode(buf), warnings };
      case 'image':
        warnings.push('Ảnh được lưu và xem trước; ứng dụng không đọc chữ trong ảnh. Khi cần phân tích, hãy đính kèm ảnh trên nền tảng AI.');
        return { kind, text: '', warnings };
      case 'doc':
        warnings.push('Định dạng .doc (Word 97–2003) chưa được hỗ trợ đọc cục bộ. Hãy mở bằng Word và "Lưu thành" .docx rồi tải lại. Tệp gốc vẫn được lưu.');
        return { kind, text: '', warnings };
      default:
        warnings.push('Định dạng chưa được hỗ trợ trích xuất; tệp gốc vẫn được lưu.');
        return { kind, text: '', warnings };
    }
  } catch (e) {
    warnings.push(`Không đọc được nội dung: ${(e as Error).message}. Tệp gốc vẫn được lưu nguyên vẹn.`);
    return { kind, text: '', warnings };
  }
}
