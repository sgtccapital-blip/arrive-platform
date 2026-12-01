// =========================================================================
// HANGOUT PLATFORM — BUILD-TIME RESPONSIVE IMAGES
// Writes WebP variants (see src/lib/imageVariants.js) next to every eligible
// image in dist/images so <Img> can serve a phone-sized file instead of the
// full-resolution original. Originals stay untouched (og:image, fallbacks).
// Results are cached by content hash so rebuilds only encode changed files.
// =========================================================================

import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { VARIANT_WIDTHS, hasVariants, variantPath } from '../src/lib/imageVariants.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const CACHE_DIR = path.join(ROOT_DIR, 'node_modules', '.cache', 'img-variants');
const WEBP = { quality: 72, effort: 5 };

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    return d.isDirectory() ? walk(full) : [full];
  });

const imagesDir = path.join(DIST_DIR, 'images');
if (!fs.existsSync(imagesDir)) {
  console.error('optimize-images: dist/images not found — run vite build first.');
  process.exit(1);
}
fs.mkdirSync(CACHE_DIR, { recursive: true });

const files = walk(imagesDir)
  .map((full) => ({ full, url: '/' + path.relative(DIST_DIR, full).split(path.sep).join('/') }))
  .filter((f) => hasVariants(f.url) && !/\.\d+w\.webp$/.test(f.url));

let encoded = 0;
let cached = 0;
let originalBytes = 0;
let mobileBytes = 0;

async function processFile({ full, url }) {
  const input = fs.readFileSync(full);
  const meta = await sharp(input).metadata();
  if ((meta.pages || 1) > 1) {
    throw new Error(`${url} is animated; move it to /images/gifs/ or use a video.`);
  }
  const hash = crypto.createHash('sha1').update(input).digest('hex');
  originalBytes += input.length;
  for (const width of VARIANT_WIDTHS) {
    const cacheFile = path.join(CACHE_DIR, `${hash}-${width}-q${WEBP.quality}.webp`);
    if (fs.existsSync(cacheFile)) {
      cached++;
    } else {
      const out = await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp(WEBP)
        .toBuffer();
      fs.writeFileSync(cacheFile, out);
      encoded++;
    }
    const dest = path.join(DIST_DIR, variantPath(url, width).slice(1));
    fs.copyFileSync(cacheFile, dest);
    if (width === 800) mobileBytes += fs.statSync(dest).size;
  }
}

const started = Date.now();
const queue = [...files];
const workers = Array.from({ length: Math.max(2, os.cpus().length) }, async () => {
  while (queue.length) await processFile(queue.shift());
});

try {
  await Promise.all(workers);
} catch (err) {
  console.error(`optimize-images: ${err.message}`);
  process.exit(1);
}

const mb = (b) => (b / 1024 / 1024).toFixed(1) + ' MB';
console.log(
  `🖼️  ${files.length} images → ${files.length * VARIANT_WIDTHS.length} WebP variants ` +
    `(${encoded} encoded, ${cached} cached) in ${((Date.now() - started) / 1000).toFixed(1)}s. ` +
    `Originals ${mb(originalBytes)} → 800w ${mb(mobileBytes)}.`
);
