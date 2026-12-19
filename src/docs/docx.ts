import JSZip from 'jszip';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { normalize } from '../lib/text';

/** Đọc DOCX hoàn toàn cục bộ (JSZip + phân tích XML), giữ thông tin định dạng đoạn */

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

export interface DocPara {
  index: number; // vị trí trong body (đoạn hoặc bảng)
  text: string;
  style: string;
  outlineLevel?: number;
  bold: boolean;
  italic: boolean;
  numbered: boolean;
  inTable: boolean;
  tableIndex?: number;
}

export interface DocxContent {
  paragraphs: DocPara[];
  tables: string[][][];
  text: string;
  styles: Record<string, string>; // styleId -> tên
}

type El = Element;

function children(el: El, local: string): El[] {
  const out: El[] = [];
  for (let n = el.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1 && (n as El).localName === local) out.push(n as El);
  }
  return out;
}

function first(el: El | null | undefined, local: string): El | null {
  if (!el) return null;
  return children(el, local)[0] ?? null;
}

function paraText(p: El): string {
  let s = '';
  const walk = (n: Node) => {
    if (n.nodeType === 1) {
      const e = n as El;
      if (e.localName === 't') s += e.textContent ?? '';
      else if (e.localName === 'tab') s += '\t';
      else if (e.localName === 'br' || e.localName === 'cr') s += '\n';
      else if (e.localName === 'delText') return; // bỏ phần đã xóa (track changes)
      for (let c = e.firstChild; c; c = c.nextSibling) walk(c);
    }
  };
  walk(p);
  return s;
}

function attr(el: El | null, name: string): string {
  if (!el) return '';
  return el.getAttributeNS(W, name) || el.getAttribute(`w:${name}`) || '';
}

function isOn(el: El | null): boolean {
  if (!el) return false;
  const v = attr(el, 'val');
  return v === '' || v === 'true' || v === '1' || v === 'on';
}

function paraInfo(p: El, styles: Record<string, string>) {
  const pPr = first(p, 'pPr');
  const styleId = attr(first(pPr, 'pStyle'), 'val');
  const style = styles[styleId] || styleId;
  const ol = first(pPr, 'outlineLvl');
  const numbered = !!first(pPr, 'numPr');
  const runs = children(p, 'r');
  const textRuns = runs.filter((r) => (r.textContent ?? '').trim());
  const bold = textRuns.length > 0 && textRuns.every((r) => isOn(first(first(r, 'rPr'), 'b'))) || isOn(first(first(pPr, 'rPr'), 'b'));
  const italic = textRuns.length > 0 && textRuns.every((r) => isOn(first(first(r, 'rPr'), 'i')));
  return { style, outlineLevel: ol ? Number(attr(ol, 'val')) : undefined, numbered, bold, italic };
}

async function loadStyles(zip: JSZip): Promise<Record<string, string>> {
  const f = zip.file('word/styles.xml');
  if (!f) return {};
  const doc = new DOMParser().parseFromString(await f.async('string'), 'text/xml');
  const out: Record<string, string> = {};
  const list = doc.getElementsByTagNameNS(W, 'style');
  for (let i = 0; i < list.length; i++) {
    const s = list[i] as unknown as El;
    const id = attr(s, 'styleId');
    const name = attr(first(s, 'name'), 'val');
    if (id) out[id] = name || id;
  }
  return out;
}

export async function parseDocx(data: ArrayBuffer | Uint8Array): Promise<DocxContent> {
  const zip = await JSZip.loadAsync(data);
  const main = zip.file('word/document.xml');
  if (!main) throw new Error('Tệp DOCX không hợp lệ (thiếu word/document.xml).');
  const styles = await loadStyles(zip);
  const doc = new DOMParser().parseFromString(await main.async('string'), 'text/xml');
  const body = doc.getElementsByTagNameNS(W, 'body')[0] as unknown as El;
  const paragraphs: DocPara[] = [];
  const tables: string[][][] = [];
  let idx = 0;
  for (let n = body.firstChild; n; n = n.nextSibling) {
    if (n.nodeType !== 1) continue;
    const e = n as El;
    if (e.localName === 'p') {
      paragraphs.push({ index: idx, text: paraText(e), inTable: false, ...paraInfo(e, styles) });
    } else if (e.localName === 'tbl') {
      const t: string[][] = [];
      const ti = tables.length;
      for (const tr of children(e, 'tr')) {
        const row: string[] = [];
        for (const tc of children(tr, 'tc')) {
          const ps = children(tc, 'p');
          row.push(ps.map(paraText).join('\n'));
          for (const p of ps) paragraphs.push({ index: idx, text: paraText(p), inTable: true, tableIndex: ti, ...paraInfo(p, styles) });
        }
        t.push(row);
      }
      tables.push(t);
    }
    idx++;
  }
  const text = paragraphs.filter((p) => !p.inTable).map((p) => p.text).join('\n');
  return { paragraphs, tables, text: text + (tables.length ? '\n\n' + tables.map((t) => t.map((r) => r.join(' | ')).join('\n')).join('\n\n') : ''), styles };
}

export interface DocxInsert {
  anchor: string; // văn bản đoạn neo (đề mục) trong mẫu gốc
  text: string; // nội dung chèn sau đoạn neo
}

export interface InsertResult {
  data: Uint8Array;
  matched: string[];
  unmatched: string[];
}

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Chèn nội dung vào NGAY SAU các đề mục của mẫu Word gốc.
 * Không xóa, không sửa bất kỳ đoạn nào có sẵn → giữ nguyên khổ giấy, lề,
 * header/footer, bảng, khối chữ ký. Đoạn mới sao chép định dạng đoạn
 * (pPr) và định dạng chữ (rPr) của đoạn nội dung thường gần nhất,
 * bỏ in đậm/đánh số để không giống đề mục.
 */
export async function insertIntoDocx(data: ArrayBuffer | Uint8Array, inserts: DocxInsert[], opts: { color?: string } = {}): Promise<InsertResult> {
  const zip = await JSZip.loadAsync(data);
  const main = zip.file('word/document.xml');
  if (!main) throw new Error('Tệp DOCX không hợp lệ.');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc: any = new DOMParser().parseFromString(await main.async('string'), 'text/xml');
  const body = doc.getElementsByTagNameNS(W, 'body')[0] as El;
  const paras: El[] = [];
  for (let n = body.firstChild; n; n = n.nextSibling) if (n.nodeType === 1 && (n as El).localName === 'p') paras.push(n as El);
  const used = new Set<El>();
  const matched: string[] = [];
  const unmatched: string[] = [];

  // Đoạn "thường" làm mẫu định dạng
  const sample = paras.find((p) => {
    const info = paraInfo(p, {});
    return !info.bold && !info.numbered && paraText(p).trim().length > 30;
  });
  const samplePPr = sample ? first(sample, 'pPr') : null;
  const sampleRPr = sample ? first(children(sample, 'r').find((r) => (r.textContent ?? '').trim()) ?? null, 'rPr') : null;

  for (const ins of inserts) {
    const key = normalize(ins.anchor).replace(/[:.\s]+$/, '');
    const target = paras.find((p) => !used.has(p) && normalize(paraText(p)).replace(/[:.\s]+$/, '') === key)
      ?? paras.find((p) => !used.has(p) && key.length > 6 && normalize(paraText(p)).startsWith(key));
    if (!target) {
      unmatched.push(ins.anchor);
      continue;
    }
    used.add(target);
    matched.push(ins.anchor);
    let ref: El = target;
    for (const line of ins.text.replace(/\r/g, '').split('\n')) {
      const p = doc.createElementNS(W, 'w:p') as El;
      if (samplePPr) {
        const pPr = samplePPr.cloneNode(true) as El;
        for (const tag of ['numPr', 'outlineLvl', 'pStyle']) for (const x of children(pPr, tag)) pPr.removeChild(x);
        p.appendChild(pPr);
      }
      const r = doc.createElementNS(W, 'w:r');
      const rPr = sampleRPr ? (sampleRPr.cloneNode(true) as El) : (doc.createElementNS(W, 'w:rPr') as El);
      for (const tag of ['b', 'bCs', 'color']) for (const x of children(rPr, tag)) rPr.removeChild(x);
      if (opts.color) {
        const c = doc.createElementNS(W, 'w:color');
        c.setAttributeNS(W, 'w:val', opts.color.replace('#', ''));
        rPr.appendChild(c);
      }
      if (rPr.firstChild) r.appendChild(rPr);
      const t = doc.createElementNS(W, 'w:t');
      t.setAttribute('xml:space', 'preserve');
      t.appendChild(doc.createTextNode(line));
      r.appendChild(t);
      p.appendChild(r);
      body.insertBefore(p, ref.nextSibling);
      ref = p;
    }
  }
  const xml = new XMLSerializer().serializeToString(doc);
  zip.file('word/document.xml', escapeCheck(xml));
  const out = await zip.generateAsync({ type: 'uint8array' });
  return { data: out, matched, unmatched };
}

function escapeCheck(xml: string) {
  // xmldom đã escape nội dung text; hàm giữ để rõ ràng và an toàn với ký tự điều khiển
  // eslint-disable-next-line no-control-regex
  return xml.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
}

/** Phân tích kết quả AI dạng "### VỊ TRÍ: <đề mục>" thành danh sách chèn */
export function parseInsertBlocks(text: string): DocxInsert[] {
  const out: DocxInsert[] = [];
  let cur: DocxInsert | null = null;
  for (const line of text.replace(/\r/g, '').split('\n')) {
    const m = line.match(/^\s*#{1,4}\s*(?:VỊ TRÍ|VI TRI|MỤC|MUC)\s*:\s*(.+?)\s*$/i);
    if (m) {
      if (cur) out.push(cur);
      cur = { anchor: m[1].replace(/^["“]|["”]$/g, ''), text: '' };
    } else if (cur) cur.text += (cur.text ? '\n' : '') + line;
  }
  if (cur) out.push(cur);
  return out.map((x) => ({ ...x, text: x.text.trim() })).filter((x) => x.text);
}

export { escapeXml };
