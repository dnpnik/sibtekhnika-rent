import { createRequire } from 'node:module';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
// Supply a preinstalled Sharp directory, or install Sharp for asset maintenance.
const sharp = require(process.argv[2] || 'sharp');
for (const width of [640, 1122]) {
  const output = new URL(`../assets/excavator-${width}.webp`, import.meta.url);
  await sharp(fileURLToPath(new URL('../assets/excavator.png', import.meta.url))).resize({ width }).webp({ quality: 82 }).toFile(fileURLToPath(output));
  console.log(`${width}px: ${(await stat(output)).size} bytes`);
}
