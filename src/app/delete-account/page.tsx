import type { Metadata } from "next";
import { DeleteAccountContent } from "@/components/sheegow/delete-account-content";
import { SeoShell } from "@/components/sheegow/seo/seo-shell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Delete your account | SHEEGOW ACADEMY",
  description:
    "How to delete your SHEEGOW ACADEMY account and the personal data associated with it.",
  path: "/delete-account",
});

export default function DeleteAccountPage() {
  return (
    <SeoShell>
      <DeleteAccountContent />
    </SeoShell>
  );
}
