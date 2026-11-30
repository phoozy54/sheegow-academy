"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu, UserRound } from "lucide-react";
import { AuthModal } from "./auth-modal";
import { LogoImage } from "./logo-image";

const PUBLIC_LINKS = [
  { labelKey: "nav.home", href: "/" },
  { labelKey: "nav.about", href: "/about" },
  { labelKey: "nav.contact", href: "/contact" },
];

/** Distraction-free navigation for the public landing page only.
 *  Dashboard, teacher and student routes keep the full app navbar. */
export function PublicNavbar() {
  const {
    user,
    setUser,
    authLoading,
    setAuthLoading,
    mobileMenuOpen,
    setMobileMenuOpen,
    openAuthModal,
  } = useStore();
  const { t } = useI18n();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, [setUser, setAuthLoading]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full border-b pt-safe transition-colors duration-300 ${
          scrolled
            ? "border-border/80 bg-background/95 backdrop-blur-md"
            : "border-transparent bg-background/80 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="shrink-0"
            onClick={() => {
              if (window.location.pathname === "/") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <LogoImage />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {PUBLIC_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#4338CA]/10 text-[#4338CA] dark:bg-indigo-400/15 dark:text-indigo-200"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {t(link.labelKey)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-2 md:flex">
              {authLoading ? (
                <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
              ) : user ? (
                <Button asChild variant="outline" className="rounded-full px-5">
                  <Link href="/dashboard" className="gap-2">
                    <UserRound className="h-4 w-4" strokeWidth={2.2} />
                    {t("nav.dashboard")}
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => openAuthModal("login")}
                    className="gap-2 rounded-full px-4 text-sm font-medium"
                  >
                    <UserRound className="h-4 w-4" strokeWidth={2.2} />
                    {t("nav.login")}
                  </Button>
                  <Button
                    onClick={() => openAuthModal("register")}
                    className="rounded-full bg-[#F59E0B] px-5 text-sm font-bold text-[#2B1A00] shadow-[0_10px_24px_-12px_rgba(245,158,11,0.9)] hover:bg-[#D97706]"
                  >
                    {t("nav.getStarted")}
                  </Button>
                </>
              )}
            </div>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full md:hidden"
                  aria-label={t("nav.openMenu")}
                >
                  <Menu className="h-5 w-5" strokeWidth={2.2} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] max-w-sm p-0">
                <SheetTitle className="px-5 pt-5">
                  <Link href="/">
                    <LogoImage className="origin-left scale-95" />
                  </Link>
                </SheetTitle>

                <nav className="flex flex-col gap-1 px-3 py-5">
                  {PUBLIC_LINKS.map((link) => {
                    const active = pathname === link.href;
                    return (
                      <SheetClose asChild key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                            active
                              ? "bg-[#4338CA]/10 text-[#4338CA] dark:bg-indigo-400/15 dark:text-indigo-200"
                              : "text-foreground hover:bg-muted"
                          }`}
                        >
                          {t(link.labelKey)}
                        </Link>
                      </SheetClose>
                    );
                  })}
                </nav>

                <div className="mx-5 border-t pt-5">
                  {user ? (
                    <SheetClose asChild>
                      <Button asChild className="w-full rounded-full">
                        <Link href="/dashboard">
                          <UserRound className="mr-2 h-4 w-4" />
                          {t("nav.dashboard")}
                        </Link>
                      </Button>
                    </SheetClose>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <SheetClose asChild>
                        <Button
                          variant="outline"
                          className="w-full rounded-full"
                          onClick={() => openAuthModal("login")}
                        >
                          {t("nav.login")}
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button
                          className="w-full rounded-full bg-[#F59E0B] font-bold text-[#2B1A00] hover:bg-[#D97706]"
                          onClick={() => openAuthModal("register")}
                        >
                          {t("nav.getStarted")}
                        </Button>
                      </SheetClose>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <AuthModal />
    </>
  );
}
