// Converte as imagens de assets-src/ em WebP otimizado (<nome>-720.webp) para public/images/.
// Uso: npm run images
import sharp from 'sharp';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve('assets-src');
const OUT = path.resolve('public/images');
const WIDTHS = [720]; // acrescente 1600 se usar fotos grandes e srcset

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f));
const manifest = {};

for (const file of files) {
  const name = file.replace(/\.[^.]+$/, '');
  const img = sharp(path.join(SRC, file));
  const meta = await img.metadata();
  manifest[name] = { width: meta.width, height: meta.height };
  for (const w of WIDTHS) {
    const target = Math.min(w, meta.width);
    await sharp(path.join(SRC, file))
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: w === 720 ? 74 : 80, effort: 5 })
      .toFile(path.join(OUT, `${name}-${w}.webp`));
  }
  console.log(`${name}  ${meta.width}x${meta.height}`);
}
console.log(JSON.stringify(manifest));
