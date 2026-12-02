/**
 * InovaSole / SoleSens — poster derivative generator.
 *
 * Turns a transparent Blender render (insole-poster-raw-<layout>.png, produced by
 * render-poster.py) into the shipping LCP images.
 *
 *   desktop  ->  insole-poster-450.webp (450) / insole-poster.webp (1440) / insole-poster-1800.webp / .png (1440)
 *   mobile   ->  insole-poster-mobile-450.webp / insole-poster-mobile.webp / insole-poster-mobile.png
 *
 * The desktop poster matches the CLOSED camera of the 1440 x 900 (16:10) stage (see
 * assets/models/tools/poster-camera.json); the mobile poster matches the unchanged Figma
 * framing of the 470 x 360 media box.
 *
 * Usage:
 *   npm i sharp
 *   node make-poster.mjs <raw.png> [desktop|mobile]
 */
import sharp from 'sharp';
import { statSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.INOVASOLE_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = resolve(ROOT, 'assets/models');
const LAYOUT = (process.argv[3] || 'desktop') === 'mobile' ? 'mobile' : 'desktop';
const SRC = process.argv[2] || resolve(ROOT, `assets/models/tools/insole-poster-raw-${LAYOUT}.png`);

const prefix = LAYOUT === 'mobile' ? 'insole-poster-mobile' : 'insole-poster';

const jobs =
  LAYOUT === 'mobile'
    ? [
        [`${prefix}-450.webp`, 450, { quality: 82, alphaQuality: 90 }],
        [`${prefix}.webp`, 900, { quality: 82, alphaQuality: 90 }],
      ]
    : [
        [`${prefix}-450.webp`, 450, { quality: 80, alphaQuality: 88 }],
        [`${prefix}.webp`, 1440, { quality: 80, alphaQuality: 90 }],
        [`${prefix}-1800.webp`, 1800, { quality: 76, alphaQuality: 88 }],
      ];

for (const [name, width, opts] of jobs) {
  const out = resolve(OUT, name);
  await sharp(SRC).resize({ width, withoutEnlargement: true }).webp({ ...opts, effort: 6, smartSubsample: true }).toFile(out);
  console.log(name.padEnd(32), statSync(out).size.toLocaleString(), 'bytes');
}

const png = resolve(OUT, `${prefix}.png`);
await sharp(SRC)
  .resize({ width: LAYOUT === 'mobile' ? 900 : 1440, withoutEnlargement: true })
  .png({ compressionLevel: 9, palette: true, colours: 256, dither: 0.6 })
  .toFile(png);
console.log(`${prefix}.png`.padEnd(32), statSync(png).size.toLocaleString(), 'bytes');
console.log('source', basename(SRC), LAYOUT);
