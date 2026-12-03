/**
 * Cross-platform replacement for the POSIX-only build steps:
 *   cp -r .next/static .next/standalone/.next/ &&
 *   cp -r public .next/standalone/
 *
 * Next.js standalone output does not include static chunks or the public
 * folder. Copy them into the standalone bundle so a self-hosted server works
 * on Windows, macOS and Linux alike.
 *
 * The offline page has exactly one source (`public/offline.html`); the Android
 * shell gets a generated copy because Capacitor serves its `webDir` offline.
 */
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");
const offlinePage = join(root, "public", "offline.html");
const androidOfflinePage = join(root, "android-web", "offline.html");

const copies = [
  [join(root, ".next", "static"), join(standalone, ".next", "static")],
  [join(root, "public"), join(standalone, "public")],
  [offlinePage, androidOfflinePage],
];

for (const [from, to] of copies) {
  if (!existsSync(from)) {
    console.warn(`[build] skipping missing asset source: ${from}`);
    continue;
  }
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to, { recursive: true, force: true });
  console.log(`[build] copied ${from} -> ${to}`);
}
