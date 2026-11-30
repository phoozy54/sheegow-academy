import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, Mail, ShieldCheck } from "lucide-react";

export const metadata: Metadata = pageMeta({
  title: "Purchases in the Android app",
  description:
    "Course enrollment and payments are handled outside the Sheegow Academy Android app. Sign in to open courses you already own.",
  path: "/app-purchase-info",
});

/**
 * Shown inside the Android shell when a student reaches a checkout URL.
 *
 * The app is consumption-only: it never sells digital content or collects card
 * details. Students who already enrolled on the website sign in and open their
 * courses; new enrollment is arranged with the academy directly.
 */
export default function AppPurchaseInfoPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col justify-center px-4 py-16 sm:px-6">
      <Card className="p-8 sm:p-10">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
          <ShieldCheck className="h-7 w-7" />
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Purchases are handled outside the app
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The Sheegow Academy Android app is for attending classes and opening the
          courses you already own. Course enrollment and payments are completed
          through Sheegow Academy directly.
        </p>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          If you already have an account, sign in to open your courses. If you are
          new, contact the academy and the team will help you enroll.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="gap-2">
            <Link href="/my-courses">
              <BookOpen className="h-4 w-4" /> My courses
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/contact">
              <Mail className="h-4 w-4" /> Contact Sheegow Academy
            </Link>
          </Button>
        </div>

        <p className="mt-6 text-xs leading-5 text-muted-foreground">
          Never enter card details inside the app. The app does not process
          payments and does not store card information.
        </p>
      </Card>
    </div>
  );
}
