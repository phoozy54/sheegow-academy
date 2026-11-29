import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { LOCALES, translations } from "../src/lib/i18n/translations";

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) files.push(...sourceFiles(path));
    else if (/\.(ts|tsx)$/.test(entry)) files.push(path);
  }
  return files;
}

describe("i18n translation catalogue", () => {
  it("keeps every locale on the same key set", () => {
    const english = Object.keys(translations.en).sort();
    expect(english.length).toBeGreaterThan(0);

    for (const locale of LOCALES) {
      expect(Object.keys(translations[locale]).sort()).toEqual(english);
    }
  });

  it("has an English entry for every literal t(\"key\") call", () => {
    const srcDir = join(process.cwd(), "src");
    const used = new Set<string>();

    for (const file of sourceFiles(srcDir)) {
      const code = readFileSync(file, "utf8");
      for (const match of code.matchAll(/\bt\(\s*["']([^"']+)["']\s*\)/g)) {
        used.add(match[1]);
      }
    }

    const missing = [...used].filter((key) => !(key in translations.en)).sort();
    expect(missing).toEqual([]);
  }, 20_000);
});
