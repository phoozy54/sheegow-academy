import sharp from "sharp";
import path from "path";

const oneDriveDesktop = "C:\\Users\\hp\\OneDrive\\Desktop";

const svg1 = Buffer.from(`
<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
  <rect width="1080" height="1920" fill="#4F46E5" />
  <rect x="80" y="120" width="920" height="1680" rx="40" fill="#ffffff" />
  <text x="540" y="300" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#1E1B4B" text-anchor="middle">Sheegow Academy</text>
  <text x="540" y="370" font-family="Arial, sans-serif" font-size="28" fill="#6B7280" text-anchor="middle">Live English Learning Platform</text>
  <rect x="140" y="460" width="800" height="240" rx="24" fill="#EEF2FF" />
  <text x="180" y="540" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#4F46E5">Interactive Live Classes</text>
  <text x="180" y="600" font-family="Arial, sans-serif" font-size="24" fill="#4B5563">Real-time video, chat &amp; hand raise</text>
  <rect x="140" y="740" width="800" height="240" rx="24" fill="#FEF3C7" />
  <text x="180" y="820" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#D97706">Expert Teachers</text>
  <text x="180" y="880" font-family="Arial, sans-serif" font-size="24" fill="#4B5563">Learn from native and pro instructors</text>
</svg>
`);

const svg2 = Buffer.from(`
<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
  <rect width="1080" height="1920" fill="#0F172A" />
  <rect x="80" y="120" width="920" height="1680" rx="40" fill="#ffffff" />
  <text x="540" y="300" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#0F172A" text-anchor="middle">Courses &amp; Certificates</text>
  <text x="540" y="370" font-family="Arial, sans-serif" font-size="28" fill="#64748B" text-anchor="middle">Beginner to IELTS &amp; Business</text>
  <rect x="140" y="460" width="800" height="240" rx="24" fill="#F8FAFC" />
  <text x="180" y="540" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#0F172A">Verified Certificates</text>
  <text x="180" y="600" font-family="Arial, sans-serif" font-size="24" fill="#64748B">Earn credentials upon completion</text>
  <rect x="140" y="740" width="800" height="240" rx="24" fill="#F8FAFC" />
  <text x="180" y="820" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#0F172A">Multi-Language</text>
  <text x="180" y="880" font-family="Arial, sans-serif" font-size="24" fill="#64748B">English, Somali &amp; Arabic support</text>
</svg>
`);

await sharp(svg1).png().toFile(path.join(oneDriveDesktop, "sheegow-screenshot-1.png"));
await sharp(svg2).png().toFile(path.join(oneDriveDesktop, "sheegow-screenshot-2.png"));

console.log("Screenshots generated on OneDrive Desktop.");
