import { copyFile, mkdir, readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const files = [
  'index.html', 'styles.css', 'app.js', 'request.mjs', 'favicon.svg', 'robots.txt', 'sitemap.xml', '.nojekyll',
  'assets/quarry-wide.webp', 'assets/quarry.webp', 'assets/quarry-mobile.webp', 'assets/jobs.webp', 'assets/share.jpg',
  'assets/files/golos-text-cyrillic-wght-normal.woff2', 'assets/files/golos-text-latin-wght-normal.woff2', 'assets/LICENSE',
];

const html = await readFile(new URL('index.html', root), 'utf8');
if (!html.includes('<html lang="ru">') || /tel:|telephone|type="tel"/i.test(html)) {
  throw new Error('Проверьте язык и контакты.');
}
const css = await readFile(new URL('styles.css', root), 'utf8');
const refs = [
  ...Array.from(html.matchAll(/(?:src|href)="\.\/([^"?#]+)/g), match => match[1]),
  ...Array.from(css.matchAll(/url\(['"]?\.\/([^'")?]+)/g), match => match[1]),
  ...Array.from(html.matchAll(/srcset="([^"]+)"/g), match =>
    match[1].split(',').map(s => s.trim().split(' ')[0].replace(/^\.\//, ''))).flat(),
];
for (const path of refs) {
  if (!files.includes(path)) throw new Error('Файл не указан в сборке: ' + path);
}
for (const file of files) {
  const src = new URL(file, root);
  const target = new URL(file, dist);
  const info = await stat(src);
  if (!info.isFile() || (!info.size && file !== '.nojekyll')) throw new Error('Проверьте ' + file);
  await mkdir(new URL('.', target), { recursive: true });
  await copyFile(src, target);
}
const paths = await readdir(dist, { recursive: true, withFileTypes: true });
const folder = fileURLToPath(dist);
for (const item of paths.filter(item => !item.isDirectory())) {
  const name = path.relative(folder, path.join(item.parentPath, item.name)).split(path.sep).join('/');
  if (!files.includes(name)) throw new Error('Посторонний файл в dist: ' + name);
}
console.log('Готово к публикации. Файлов: ' + files.length);
