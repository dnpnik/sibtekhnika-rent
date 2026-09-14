import { cp, mkdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const files = ['index.html', 'styles.css', 'app.js', 'request.mjs', 'favicon.svg', 'robots.txt', 'sitemap.xml', '.nojekyll'];
const assets = ['excavator.png', 'excavator-640.webp', 'excavator-1122.webp'];
const html = await readFile(new URL('index.html', root), 'utf8');
if (!html.includes('<html lang="ru">') || /href=["']tel:/.test(html)) throw new Error('Language/contact check failed');
for (const reference of html.matchAll(/(?:src|href)="\.\/([^"#]+)/g)) {
  if (!(await stat(new URL(reference[1], root))).isFile()) throw new Error(`Missing asset ${reference[1]}`);
}
// Only public, explicitly listed files are copied. No secrets, docs or Git metadata.
await mkdir(new URL('assets/', output), { recursive: true });
for (const file of files) await cp(new URL(file, root), new URL(file, output));
for (const file of assets) await cp(new URL(`assets/${file}`, root), new URL(`assets/${file}`, output));
console.log(`Built ${files.length + assets.length} public files in ${fileURLToPath(output)}`);
