// Tạo build/icon.ico (PNG nhúng: 16–256 px) từ public/icon.svg bằng Chromium.
const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
  const svg = fs.readFileSync('public/icon.svg', 'utf8');
  const b = await chromium.launch();
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const pngs = [];
  for (const s of sizes) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0">${svg.replace('<svg', `<svg width="${s}" height="${s}"`)}</body>`);
    pngs.push(await p.screenshot({ omitBackground: true }));
    if (s === 256) fs.writeFileSync('build/icon.png', pngs.at(-1));
  }
  await b.close();
  const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let off = 6 + 16 * sizes.length;
  const dir = sizes.map((s, i) => { const e = Buffer.alloc(16); e[0] = s === 256 ? 0 : s; e[1] = s === 256 ? 0 : s; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(pngs[i].length, 8); e.writeUInt32LE(off, 12); off += pngs[i].length; return e; });
  fs.writeFileSync('build/icon.ico', Buffer.concat([head, ...dir, ...pngs]));
  console.log('build/icon.ico');
})();
