// Builds the default social preview card (WhatsApp, Facebook, X, iMessage, Slack).
// 1200x630 (1.91:1) JPEG, kept well under WhatsApp's ~300 KB preview limit.
// Run manually after changing the logo or the background photo: node scripts/build-og-image.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 1200;
const H = 630;
const background = path.join(root, 'public/images/gallery/vip-dancefloor-sparklers.jpg');
const logo = path.join(root, 'public/images/hangout-logo.png');
const outDir = path.join(root, 'public/images/og');
const out = path.join(outDir, 'hangout-panama.jpg');

const overlay = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="0.55" stop-color="#000" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.92"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <text x="${W / 2}" y="505" text-anchor="middle" font-family="Montserrat, Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="36" letter-spacing="3" fill="#ffffff">NIGHTLIFE · EVENTOS · MESAS VIP</text>
  <text x="${W / 2}" y="565" text-anchor="middle" font-family="Montserrat, Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="30" letter-spacing="2" fill="#ff3b5c">hangoutpanama.com</text>
</svg>`);

const logoWidth = 640;
const logoBuf = await sharp(logo).resize({ width: logoWidth }).toBuffer();
const { height: logoHeight } = await sharp(logoBuf).metadata();

fs.mkdirSync(outDir, { recursive: true });
await sharp(background)
  .resize(W, H, { fit: 'cover', position: 'centre' })
  .composite([
    { input: overlay, top: 0, left: 0 },
    { input: logoBuf, top: Math.round(200 - logoHeight / 2), left: Math.round((W - logoWidth) / 2) },
  ])
  .jpeg({ quality: 82, progressive: true, mozjpeg: true })
  .toFile(out);

const kb = Math.round(fs.statSync(out).size / 1024);
if (kb > 280) throw new Error(`OG image is ${kb} KB; WhatsApp may drop previews over ~300 KB`);
console.log(`OG image: ${path.relative(root, out)} (${W}x${H}, ${kb} KB)`);
