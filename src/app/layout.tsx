import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cookies, headers } from "next/headers";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { DeviceProvider } from "@/lib/device";
import { I18nProvider } from "@/lib/i18n";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  translations,
  type Locale,
} from "@/lib/i18n/translations";
import { CompareTray } from "@/components/sheegow/compare-tray";
import { CookieConsent } from "@/components/sheegow/cookie-consent";
import { NativeShell } from "@/components/sheegow/native-shell";
import { SupportChatWidget } from "@/components/sheegow/support-chat-widget";
import {
  OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  jsonLdScript,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

/** Self-hosted Poppins: builds stay offline and the brand font is unchanged. */
const poppins = localFont({
  src: [
    { path: "../../public/fonts/poppins-latin-300.woff2", weight: "300", style: "normal" },
    { path: "../../public/fonts/poppins-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/poppins-latin-500.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/poppins-latin-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/poppins-latin-700.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/poppins-latin-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
  adjustFontFallback: "Arial",
});

const LOCALE_COOKIE = "sheegow_locale";

/** Only the three supported locales are trusted from the cookie. */
function readLocaleCookie(value: string | undefined): Locale {
  return value === "en" || value === "so" || value === "ar"
    ? value
    : DEFAULT_LOCALE;
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SHEEGOW ACADEMY | Live English Classes",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Live interactive English classes for learners around the world who want to learn English. Speak with a real teacher, practise every lesson, and learn at your pace.",
  keywords: [
    "SHEEGOW ACADEMY",
    "learn English",
    "live English classes",
    "online English course",
    "IELTS preparation",
    "live English teacher",
    "online English school",
  ],
  authors: [{ name: "SHEEGOW ACADEMY" }],
  creator: "SHEEGOW ACADEMY",
  publisher: "SHEEGOW ACADEMY",
  applicationName: "SHEEGOW ACADEMY",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  icons: {
    icon: [
      {
        url: "/favicon.png",
        sizes: "64x64",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-dark.png",
        sizes: "64x64",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "SHEEGOW ACADEMY | Live English Classes",
    description:
      "Learn English through live interactive classes with a real teacher. For learners around the world who want to improve their English.",
    url: "/",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "SHEEGOW ACADEMY | Live English Classes",
    description:
      "Learn English through live interactive classes with a real teacher, wherever you are in the world.",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5, // allow zoom for accessibility
  viewportFit: "cover", // enables env(safe-area-inset-*) on notched devices
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#6366f1" },
    { media: "(prefers-color-scheme: dark)", color: "#4f46e5" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read the per-request nonce set by src/proxy.ts so Next.js can apply it
  // to its own inline scripts and so ours are allowed by the strict CSP.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // G1 / i18n: the locale cookie is the server-side source of truth, so the
  // HTML is rendered in the stored language from the very first byte.
  const cookieStore = await cookies();
  const initialLocale = readLocaleCookie(
    cookieStore.get(LOCALE_COOKIE)?.value,
  );
  const consentValue = cookieStore.get("sheegow_cookie_consent")?.value;
  const initialConsent =
    consentValue === "accepted" || consentValue === "rejected"
      ? consentValue
      : null;

  return (
    <html
      lang={initialLocale}
      dir={LOCALE_META[initialLocale].dir}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={jsonLdScript([
            organizationJsonLd(),
            websiteJsonLd(),
          ])}
        />
        {/* G1 / i18n: keep lang/dir/data-locale in sync with the cookie before
            first paint. The server already rendered in this locale, so there
            is no English flash and no RTL layout flip. CSP requires the nonce. */}
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `try{var m=document.cookie.match(/(?:^|; )sheegow_locale=(en|so|ar)(?:;|$)/);if(m){var l=m[1],d=document.documentElement;d.lang=l;d.setAttribute('dir',l==='ar'?'rtl':'ltr');d.setAttribute('data-locale',l)}}catch(e){}`,
          }}
        />
        {/* PWA / iOS web app capabilities */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="SHEEGOW" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="apple-touch-icon" sizes="512x512" href="/icons/icon-512.png" />
        {/* Service worker registration — CSP-1: nonce is required */}
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})})}`,
          }}
        />
      </head>
      <body
        className={`${poppins.variable} font-sans antialiased bg-background text-foreground`}
      >
        {/* Skip-to-content link for keyboard/screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          {translations[initialLocale]["common.skipToContent"]}
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          nonce={nonce}
        >
          <I18nProvider initialLocale={initialLocale}>
            <DeviceProvider>
              <NativeShell>
                {children}
                <CompareTray />
                <CookieConsent initialConsent={initialConsent} />
                <SupportChatWidget />
                <Toaster />
                <SonnerToaster richColors position="top-right" />
              </NativeShell>
            </DeviceProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
