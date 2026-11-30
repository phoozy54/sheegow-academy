/**
 * Generates the Android launcher, adaptive and splash assets from the
 * committed brand icons. Run after any brand refresh:
 *
 *   bun run icons:android
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const resDir = path.join(root, "android", "app", "src", "main", "res");
const legacyIcon = path.join(root, "public", "brand", "icon-light.png");
const adaptiveIcon = path.join(root, "public", "icons", "icon-maskable-512.png");

const densities = [
  { name: "mdpi", scale: 1 },
  { name: "hdpi", scale: 1.5 },
  { name: "xhdpi", scale: 2 },
  { name: "xxhdpi", scale: 3 },
  { name: "xxxhdpi", scale: 4 },
];

const splashDirs = [
  "drawable",
  "drawable-land-mdpi",
  "drawable-land-hdpi",
  "drawable-land-xhdpi",
  "drawable-land-xxhdpi",
  "drawable-land-xxxhdpi",
  "drawable-port-mdpi",
  "drawable-port-hdpi",
  "drawable-port-xhdpi",
  "drawable-port-xxhdpi",
  "drawable-port-xxxhdpi",
];

const background = { r: 238, g: 242, b: 255, alpha: 1 };

function circleMask(size: number): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
  );
}

async function generateLauncherIcons() {
  for (const { name, scale } of densities) {
    const size = Math.round(48 * scale);
    const dir = path.join(resDir, `mipmap-${name}`);
    await mkdir(dir, { recursive: true });

    await sharp(legacyIcon)
      .resize(size, size, { fit: "cover" })
      .png()
      .toFile(path.join(dir, "ic_launcher.png"));

    await sharp(legacyIcon)
      .resize(size, size, { fit: "cover" })
      .composite([{ input: circleMask(size), blend: "dest-in" }])
      .png()
      .toFile(path.join(dir, "ic_launcher_round.png"));

    // Adaptive foreground is 108dp at each density and must stay transparent
    // outside the Android safe zone; the maskable source already has that padding.
    const foregroundSize = Math.round(108 * scale);
    await sharp(adaptiveIcon)
      .resize(foregroundSize, foregroundSize, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toFile(path.join(dir, "ic_launcher_foreground.png"));
  }
}

async function generateSplashes() {
  for (const dirName of splashDirs) {
    const target = path.join(resDir, dirName, "splash.png");
    const { width, height } = await sharp(target).metadata();
    if (!width || !height) continue;

    const mark = Math.round(Math.min(width, height) * 0.24);
    await sharp({
      create: { width, height, channels: 4, background },
    })
      .composite([
        {
          input: await sharp(legacyIcon).resize(mark, mark).png().toBuffer(),
          left: Math.round((width - mark) / 2),
          top: Math.round((height - mark) / 2),
        },
      ])
      .png()
      .toFile(target);
  }
}

await generateLauncherIcons();
await generateSplashes();
console.log("Android brand assets generated from public/brand and public/icons.");
