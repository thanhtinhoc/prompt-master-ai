// Chuẩn bị thư mục build/desktop-app: chỉ gồm giao diện đã build + mã Electron, không kèm node_modules.
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}build/desktop-app`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(`${root}dist`, `${out}/dist`, { recursive: true });
cpSync(`${root}electron`, `${out}/electron`, { recursive: true });
const pkg = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));
writeFileSync(`${out}/package.json`, JSON.stringify({ name: 'prompt-master-ai', productName: 'PROMPT MASTER AI', version: pkg.version, description: 'Trợ lý kiến tạo câu lệnh AI chuyên nghiệp', author: 'PROMPT MASTER AI', main: 'electron/main.cjs', license: 'UNLICENSED' }, null, 2));
console.log('Đã chuẩn bị', out);
