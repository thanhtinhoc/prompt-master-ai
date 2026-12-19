/**
 * Kiểm thử đầu-cuối (E2E) trên bản build production.
 * Chạy: npm run build && npm run e2e
 * Dùng Playwright + Chromium; khởi động `vite preview` cục bộ.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { writeFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import JSZip from 'jszip';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const PORT = 4179;
const BASE = `http://localhost:${PORT}/`;
const results = [];
let failures = 0;
async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log(`  ✓ ${name} (${Date.now() - t0} ms)`);
  } catch (e) {
    failures++;
    results.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).split('\n')[0] });
    console.log(`  ✗ ${name}\n      ${String(e?.message ?? e).split('\n').slice(0, 4).join('\n      ')}`);
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
server.stderr.on('data', (d) => process.stderr.write(d));
await new Promise((res, rej) => {
  const to = setTimeout(() => rej(new Error('preview không khởi động')), 20000);
  server.stdout.on('data', (d) => { if (String(d).includes(String(PORT))) { clearTimeout(to); res(); } });
});

const tmp = mkdtempSync(join(tmpdir(), 'pm-e2e-'));
const browser = await chromium.launch();
const ROUTES = ['home', 'smart', 'skkn', 'nls', 'text', 'image', 'image-edit', 'video', 'image-video', 'characters', 'storyboard', 'audio', 'code', 'education', 'admin', 'research', 'office', 'poster', 'upgrade', 'analyze', 'library', 'projects', 'history', 'favorites', 'settings', 'guide'];

function watch(page, ctxName) {
  const errors = [];
  const external = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${ctxName}] console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${ctxName}] pageerror: ${e.message}`));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u); });
  return { errors, external };
}

async function newCtx(opts = {}) {
  const ctx = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...opts });
  // Chặn mở tab thật — ghi nhận URL được mở
  await ctx.addInitScript(() => { window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return {}; }; });
  return ctx;
}

console.log('\nPROMPT MASTER AI — E2E\n');
const ctx = await newCtx({ viewport: { width: 1920, height: 1080 } });
const page = await ctx.newPage();
const w = watch(page, 'desktop');

await test('Tất cả 26 trang tải được, không lỗi console/JS (1920×1080)', async () => {
  for (const r of ROUTES) {
    await page.goto(`${BASE}#/${r}`);
    await page.waitForSelector('main h1', { timeout: 15000 });
    await page.waitForTimeout(150);
  }
  assert(!w.errors.length, w.errors.join('\n'));
});

await test('Không gửi bất kỳ yêu cầu mạng nào ra ngoài (không API, không CDN)', async () => {
  assert(!w.external.length, `Có yêu cầu ra ngoài: ${w.external.slice(0, 5).join(', ')}`);
});

await test('Tạo Prompt thông minh: nhập ý tưởng → có câu lệnh A và meta-prompt B', async () => {
  await page.goto(`${BASE}#/smart`);
  await page.getByLabel('Ý tưởng').fill('Viết email mời phụ huynh lớp 5A họp cuối học kỳ I vào sáng thứ Bảy, giọng lịch sự, ngắn gọn');
  await page.waitForTimeout(400);
  const a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(a.length > 200 && /phụ huynh/i.test(a), 'Prompt dùng ngay chưa được tạo');
  await page.getByRole('tab', { name: /Prompt nhờ AI tối ưu/ }).click();
  const b = await page.getByLabel('Prompt nhờ AI tối ưu').inputValue();
  assert(b.length > 200, 'Meta-prompt chưa được tạo');
  await page.getByRole('tab', { name: /Prompt dùng ngay/ }).click();
});

await test('Sao chép & mở nền tảng: đúng thông báo, nội dung nằm trong bộ nhớ tạm, URL không chứa nội dung', async () => {
  await page.getByRole('button', { name: 'ChatGPT', exact: true }).first().click();
  await page.getByText('Đã sao chép câu lệnh. Nhấn Ctrl + V để dán vào nền tảng AI vừa mở.').waitFor({ timeout: 5000 });
  const opened = await page.evaluate(() => window.__opened);
  assert(opened.length === 1 && opened[0] === 'https://chatgpt.com/', `URL mở: ${opened}`);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  assert(/phụ huynh/i.test(clip), 'Bộ nhớ tạm không chứa câu lệnh');
});

await test('Bản nháp tự lưu và còn sau khi tải lại trang', async () => {
  await page.waitForTimeout(800);
  await page.reload();
  await page.waitForSelector('main h1');
  await page.waitForTimeout(500);
  const v = await page.getByLabel('Ý tưởng').inputValue();
  assert(/phụ huynh lớp 5A/.test(v), 'Bản nháp bị mất sau khi tải lại');
});

await test('Gợi ý tốt nhất: chỉ nhập chủ đề, các mục còn lại tự chọn và đi vào câu lệnh; tắt được', async () => {
  await page.goto(`${BASE}#/education`);
  await page.getByPlaceholder('Ví dụ: Bài "Phân số thập phân" – Toán lớp 5').fill('Bài "Phân số thập phân" – Toán lớp 5');
  await page.getByText('Đã tự chọn 6 mục tốt nhất cho bạn').waitFor({ timeout: 5000 });
  let a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(/Cấp học: Tiểu học/.test(a) && /Môn học: Toán/.test(a) && /35 phút/.test(a) && /Công văn 2345/.test(a), 'Gợi ý chưa đi vào câu lệnh');
  await page.getByText('Tự dùng gợi ý cho mục để trống').click();
  await page.waitForTimeout(300);
  a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(!/Công văn 2345/.test(a), 'Tắt gợi ý nhưng câu lệnh vẫn dùng gợi ý');
  await page.getByText('Tự dùng gợi ý cho mục để trống').click();
  await page.goto(`${BASE}#/image`);
  await page.getByPlaceholder('Một cô giáo trẻ đang giảng bài bên bảng đen').fill('Phong cảnh ruộng bậc thang Mù Cang Chải mùa lúa chín');
  await page.waitForTimeout(400);
  a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(/24mm/.test(a) && /16:9/.test(a) && !/sản phẩm/.test(a), 'Gợi ý ảnh phong cảnh chưa đúng');
});

await test('Dự án mẫu nhiều cảnh: tạo, mở phân cảnh, mỗi cảnh chứa mô tả nhân vật đầy đủ', async () => {
  await page.goto(`${BASE}#/projects`);
  await page.getByRole('button', { name: 'Tạo dự án mẫu' }).click();
  await page.getByText(/Đã tạo dự án mẫu/).waitFor();
  await page.goto(`${BASE}#/storyboard`);
  await page.waitForSelector('main h1');
  const body = (await page.locator('main').innerText()).replace(/không dùng cách viết “giống cảnh trước”/g, '');
  assert((body.match(/NV01/g) ?? []).length >= 2, 'Không thấy mã nhân vật NV01 lặp lại ở các cảnh');
  assert(!/giống cảnh trước|same as previous/i.test(body), 'Có cụm "giống cảnh trước" trong câu lệnh cảnh');
});

await test('Sao lưu toàn bộ (JSON) tải xuống được và có dữ liệu', async () => {
  await page.goto(`${BASE}#/settings`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Xuất sao lưu toàn bộ/ }).click()]);
  const p = join(tmp, 'backup.json');
  await dl.saveAs(p);
  const data = JSON.parse(readFileSync(p, 'utf8'));
  assert(JSON.stringify(data).includes('sample_project_stem') || JSON.stringify(data).includes('Ngày hội STEM'), 'Sao lưu không chứa dự án');
});

// ===== SKKN PRO =====
const formDocx = await Packer.toBuffer(new Document({ sections: [{ children: [
  new Paragraph({ children: [new TextRun({ text: 'MẪU BÁO CÁO SÁNG KIẾN (TÀI LIỆU KIỂM THỬ)', bold: true })] }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: 'I. ĐẶT VẤN ĐỀ', bold: true })] }),
  new Paragraph({ children: [new TextRun({ text: '(Hướng dẫn: nêu lý do chọn sáng kiến, không quá 1 trang)', italics: true })] }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: 'II. NỘI DUNG SÁNG KIẾN', bold: true })] }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: 'III. HIỆU QUẢ', bold: true })] }),
  new Paragraph({ children: [new TextRun('Người viết sáng kiến (ký, ghi rõ họ tên)')] }),
] }] }));
const formPath = join(tmp, 'mau-bao-cao-kiem-thu.docx');
writeFileSync(formPath, formDocx);
const TITLE = 'Một số biện pháp rèn kỹ năng đọc hiểu cho học sinh lớp 3A';

await test('SKKN đơn giản: 3 bước, chỉ nhập tên + giải pháp là có câu lệnh; không biến "dự kiến" thành "đã làm"', async () => {
  await page.goto(`${BASE}#/skkn`);
  await page.getByText('Bạn cần làm gì?').waitFor({ timeout: 10000 });
  assert(!(await page.getByRole('navigation', { name: 'Tiến trình SKKN' }).count()), 'Chế độ đơn giản không được hiện 9 bước');
  await page.getByRole('button', { name: /Viết SKKN từ tên đã có/ }).click();
  const name = 'Một số biện pháp giúp học sinh lớp 4 học tốt phân số';
  await page.getByRole('textbox', { name: 'Tên sáng kiến' }).fill(name);
  await page.waitForTimeout(300);
  let a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(a.includes(name) && /Tiểu học/.test(a) && /Toán/.test(a), 'Câu lệnh chưa có tên / cấp học / môn tự nhận');
  assert(/CHƯA viết như thể|KHÔNG viết như thể/i.test(a), 'Chưa có giải pháp mà không ở dạng lập đề cương');
  await page.getByRole('textbox', { name: /Các giải pháp bạn đã làm/ }).fill('Dùng trò chơi khi khởi động\nPhiếu bài tập phân hóa 3 mức');
  await page.waitForTimeout(300);
  a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(/Giải pháp 2: Phiếu bài tập phân hóa 3 mức — TRẠNG THÁI: ĐÃ THỰC HIỆN/.test(a), 'Giải pháp chưa vào câu lệnh');
  await page.getByRole('combobox', { name: 'Các giải pháp này' }).selectOption('planned');
  await page.waitForTimeout(300);
  a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(/TRẠNG THÁI: DỰ KIẾN/.test(a) && !/TRẠNG THÁI: ĐÃ THỰC HIỆN/.test(a), 'Trạng thái dự kiến chưa đúng');
  assert(!(await page.getByRole('textbox', { name: /Kết quả đạt được/ }).count()), 'Giải pháp dự kiến không được có ô kết quả');
  await page.getByRole('button', { name: 'Đầy đủ', exact: true }).click();
  await page.getByRole('navigation', { name: 'Tiến trình SKKN' }).waitFor();
});

await test('SKKN đơn giản: tải tệp Word / PDF bài cần sửa → đọc chữ ngay trên máy, đưa vào câu lệnh', async () => {
  await page.getByRole('button', { name: 'Đơn giản', exact: true }).click();
  await page.getByRole('button', { name: /Sửa, nâng cấp bài đã viết/ }).click();
  const box = page.getByRole('textbox', { name: /Hoặc dán nội dung|Nội dung đã đọc/ });
  if ((await box.inputValue()).trim()) { await box.fill(''); }
  // Word
  await page.locator('input[type=file][accept=".docx,.pdf,.doc,.txt"]').setInputFiles(formPath);
  await page.getByText(/Đã đọc: mau-bao-cao-kiem-thu\.docx/).waitFor({ timeout: 15000 });
  let a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(a.includes('I. ĐẶT VẤN ĐỀ') && a.includes('III. HIỆU QUẢ') && /BẢN HIỆN TẠI/.test(a), 'Nội dung tệp Word chưa vào câu lệnh');
  // PDF có lớp chữ tiếng Việt (tạo bằng Chromium)
  const pp = await browser.newPage();
  await pp.setContent('<html><body style="font-family:sans-serif"><h1>ĐƠN YÊU CẦU CÔNG NHẬN SÁNG KIẾN</h1><p>Kính gửi: Hội đồng xét và công nhận sáng kiến (tài liệu kiểm thử).</p></body></html>');
  const pdfPath = join(tmp, 'don-yeu-cau-kiem-thu.pdf');
  writeFileSync(pdfPath, await pp.pdf());
  await pp.close();
  await page.locator('input[type=file][accept=".docx,.pdf,.doc,.txt"]').setInputFiles(pdfPath);
  const ok = page.getByRole('button', { name: 'Thay bằng tệp mới' });
  await ok.waitFor({ timeout: 5000 });
  await ok.click();
  await page.getByText(/Đã đọc: don-yeu-cau-kiem-thu\.pdf/).waitFor({ timeout: 15000 });
  a = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(/ĐƠN YÊU CẦU CÔNG NHẬN SÁNG KIẾN/.test(a) && /Hội đồng xét và công nhận/.test(a) && !a.includes('III. HIỆU QUẢ'), 'Nội dung PDF chưa thay vào câu lệnh');
});

await test('SKKN PRO: chọn nhu cầu, nhập tên, tải biểu mẫu, nhận diện và KHÓA cấu trúc', async () => {
  await page.goto(`${BASE}#/skkn`);
  await page.waitForSelector('main h1');
  await page.getByRole('button', { name: 'Đầy đủ', exact: true }).click();
  await page.getByRole('button', { name: /Viết theo biểu mẫu tải lên/ }).click();
  await page.getByRole('button', { name: /Tên sáng kiến/ }).first().click();
  await page.getByRole('textbox', { name: 'Tên sáng kiến', exact: true }).fill(TITLE);
  await page.getByRole('button', { name: /Tài liệu/ }).first().click();
  await page.locator('input[type=file][multiple]').first().setInputFiles(formPath);
  await page.getByText(/Đã lưu tài liệu trên thiết bị/).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: /Cấu trúc biểu mẫu/ }).first().click();
  await page.getByRole('button', { name: 'Nhận diện cấu trúc' }).click();
  await page.getByText(/Nhận diện \d+ mục/).waitFor();
  await page.getByRole('button', { name: 'Xác nhận & khóa' }).click();
  await page.getByText('Đã xác nhận & khóa').waitFor();
  const prompt = await page.getByLabel('Prompt dùng ngay').inputValue();
  assert(prompt.includes(TITLE), 'Câu lệnh không chứa nguyên văn tên sáng kiến');
  assert(prompt.includes('I. ĐẶT VẤN ĐỀ') && /KHÓA/.test(prompt), 'Câu lệnh không chứa cấu trúc biểu mẫu đã khóa');
});

await test('SKKN PRO: kết quả AI đổi tên / bịa minh chứng / tự nhận Turnitin bị phát hiện', async () => {
  await page.getByRole('button', { name: /Tạo câu lệnh/ }).first().click();
  const fake = 'Tên sáng kiến: Biện pháp nâng cao đọc hiểu cho học sinh tiểu học\nI. ĐẶT VẤN ĐỀ\nSau áp dụng 95% học sinh tiến bộ (MC07). Kết quả Turnitin cho thấy 100% nguyên bản.';
  await page.getByLabel('Bản thảo SKKN').fill(fake);
  const t = await page.locator('main').innerText();
  assert(/Không tìm thấy nguyên văn tên sáng kiến/.test(t), 'Không phát hiện đổi tên');
  assert(/MC07/.test(t) && /không có trong danh mục/.test(t), 'Không phát hiện minh chứng không có');
  assert(/Turnitin|nguyên bản/i.test(t) && /không thể xác minh/.test(t), 'Không phát hiện tuyên bố kiểm tra đạo văn giả');
  // Tên sáng kiến vẫn giữ nguyên
  await page.getByRole('button', { name: /Tên sáng kiến/ }).first().click();
  assert((await page.getByRole('textbox', { name: 'Tên sáng kiến', exact: true }).inputValue()) === TITLE, 'Tên sáng kiến bị thay đổi');
});

await test('SKKN PRO: điền vào mẫu Word gốc — giữ đoạn gốc, thêm nội dung sau đề mục', async () => {
  await page.getByRole('button', { name: /Tạo câu lệnh/ }).first().click();
  await page.getByLabel('Bản thảo SKKN').fill(`${TITLE}\nI. ĐẶT VẤN ĐỀ\nNội dung đặt vấn đề do tác giả viết.\nII. NỘI DUNG SÁNG KIẾN\nNội dung giải pháp.\nIII. HIỆU QUẢ\n[CẦN BỔ SUNG số liệu]`);
  await page.getByRole('button', { name: /Xuất hồ sơ/ }).first().click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tạo Word theo mẫu gốc' }).click()]);
  const p = join(tmp, 'filled.docx');
  await dl.saveAs(p);
  const xml = await (await JSZip.loadAsync(readFileSync(p))).file('word/document.xml').async('string');
  assert(xml.includes('Nội dung đặt vấn đề do tác giả viết.') && xml.includes('Người viết sáng kiến'), 'Thiếu nội dung chèn hoặc mất đoạn gốc');
  assert(xml.indexOf('I. ĐẶT VẤN ĐỀ') < xml.indexOf('Nội dung đặt vấn đề'), 'Chèn sai vị trí');
});

await test('SKKN PRO: xuất hồ sơ ZIP có bản thảo, minh chứng, tài liệu gốc nguyên vẹn', async () => {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tải hồ sơ ZIP' }).click()]);
  const p = join(tmp, 'hoso.zip');
  await dl.saveAs(p);
  const zip = await JSZip.loadAsync(readFileSync(p));
  const names = Object.keys(zip.files);
  assert(names.includes('01_SKKN_ban_thao.docx') && names.includes('03_Minh_chung.xlsx'), `Thiếu tệp: ${names.join(', ')}`);
  const orig = names.find((n) => n.startsWith('08_Tai_lieu_goc/') && !zip.files[n].dir);
  assert(orig, 'Không có tài liệu gốc');
  const buf = await zip.file(orig).async('nodebuffer');
  assert(Buffer.compare(buf, formDocx) === 0, 'Tài liệu gốc bị thay đổi');
});

await test('SKKN PRO: dữ liệu còn nguyên sau khi tải lại', async () => {
  await page.waitForTimeout(700);
  await page.reload();
  await page.waitForSelector('main h1');
  await page.getByRole('button', { name: /Tên sáng kiến/ }).first().click();
  assert((await page.getByRole('textbox', { name: 'Tên sáng kiến', exact: true }).inputValue()) === TITLE, 'Mất tên sáng kiến sau khi tải lại');
});

// ===== NLS =====
const kbTxt = [
  '[TÀI LIỆU GIẢ LẬP CHỈ DÙNG ĐỂ KIỂM THỬ — KHÔNG PHẢI MÃ CHÍNH THỨC]',
  '[Trang 1]',
  '1. Khai thác dữ liệu và thông tin',
  '1.1. Duyệt tìm kiếm dữ liệu',
  '1.1.CB1a Nhận biết được cách tìm kiếm thông tin đơn giản về con vật trên máy tính với sự hướng dẫn',
  '1.1.CB2a Thực hiện được tìm kiếm thông tin về con vật theo từ khóa cho trước',
].join('\n');
const kbPath = join(tmp, 'kho-kiem-thu.txt');
writeFileSync(kbPath, kbTxt);

await test('NLS: tải tài liệu, trích ứng viên (chưa xác minh), xác minh, lọc lớp 3 chỉ ra CB1', async () => {
  await page.goto(`${BASE}#/nls`);
  await page.waitForSelector('main h1');
  await page.getByRole('tab', { name: /Tích hợp/ }).click();
  await page.getByText('Chưa có đủ tài liệu chuẩn cho cấp học này. Vui lòng bổ sung tài liệu để đối chiếu.').first().waitFor();
  await page.getByRole('tab', { name: /Kho tri thức/ }).click();
  await page.locator('input[type=file]').first().setInputFiles(kbPath);
  await page.getByText(/Đã lưu tài liệu vào kho/).waitFor();
  await page.getByRole('button', { name: 'Trích mã NLS' }).click();
  await page.getByText(/Tìm thấy 2 ứng viên mã NLS/).waitFor();
  await page.getByRole('button', { name: 'Xác nhận các mục đang lọc' }).click();
  await page.getByRole('button', { name: 'Tôi đã đối chiếu' }).click();
  await page.getByRole('tab', { name: /Tích hợp/ }).click();
  await page.getByLabel('Khối lớp', { exact: false }).first().selectOption('3').catch(async () => {
    await page.locator('select').nth(1).selectOption('3');
  });
  await page.locator('textarea').first().fill('Tìm kiếm thông tin về con vật em yêu thích');
  await page.waitForTimeout(400);
  const t = await page.locator('main').innerText();
  assert(t.includes('1.1.CB1a') && !t.includes('1.1.CB2a'), 'Lọc sai bậc cho lớp 3');
});

await test('NLS: kho tri thức còn sau khi tải lại', async () => {
  await page.waitForTimeout(700);
  await page.reload();
  await page.waitForSelector('main h1');
  await page.getByRole('tab', { name: /Kho tri thức/ }).click();
  await page.getByText('kho-kiem-thu.txt').first().waitFor().catch(async () => assert((await page.locator('input[value="kho-kiem-thu.txt"]').count()) > 0, 'Mất tài liệu trong kho'));
});

await test('Không lỗi console trong toàn bộ luồng desktop', async () => {
  assert(!w.errors.length, w.errors.join('\n'));
  assert(!w.external.length, `Yêu cầu ra ngoài: ${w.external.join(', ')}`);
});

// ===== Mobile =====
await test('Giao diện di động (iPhone 13): thanh thẻ dưới, chuyển thẻ Nhập liệu / Kết quả', async () => {
  const m = await newCtx({ ...devices['iPhone 13'] });
  const mp = await m.newPage();
  const mw = watch(mp, 'mobile');
  await mp.goto(`${BASE}#/smart`);
  await mp.waitForSelector('main h1');
  const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!overflow, 'Trang bị tràn ngang trên di động');
  await mp.getByRole('tab', { name: /Kết quả/ }).click();
  await mp.getByLabel('Prompt dùng ngay').waitFor();
  for (const r of ['skkn', 'nls', 'storyboard']) { await mp.goto(`${BASE}#/${r}`); await mp.waitForSelector('main h1'); }
  assert(!mw.errors.length, mw.errors.join('\n'));
  await m.close();
});

// ===== Offline (PWA) =====
await test('Hoạt động offline sau khi service worker đã cài đặt', async () => {
  const o = await newCtx();
  const op = await o.newPage();
  await op.goto(BASE);
  await op.evaluate(async () => { await navigator.serviceWorker.ready; });
  await op.waitForTimeout(1500);
  await o.setOffline(true);
  await op.goto(`${BASE}#/library`);
  await op.reload();
  await op.waitForSelector('main h1', { timeout: 15000 });
  await op.goto(`${BASE}#/skkn`);
  await op.waitForSelector('main h1', { timeout: 15000 });
  const t = await op.locator('body').innerText();
  assert(/Ngoại tuyến|offline/i.test(t) || t.length > 100, 'Không hiển thị khi offline');
  await o.close();
});

await browser.close();
server.kill();
const passed = results.filter((r) => r.ok).length;
console.log(`\nKết quả: ${passed}/${results.length} đạt${failures ? `, ${failures} lỗi` : ''}`);
writeFileSync('e2e-report.json', JSON.stringify({ date: new Date().toISOString(), passed, total: results.length, results }, null, 2));
process.exit(failures ? 1 : 0);
