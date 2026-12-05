"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";
import { trackConversion } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Award, Mic, UserRoundCheck } from "lucide-react";
import { Testimonials } from "@/components/sheegow/testimonials";
import { LiveClassGuide } from "@/components/sheegow/live-class-guide";
import { HomeAppSection } from "@/components/sheegow/views/home-app-section";

/** Canonical courses URL — the local /courses route needs a live database. */
const COURSES_URL = "https://www.sheegowacademy.com/courses";

const FEATURES = [
  {
    icon: Mic,
    titleKey: "home.proofSpeaking",
    descKey: "home.proofSpeakingDetail",
    accent: "border-t-[#4338CA] text-[#4338CA]",
    wash: "bg-[#4338CA]/[0.045]",
  },
  {
    icon: UserRoundCheck,
    titleKey: "home.proofFeedback",
    descKey: "home.proofFeedbackDetail",
    accent: "border-t-[#F59E0B] text-[#B45309]",
    wash: "bg-[#F59E0B]/[0.07]",
  },
  {
    icon: Award,
    titleKey: "home.proofCertificate",
    descKey: "home.proofCertificateDetail",
    accent: "border-t-[#0F766E] text-[#0F766E]",
    wash: "bg-[#0F766E]/[0.05]",
  },
] as const;

const STEPS = [
  { titleKey: "home.step1Title", descKey: "home.step1Desc" },
  { titleKey: "home.step2Title", descKey: "home.step2Desc" },
  { titleKey: "home.step3Title", descKey: "home.step3Desc" },
] as const;

/** Public landing page: one hero, three reasons, three steps, one last invitation.
 *  Dashboard and teacher tools live behind login, not in this public shell. */
export function HomeView() {
  const t = useT();

  return (
    <div>
      {/* ─── HERO ──────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#F7F7FB] dark:bg-[#0B1220]">
        <div className="hero-mesh absolute inset-0 opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 md:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="border-l-4 border-[#F59E0B] pl-5 sm:pl-7">
              <h1 className="max-w-2xl text-[2.6rem] font-extrabold leading-[1.07] tracking-[-0.035em] text-[#101828] sm:text-5xl lg:text-[3.65rem] dark:text-white">
                {t("home.heroTitle1")}{" "}
                <span className="text-[#4338CA] decoration-[#F59E0B] decoration-4 underline-offset-8 dark:text-indigo-300">
                  {t("home.heroTitleHighlight")}
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-[15px] leading-7 text-[#475467] sm:text-base dark:text-slate-300">
                {t("home.heroDesc")}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-[#F59E0B] px-7 text-[15px] font-bold text-[#2B1A00] shadow-[0_18px_32px_-16px_rgba(245,158,11,0.95)] hover:bg-[#D97706]"
                >
                  <Link
                    href={COURSES_URL}
                    onClick={() => trackConversion("hero_explore_courses")}
                  >
                    {t("home.exploreLiveCourses")}
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-full border-[#101828]/15 bg-white/70 px-7 text-[15px] font-semibold text-[#101828] hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-white"
                >
                  <Link
                    href="#how-it-works"
                    onClick={() => trackConversion("hero_how_it_works")}
                  >
                    {t("home.seeHowItWorks")}
                  </Link>
                </Button>
              </div>

              <p className="mt-7 text-sm font-medium text-[#667085] dark:text-slate-400">
                {t("home.smallGroup")} · {t("home.proofFeedback")}
              </p>
            </div>

            {/* Hero image + live-class overlay */}
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2.25rem] bg-[#4338CA]/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-[0_30px_60px_-30px_rgba(16,24,40,0.45)] dark:border-white/10 dark:bg-[#101A32]">
                <img
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  src="/images/hero.webp"
                  alt={t("home.heroImageAlt")}
                  width={1344}
                  height={768}
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-lg backdrop-blur dark:border-white/10 dark:bg-[#101A32]/95">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F59E0B]/15">
                      <span className="h-2.5 w-2.5 animate-live-pulse rounded-full bg-[#EF4444]" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#101828] dark:text-white">
                        {t("home.englishConversation")}
                      </p>
                      <p className="text-xs text-[#667085] dark:text-slate-400">
                        {t("home.liveWithSheegow")}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#4338CA]/10 px-3 py-1 text-xs font-bold text-[#4338CA] dark:text-indigo-200">
                    {t("home.smallGroup")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── THREE REASONS ─────────────────────────── */}
      <section id="features" className="scroll-mt-24 bg-white py-16 dark:bg-[#0B1220] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[#4338CA] dark:text-indigo-300">
              {t("home.featuresEyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#101828] sm:text-4xl dark:text-white">
              {t("home.featuresTitle")}
            </h2>
            <p className="mt-4 leading-7 text-[#475467] dark:text-slate-300">
              {t("home.featuresDesc")}
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.titleKey}
                  className={`rounded-[1.25rem] border border-t-4 border-border/70 bg-white p-6 shadow-[0_22px_45px_-32px_rgba(16,24,40,0.5)] ${feature.accent} ${feature.wash} dark:bg-[#101A32] dark:shadow-none`}
                >
                  <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:bg-white/10">
                    <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold text-[#101828] dark:text-white">
                    {t(feature.titleKey)}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#475467] dark:text-slate-300">
                    {t(feature.descKey)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ──────────────────────────── */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-border/60 bg-[#F7F7FB] py-16 dark:bg-[#0E1628] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[#4338CA] dark:text-indigo-300">
              {t("home.howItWorksEyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#101828] sm:text-4xl dark:text-white">
              {t("home.howItWorksTitle")}
            </h2>
            <p className="mt-4 leading-7 text-[#475467] dark:text-slate-300">
              {t("home.howItWorksDesc")}
            </p>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.titleKey} className="relative pl-14">
                <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-[#4338CA]/20 bg-white text-sm font-extrabold text-[#4338CA] dark:bg-white/5 dark:text-indigo-200">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-bold text-[#101828] dark:text-white">
                  {t(step.titleKey)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#475467] dark:text-slate-300">
                  {t(step.descKey)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── TESTIMONIALS ──────────────────────────── */}
      <Testimonials />

      {/* ─── LIVE CLASS GUIDE & REQUIREMENTS ────────── */}
      <LiveClassGuide />

      {/* ─── APP DOWNLOAD ──────────────────────────── */}
      <HomeAppSection />

      {/* ─── FINAL INVITATION ──────────────────────── */}
      <section className="bg-[#101828] py-14 dark:bg-[#070B14]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="max-w-2xl text-lg font-semibold leading-8 text-white">
            {t("home.trialText")}
          </p>
          <Button
            asChild
            size="lg"
            className="h-12 shrink-0 rounded-full bg-[#F59E0B] px-7 font-bold text-[#2B1A00] hover:bg-[#D97706]"
          >
            <Link
              href="/contact"
              onClick={() => trackConversion("trial_enquiry")}
            >
              {t("home.askFreeTrial")}
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
