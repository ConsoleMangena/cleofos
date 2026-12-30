/**
 * Cleofos image optimization pipeline.
 *
 * Masters live in resources/source-images/  ->  optimized variants in public/images/.
 *
 * Usage:  node scripts/optimize-images.mjs     (or: npm run images:optimize)
 *
 * To use new photos: drop the master into resources/source-images/, add/adjust an
 * entry in PHOTOS below, then re-run. Component srcset references use the `name`
 * prefix (e.g. /images/field-beacon-800.webp), so keep names stable.
 *
 * After emblem.png changes, also re-run:  php scripts/og-card.php
 */
import sharp from 'sharp';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'resources/source-images');
const OUT = path.join(root, 'public/images');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cleofos-img-'));

const kb = (p) => Math.round(fs.statSync(p).size / 1024) + 'KB';

// Card photos -> 800w + 1600w, WebP (q72) + progressive JPEG fallback.
// `crop` (applied after the 1600w resize) biases portrait masters to a landscape card.
const PHOTOS = [
    { master: 'field-beacon-source.jpg', name: 'field-beacon', crop: { top: 120, height: 1000 } },
    { master: 'field-mapping.jpg', name: 'field-mapping' },
    { master: 'field-surveying.jpg', name: 'field-surveying' },
    // field-mining.jpg master is kept in source-images but currently unused on the site.
];

for (const p of PHOTOS) {
    const src = path.join(SRC, p.master);
    if (!fs.existsSync(src)) {
        console.warn(`SKIP ${p.name}: master not found at ${src}`);
        continue;
    }

    // Step 1: normalize orientation + resize to a 1600w working master.
    // Step 2 (separate pass): crop — sharp applies extract pre-resize when chained,
    // so cropping is deliberately done as its own operation on the resized file.
    let base = path.join(TMP, `${p.name}-base.jpg`);
    await sharp(src).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 92 }).toFile(base);

    if (p.crop) {
        const meta = await sharp(base).metadata();
        const cropped = path.join(TMP, `${p.name}-crop.jpg`);
        await sharp(base)
            .extract({
                left: 0,
                top: p.crop.top,
                width: meta.width,
                height: Math.min(p.crop.height, meta.height - p.crop.top),
            })
            .jpeg({ quality: 92 })
            .toFile(cropped);
        base = cropped;
    }

    for (const w of [800, 1600]) {
        await sharp(base)
            .resize({ width: w, withoutEnlargement: true })
            .webp({ quality: 72 })
            .toFile(path.join(OUT, `${p.name}-${w}.webp`));
        await sharp(base)
            .resize({ width: w, withoutEnlargement: true })
            .jpeg({ quality: w === 1600 ? 75 : 72, progressive: true, mozjpeg: true })
            .toFile(path.join(OUT, `${p.name}-${w}.jpg`));
    }
    console.log(`${p.name}: 800w ${kb(path.join(OUT, `${p.name}-800.webp`))} webp | 1600w ${kb(path.join(OUT, `${p.name}-1600.webp`))} webp | 1600w ${kb(path.join(OUT, `${p.name}-1600.jpg`))} jpg`);
}

// Hero background — rendered at 18% opacity, so aggressive compression is invisible.
const heroMaster = path.join(SRC, 'field-mapping.jpg');
await sharp(heroMaster).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 45 }).toFile(path.join(OUT, 'hero-bg-1600.webp'));
await sharp(heroMaster).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 50, progressive: true, mozjpeg: true }).toFile(path.join(OUT, 'hero-bg-1600.jpg'));
console.log(`hero-bg: ${kb(path.join(OUT, 'hero-bg-1600.webp'))} webp | ${kb(path.join(OUT, 'hero-bg-1600.jpg'))} jpg`);

// Emblem + favicon from the logo master (the emblem occupies the top ~70% of the square logo).
const logoMeta = await sharp(path.join(SRC, 'cleofoslogo.jpeg')).metadata();
const cw = Math.round(logoMeta.width * 0.72);
const ch = Math.round(logoMeta.height * 0.7);
const emblemMaster = path.join(TMP, 'emblem-master.png');
await sharp(path.join(SRC, 'cleofoslogo.jpeg'))
    .extract({
        left: Math.round((logoMeta.width - cw) / 2),
        top: Math.round(logoMeta.height * 0.01),
        width: cw,
        height: ch,
    })
    .png()
    .toFile(emblemMaster);
await sharp(emblemMaster).resize({ width: 512, withoutEnlargement: true }).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(path.join(OUT, 'emblem.png'));
await sharp(emblemMaster).resize({ width: 64, withoutEnlargement: true }).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(path.join(OUT, 'favicon.png'));
console.log(`emblem.png: ${kb(path.join(OUT, 'emblem.png'))} | favicon.png: ${kb(path.join(OUT, 'favicon.png'))}`);

fs.rmSync(TMP, { recursive: true, force: true });
console.log('Done. If the emblem changed, re-run: php scripts/og-card.php');
