/**
 * Builds the official SHEEGOW app icon, favicon and PWA icons from the
 * canonical all-blue logo mark in public/logo.svg.
 *
 *   node scripts/generate-brand-icons.mjs
 *
 * The mark is already the final artwork — no cropping, no re-colouring.
 * We only rasterise it to the sizes each platform needs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDir = path.join(root, "public");
const iconDir = path.join(publicDir, "icons");
const brandDir = path.join(publicDir, "brand");
const appDir = path.join(root, "src", "app");
const mark = path.join(publicDir, "logo.svg");

await mkdir(iconDir, { recursive: true });
await mkdir(brandDir, { recursive: true });

/** Rasterise the canonical mark, preserving it exactly. */
const icon = (size) => sharp(mark).resize(size, size).png().toBuffer();

// Brand assets kept for any CSS-driven light/dark swap; both use the same mark.
await writeFile(path.join(brandDir, "icon-light.png"), await icon(512));
await writeFile(path.join(brandDir, "icon-dark.png"), await icon(512));

// PWA "any" icons + maskable variant (mark kept inside the 80% safe zone).
for (const size of [192, 512]) {
  await writeFile(path.join(iconDir, `icon-${size}.png`), await icon(size));
}
const maskSize = 512;
const inner = Math.round(maskSize * 0.8);
await sharp({
  create: { width: maskSize, height: maskSize, channels: 4, background: "#4F46E5" },
})
  .composite([{ input: await icon(inner), left: (maskSize - inner) / 2, top: (maskSize - inner) / 2 }])
  .png()
  .toFile(path.join(iconDir, "icon-maskable-512.png"));

// iOS needs an opaque icon.
await sharp({
  create: { width: 180, height: 180, channels: 4, background: "#ffffff" },
})
  .composite([{ input: await icon(180) }])
  .png()
  .toFile(path.join(publicDir, "apple-touch-icon.png"));

// Favicons — the all-blue mark works on both light and dark browser chrome.
await writeFile(path.join(publicDir, "favicon.png"), await icon(64));
await writeFile(path.join(publicDir, "favicon-dark.png"), await icon(64));
await writeFile(path.join(appDir, "icon.png"), await icon(32));

// Root-level legacy PWA icons and the splash artwork used by manifest.json.
await writeFile(path.join(publicDir, "icon-192.png"), await icon(192));
await writeFile(path.join(publicDir, "icon-512.png"), await icon(512));
await writeFile(path.join(publicDir, "icon-app.png"), await icon(512));
await sharp({
  create: { width: 1024, height: 1024, channels: 4, background: "#ffffff" },
})
  .composite([{ input: await icon(1024) }])
  .png()
  .toFile(path.join(publicDir, "splash.png"));

console.log("Brand icons written from public/logo.svg.");
