/**
 * Builds the official SHEEGOW app icon, favicon and PWA icons from the two
 * supplied 1024×1024 artworks in assets/brand/.
 *
 *   node scripts/generate-brand-icons.mjs
 *
 * The artwork is already the final icon — no cropping, no alpha mask, no
 * re-colouring. We only resize it to the sizes each platform needs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const assetDir = path.join(root, "assets", "brand");
const publicDir = path.join(root, "public");
const iconDir = path.join(publicDir, "icons");
const brandDir = path.join(publicDir, "brand");
const appDir = path.join(root, "src", "app");

await mkdir(iconDir, { recursive: true });
await mkdir(brandDir, { recursive: true });

/** Resize the supplied artwork, preserving it exactly. */
const icon = (file, size) =>
  sharp(path.join(assetDir, file)).resize(size, size).png().toBuffer();

// Brand assets used by the navbar / footer logo (CSS switches these).
await writeFile(path.join(brandDir, "icon-light.png"), await icon("icon-light-source.jpg", 512));
await writeFile(path.join(brandDir, "icon-dark.png"), await icon("icon-dark-source.jpg", 512));

// PWA "any" icons + maskable variant (artwork kept inside the 80% safe zone).
for (const size of [192, 512]) {
  await writeFile(path.join(iconDir, `icon-${size}.png`), await icon("icon-light-source.jpg", size));
}
const maskSize = 512;
const inner = Math.round(maskSize * 0.8);
const innerLogo = await icon("icon-light-source.jpg", inner);
await sharp({
  create: { width: maskSize, height: maskSize, channels: 4, background: "#0b1739" },
})
  .composite([{ input: innerLogo, left: (maskSize - inner) / 2, top: (maskSize - inner) / 2 }])
  .png()
  .toFile(path.join(iconDir, "icon-maskable-512.png"));

// iOS needs an opaque icon.
await sharp({
  create: { width: 180, height: 180, channels: 4, background: "#ffffff" },
})
  .composite([{ input: await icon("icon-light-source.jpg", 180) }])
  .png()
  .toFile(path.join(publicDir, "apple-touch-icon.png"));

// Favicons — light + dark, plus Next.js app icon.
await writeFile(path.join(publicDir, "favicon.png"), await icon("icon-light-source.jpg", 64));
await writeFile(path.join(publicDir, "favicon-dark.png"), await icon("icon-dark-source.jpg", 64));
await writeFile(path.join(appDir, "icon.png"), await icon("icon-light-source.jpg", 32));

console.log("Brand icons written to public/brand, public/icons, public and src/app.");
