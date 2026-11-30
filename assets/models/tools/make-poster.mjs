/**
 * InovaSole / SoleSens — poster derivative generator.
 *
 * Turns the transparent Blender render (insole-poster-raw.png, produced by render-poster.py)
 * into the shipping LCP images:
 *
 *   assets/models/insole-poster-450.webp    450 x 354   (narrow/mobile srcset)
 *   assets/models/insole-poster.webp        900 x 707   (default, matches the 999x785 Figma box)
 *   assets/models/insole-poster-1800.webp  1800 x 1414  (2x displays)
 *   assets/models/insole-poster.png         900 x 707   (fallback for anything without WebP)
 *
 * Usage:
 *   npm i sharp
 *   node make-poster.mjs <path-to-insole-poster-raw.png>
 *   (defaults to /tmp/poster-out/insole-poster-raw.png)
 */
import sharp from 'sharp';
import { statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.INOVASOLE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = resolve(ROOT, 'assets/models');
const SRC = process.argv[2] || '/tmp/poster-out/insole-poster-raw.png';

const jobs = [
  ['insole-poster-450.webp', 450, { quality: 80, alphaQuality: 88 }],
  ['insole-poster.webp', 900, { quality: 82, alphaQuality: 90 }],
  ['insole-poster-1800.webp', 1800, { quality: 78, alphaQuality: 88 }],
];
for (const [name, width, opts] of jobs) {
  const out = resolve(OUT, name);
  await sharp(SRC).resize({ width, withoutEnlargement: true }).webp({ ...opts, effort: 6, smartSubsample: true }).toFile(out);
  console.log(name, statSync(out).size.toLocaleString(), 'bytes');
}
await sharp(SRC)
  .resize({ width: 900, withoutEnlargement: true })
  .png({ compressionLevel: 9, palette: true, colours: 256, dither: 0.6 })
  .toFile(resolve(OUT, 'insole-poster.png'));
console.log('insole-poster.png', statSync(resolve(OUT, 'insole-poster.png')).size.toLocaleString(), 'bytes');
