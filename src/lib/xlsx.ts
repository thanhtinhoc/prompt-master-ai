/** Xuất Excel cục bộ (write-excel-file), dòng đầu in đậm */
export interface XlsxSheet { name: string; rows: (string | number | null | undefined)[][] }

export async function buildXlsx(sheets: XlsxSheet[]): Promise<Blob> {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const used = new Set<string>();
  const data = sheets.map((s) => {
    let name = s.name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Sheet';
    while (used.has(name)) name = `${name.slice(0, 28)}_${used.size}`;
    used.add(name);
    return {
      sheet: name,
      data: s.rows.map((r, i) => r.map((v) => (v === null || v === undefined || v === '' ? null : { value: v as string | number, fontWeight: i === 0 ? ('bold' as const) : undefined, wrap: true }))),
      columns: (s.rows[0] ?? []).map((_, ci) => ({ width: Math.min(60, Math.max(10, ...s.rows.slice(0, 50).map((r) => String(r[ci] ?? '').length + 2))) })),
    };
  });
  return writeXlsxFile(data).toBlob();
}
