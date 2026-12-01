import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();

const svgBuffer = Buffer.from(`
<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#3730A3" />
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)" />
  <text x="512" y="220" font-family="Arial, sans-serif" font-size="56" font-weight="bold" fill="#ffffff" text-anchor="middle">SHEEGOW ACADEMY</text>
  <text x="512" y="280" font-family="Arial, sans-serif" font-size="24" font-weight="normal" fill="#FDE047" text-anchor="middle">Live English Learning Platform</text>
</svg>
`);

const outputPath = path.join(root, "public", "feature-graphic.png");
const desktopPath = "C:\\Users\\hp\\Desktop\\sheegow-feature-graphic.png";

await sharp(svgBuffer).png().toFile(outputPath);
await sharp(svgBuffer).png().toFile(desktopPath);

console.log("Feature graphic generated successfully at 1024x500.");
