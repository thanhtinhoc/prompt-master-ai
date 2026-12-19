import { slugify } from './text';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportTxt(text: string, title: string) {
  downloadBlob(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }), `${slugify(title)}.txt`);
}

export function toMarkdown(text: string, title: string): string {
  return `# ${title}\n\n${text}\n`;
}

export function exportMarkdown(text: string, title: string) {
  downloadBlob(new Blob([toMarkdown(text, title)], { type: 'text/markdown;charset=utf-8' }), `${slugify(title)}.md`);
}

export function exportJson(data: unknown, title: string) {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `${slugify(title)}.json`);
}

function isHeading(line: string): 1 | 2 | 0 {
  if (/^#\s/.test(line)) return 1;
  if (/^#{2,4}\s/.test(line)) return 2;
  const t = line.trim();
  if (t.length > 3 && t.length < 90 && t === t.toUpperCase() && /[A-ZÀ-Ỹ]/.test(t) && !/^[-=*]+$/.test(t)) return 2;
  return 0;
}

/** Xuất Word DOCX — dùng thư viện docx (nạp khi cần) */
export async function buildDocx(text: string, title: string): Promise<Blob> {
  const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import('docx');
  const children = [new Paragraph({ text: title, heading: HeadingLevel.TITLE })];
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\r/g, '');
    const h = isHeading(line);
    if (h) {
      children.push(new Paragraph({ text: line.replace(/^#+\s*/, ''), heading: h === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2, spacing: { before: 200 } }));
    } else if (/^\s*[-*•]\s+/.test(line)) {
      children.push(new Paragraph({ children: [new TextRun(line.replace(/^\s*[-*•]\s+/, ''))], bullet: { level: /^\s{2,}/.test(line) ? 1 : 0 } }));
    } else {
      children.push(new Paragraph({ children: [new TextRun(line)] }));
    }
  }
  const doc = new Document({
    creator: 'Prompt Master AI',
    title,
    styles: { default: { document: { run: { font: 'Times New Roman', size: 26 } } } },
    sections: [{ children }],
  });
  return Packer.toBlob(doc);
}

export async function exportDocx(text: string, title: string) {
  downloadBlob(await buildDocx(text, title), `${slugify(title)}.docx`);
}

let fontCache: { regular: string; bold: string } | null = null;

async function loadFontBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Không tải được phông chữ ${url}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Xuất PDF hỗ trợ tiếng Việt — nhúng phông Be Vietnam Pro (có sẵn offline) */
export async function buildPdf(text: string, title: string): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  if (!fontCache) {
    const base = new URL('./fonts/', document.baseURI).href;
    fontCache = { regular: await loadFontBase64(base + 'BeVietnamPro-Regular.ttf'), bold: await loadFontBase64(base + 'BeVietnamPro-Bold.ttf') };
  }
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.addFileToVFS('BVP-Regular.ttf', fontCache.regular);
  doc.addFont('BVP-Regular.ttf', 'BVP', 'normal');
  doc.addFileToVFS('BVP-Bold.ttf', fontCache.bold);
  doc.addFont('BVP-Bold.ttf', 'BVP', 'bold');
  const margin = 56;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const pageH = doc.internal.pageSize.getHeight();
  let y = margin;
  const write = (t: string, size: number, bold: boolean, gap = 4) => {
    doc.setFont('BVP', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(t || ' ', width) as string[];
    for (const l of lines) {
      if (y + size > pageH - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(l, margin, y + size);
      y += size * 1.45;
    }
    y += gap;
  };
  write(title, 18, true, 10);
  for (const raw of text.split('\n')) {
    const h = isHeading(raw);
    if (h) write(raw.replace(/^#+\s*/, ''), h === 1 ? 14 : 12, true, 2);
    else write(raw, 10.5, false, 0);
  }
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont('BVP', 'normal');
    doc.setFontSize(8);
    doc.text(`Prompt Master AI — Trang ${i}/${pages}`, margin, pageH - 24);
  }
  return doc.output('blob');
}

export async function exportPdf(text: string, title: string) {
  downloadBlob(await buildPdf(text, title), `${slugify(title)}.pdf`);
}

export type ExportFormat = 'txt' | 'md' | 'json' | 'docx' | 'pdf';

export async function exportText(format: ExportFormat, text: string, title: string, jsonData?: unknown) {
  switch (format) {
    case 'txt': return exportTxt(text, title);
    case 'md': return exportMarkdown(text, title);
    case 'json': return exportJson(jsonData ?? { title, content: text, exportedAt: new Date().toISOString() }, title);
    case 'docx': return exportDocx(text, title);
    case 'pdf': return exportPdf(text, title);
  }
}
