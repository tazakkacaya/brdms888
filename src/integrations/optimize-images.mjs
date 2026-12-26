// After the build: shrink uploaded photos in dist/img to web size and drop EXIF
// (camera data, GPS). The originals in public/img are left alone.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const MAX = 1600; // longest side, px
const encode = {
  '.jpg': (s) => s.jpeg({ quality: 80, mozjpeg: true }),
  '.jpeg': (s) => s.jpeg({ quality: 80, mozjpeg: true }),
  '.png': (s) => s.png({ compressionLevel: 9 }),
  '.webp': (s) => s.webp({ quality: 80 }),
};

export default function optimizeImages() {
  return {
    name: 'optimize-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = join(fileURLToPath(dir), 'img');
        const files = await readdir(root, { recursive: true }).catch(() => []);
        for (const file of files) {
          const enc = encode[extname(file).toLowerCase()];
          if (!enc) continue;
          const path = join(root, file);
          const input = await readFile(path);
          const meta = await sharp(input).metadata();
          const out = await enc(sharp(input).rotate().resize(MAX, MAX, { fit: 'inside', withoutEnlargement: true })).toBuffer();
          // Always rewrite when there is EXIF to remove, otherwise only if smaller.
          if (meta.exif || out.length < input.length) {
            await writeFile(path, out);
            logger.info(`${file}: ${Math.round(input.length / 1024)} KB -> ${Math.round(out.length / 1024)} KB`);
          }
        }
      },
    },
  };
}
