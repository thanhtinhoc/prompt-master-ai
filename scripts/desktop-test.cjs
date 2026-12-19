const { _electron } = require('playwright');
(async () => {
  const app = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', 'build/desktop-app'], env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' } });
  await app.evaluate(({ shell }) => { global.__ext = []; shell.openExternal = async (u) => { global.__ext.push(u); }; });
  const w = await app.firstWindow();
  const errs = [];
  w.on('pageerror', (e) => errs.push(e.message));
  w.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await w.waitForSelector('main h1', { timeout: 20000 });
  console.log('url', w.url(), 'title', await w.title());
  await w.evaluate(() => (location.hash = '#/smart'));
  await w.getByLabel('Ý tưởng').fill('Viết email mời phụ huynh họp lớp');
  await w.waitForTimeout(800);
  await w.getByRole('button', { name: 'ChatGPT', exact: true }).first().click();
  await w.waitForTimeout(500);
  console.log('external', await app.evaluate(() => global.__ext));
  console.log('toast', await w.getByText('Đã sao chép câu lệnh. Nhấn Ctrl + V').count());
  console.log('clipboard', (await app.evaluate(({ clipboard }) => clipboard.readText())).slice(0, 40));
  for (const r of ['skkn', 'nls', 'library', 'projects', 'settings']) { await w.evaluate((h) => (location.hash = '#/' + h), r); await w.waitForSelector('main h1'); }
  await w.screenshot({ path: '/tmp/claude-0/s/849069789643/scratchpad/electron.png' });
  await app.close();
  // Chạy lại: dữ liệu còn?
  const app2 = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', 'build/desktop-app'] });
  const w2 = await app2.firstWindow();
  await w2.waitForSelector('main h1');
  await w2.evaluate(() => (location.hash = '#/smart'));
  await w2.waitForTimeout(800);
  console.log('persist', await w2.getByLabel('Ý tưởng').inputValue());
  await app2.close();
  console.log('errors', errs);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
