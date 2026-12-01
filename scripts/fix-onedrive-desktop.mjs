import sharp from "sharp";
import path from "path";

const root = process.cwd();
const tempOut = path.join(root, "public", "feature-banner-1024.png");

const svgBuffer = Buffer.from(`
<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#3730A3" />
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)" />
  <text x="512" y="220" font-family="Arial, sans-serif" font-size="52" font-weight="bold" fill="#ffffff" text-anchor="middle">SHEEGOW ACADEMY</text>
  <text x="512" y="280" font-family="Arial, sans-serif" font-size="22" font-weight="normal" fill="#FDE047" text-anchor="middle">Live English Learning Platform</text>
</svg>
`);

await sharp(svgBuffer).png().toFile(tempOut);
console.log("Local feature banner created.");
