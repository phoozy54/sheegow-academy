import type { Metadata } from "next";
import { SeoShell } from "@/components/sheegow/seo/seo-shell";
import { TeachView } from "@/components/sheegow/views/teach-view";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Teach English at SHEEGOW ACADEMY",
  description:
    "Apply to teach live interactive English classes online at SHEEGOW ACADEMY. Enjoy flexible hours and guide learners around the world.",
  path: "/teach",
});

export default function TeachPage() {
  return (
    <SeoShell>
      <TeachView />
    </SeoShell>
  );
}
