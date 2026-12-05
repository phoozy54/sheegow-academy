"use client";

import Image from "next/image";
import Link from "next/link";
import { Apple, Download, Play, Smartphone } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useCapacitorPlatform } from "@/lib/capacitor-platform";
import { Button } from "@/components/ui/button";

/**
 * Landing-page invitation to install the app.
 *
 * Google Play and the App Store are not live yet, so the only real download is
 * the signed APK. The store marks are shown as "coming soon" rather than fake
 * badge images, and the whole band is hidden inside the installed app itself.
 */
export function HomeAppSection() {
  const t = useT();
  const { isNative } = useCapacitorPlatform();

  if (isNative) return null;

  return (
    <section id="download-app" className="scroll-mt-24 bg-white py-16 dark:bg-[#0B1220] sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4338CA] via-[#4F46E5] to-[#7C3AED] p-8 shadow-[0_30px_80px_-30px_rgba(79,70,229,0.55)] sm:p-12 lg:p-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#F59E0B]/20 blur-3xl"
          />

          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 ring-1 ring-inset ring-white/15">
                <Smartphone className="h-3.5 w-3.5" />
                {t("home.app.eyebrow")}
              </span>

              <h2 className="mt-5 max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                {t("home.app.title")}
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100/90 sm:text-base">
                {t("home.app.body")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-white px-7 text-sm font-bold text-[#312E81] shadow-lg shadow-indigo-900/30 hover:bg-indigo-50"
                >
                  <Link href="/download">
                    <Download className="mr-2 h-4 w-4" />
                    {t("home.app.cta")}
                  </Link>
                </Button>
                <span className="text-xs font-medium text-white/70">
                  {t("home.app.meta")}
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {[
                  { icon: Play, label: t("home.app.play") },
                  { icon: Apple, label: t("home.app.appstore") },
                ].map((store) => (
                  <div
                    key={store.label}
                    className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm"
                  >
                    <store.icon className="h-5 w-5 text-white/90" aria-hidden />
                    <div className="leading-tight">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/55">
                        {t("home.app.soon")}
                      </p>
                      <p className="text-sm font-semibold text-white">
                        {store.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-[230px] sm:w-[270px]">
              <div
                aria-hidden
                className="absolute -inset-8 rounded-[3rem] bg-white/15 blur-2xl"
              />
              <div className="relative -rotate-3 rounded-[2.2rem] border border-white/25 bg-[#0B1020] p-2 shadow-2xl shadow-indigo-950/50 transition-transform duration-500 hover:rotate-0">
                <div className="overflow-hidden rounded-[1.7rem] bg-white">
                  <Image
                    src="/images/app-preview.webp"
                    alt={t("home.app.title")}
                    width={720}
                    height={1280}
                    className="h-auto w-full"
                    sizes="(max-width: 640px) 230px, 270px"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
