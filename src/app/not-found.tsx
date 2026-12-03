import Link from "next/link";
import { SeoShell } from "@/components/sheegow/seo/seo-shell";
import { Button } from "@/components/ui/button";
import { ArrowRight, Home, MessageSquare } from "lucide-react";

export default function NotFound() {
  return (
    <SeoShell>
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 shadow-xl shadow-indigo-500/10">
          <span className="text-3xl font-extrabold">404</span>
        </div>
        <h1 className="mb-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Page not found
        </h1>
        <p className="mb-8 max-w-md text-sm text-muted-foreground sm:text-base">
          The page you are looking for might have been moved, renamed, or does not exist. Let&apos;s get you back on track with live English learning.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild className="gap-2 bg-indigo-600 hover:bg-indigo-700">
            <Link href="/">
              <Home className="h-4 w-4" /> Go to Homepage
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/courses">
              Explore Courses <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/contact">
              <MessageSquare className="h-4 w-4" /> Contact via WhatsApp
            </Link>
          </Button>
        </div>
      </div>
    </SeoShell>
  );
}
