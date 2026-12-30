import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const source = path.join(root, 'images/software');
const output = path.join(source, 'optimized');
await mkdir(output, { recursive: true });
const names = (await readdir(source)).filter(name => /^0[1-6]-.*\.png$/.test(name));
if (names.length !== 6) throw new Error('Expected six original software screenshots');
for (const name of names) {
  for (const width of [480, 960, 1440]) {
    await sharp(path.join(source, name))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 85, effort: 5 })
      .toFile(path.join(output, name.replace(/\.png$/, '-' + width + '.webp')));
  }
}
await sharp(path.join(root, 'icon-128.png')).resize({ width: 96 }).webp({ quality: 90 }).toFile(path.join(output, 'icon-96.webp'));
console.log('[images] Generated responsive WebP previews; original PNGs retained for full-size viewing.');
