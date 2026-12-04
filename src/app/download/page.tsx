import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, ShieldCheck, Smartphone, WifiOff } from "lucide-react";

export const metadata: Metadata = pageMeta({
  title: "Download the Android app",
  description:
    "Install the Sheegow Academy Android app: live classes, chat and the courses you already own. Direct APK download, Android 7 and newer.",
  path: "/download",
});

const APK_PATH = "/download/sheegow-academy-1.0.1.apk";

/**
 * Temporary distribution page while the Play Store listing is pending.
 *
 * The APK is the same signed release bundle Google Play will receive, so a
 * student who installs it today keeps their account, courses and live classes.
 */
export default function DownloadPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
        <Smartphone className="h-7 w-7" />
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Get the Sheegow Academy app
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        The same signed app that is going to Google Play. Live classes, chat, your
        courses and certificates — one Android app, no browser needed.
      </p>

      <Card className="mt-8 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Version 1.0.1 · 1.1 MB
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Android 7.0 and newer · camera and microphone for live classes
            </p>
          </div>
          <Button asChild size="lg" className="gap-2">
            <a href={APK_PATH} download>
              <Download className="h-4 w-4" /> Download APK
            </a>
          </Button>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center">
          <img
            src="/download-qr.png"
            alt="QR code for www.sheegowacademy.com/download"
            width={132}
            height={132}
            className="rounded-lg border bg-white p-1"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            Scan with an Android phone to open this page. Joining from a computer?
            Send the link to your phone and tap the button there.
          </p>
        </div>
      </Card>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "1. Download",
            body: "Tap Download APK. If your browser warns about the file type, choose “Download anyway”.",
          },
          {
            title: "2. Allow the install",
            body: "Android asks once to allow installs from this browser: open Settings and enable it for the browser you used.",
          },
          {
            title: "3. Sign in",
            body: "Open the app and sign in with the same account you use on the website. Your courses appear immediately.",
          },
        ].map((step) => (
          <Card key={step.title} className="p-5">
            <p className="text-sm font-bold text-foreground">{step.title}</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{step.body}</p>
          </Card>
        ))}
      </div>

      <div className="mt-10 space-y-6">
        <section lang="so">
          <h2 className="text-lg font-bold text-foreground">
            Soo dejinta app-ka (Somali)
          </h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            <li>Taabo “Download APK”.</li>
            <li>
              Haddii Android uu weydiiyo ogolaansho, fur Settings oo u ogolow
              browser-kaaga inuu rakibo app-yada.
            </li>
            <li>Fur app-ka oo gal isla account-kaaga website-ka.</li>
          </ol>
        </section>

        <section lang="ar" dir="rtl">
          <h2 className="text-lg font-bold text-foreground">تنزيل التطبيق (العربية)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            <li>اضغط على “Download APK”.</li>
            <li>
              إذا طلب أندرويد الإذن، افتح الإعدادات واسمح للمتصفح بتثبيت التطبيقات.
            </li>
            <li>افتح التطبيق وسجّل الدخول بنفس الحساب.</li>
          </ol>
        </section>
      </div>

      <div className="mt-10 flex flex-col gap-3 rounded-xl border bg-muted/40 p-5 text-xs leading-5 text-muted-foreground">
        <p className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          This is the exact signed release that goes to Google Play. Installing it
          now does not change your account, and the Play version will replace it
          without losing data.
        </p>
        <p className="flex items-start gap-2">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          Updates arrive by re-downloading from this page until the Play Store
          listing is live.
        </p>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Need help? <Link href="/contact" className="font-semibold text-indigo-600 hover:underline">Contact us</Link> or message us on WhatsApp.
      </p>
    </div>
  );
}
