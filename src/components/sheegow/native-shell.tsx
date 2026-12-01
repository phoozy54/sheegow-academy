"use client";

import { useEffect, useState, type ReactNode } from "react";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Network, type ConnectionStatus } from "@capacitor/network";
import { StatusBar, Style } from "@capacitor/status-bar";
import type { PluginListenerHandle } from "@capacitor/core";
import { WifiOff, SignalLow, RotateCw } from "lucide-react";
import { useCapacitorPlatform } from "@/lib/capacitor-platform";
import { useT } from "@/lib/i18n";

/** Exactly the origin allowed by capacitor.config.ts `server.allowNavigation`. */
const INTERNAL_ORIGIN = "https://www.sheegowacademy.com";

const EXTERNAL_SCHEMES = new Set(["http:", "https:"]);
const OS_HANDLED_SCHEMES = new Set(["mailto:", "tel:", "sms:"]);

function isSlowConnection(status: ConnectionStatus | null): boolean {
  if (!status?.connected) return false;
  const type = status.connectionType.toLowerCase();
  return type === "cellular" || /2g|3g|slow/.test(type);
}

/**
 * Native-only behaviour that cannot live in a web component:
 *
 * - Android back gesture: close an open dialog, else go back, else exit.
 * - Network banners from Capacitor's real connection status.
 * - External links in the OS browser, never inside the allow-listed WebView.
 * - Status bar configured for edge-to-edge-safe layout.
 *
 * On the web this renders children unchanged, so the working site is untouched.
 */
export function NativeShell({ children }: { children: ReactNode }) {
  const { platform, isNative, isAndroid } = useCapacitorPlatform();
  const t = useT();
  const [network, setNetwork] = useState<ConnectionStatus | null>(null);

  useEffect(() => {
    if (!isNative) return;
    const root = document.documentElement;
    root.dataset.native = "true";
    root.dataset.nativePlatform = platform;
    return () => {
      delete root.dataset.native;
      delete root.dataset.nativePlatform;
    };
  }, [isNative, platform]);

  useEffect(() => {
    if (!isNative) return;

    let cancelled = false;
    let listener: PluginListenerHandle | undefined;

    void Network.getStatus()
      .then((status) => {
        if (!cancelled) setNetwork(status);
      })
      .catch(() => {
        /* Network plugin unavailable: leave banners hidden. */
      });

    void Network.addListener("networkStatusChange", (status) => {
      if (!cancelled) setNetwork(status);
    })
      .then((handle) => {
        if (cancelled) void handle.remove();
        else listener = handle;
      })
      .catch(() => {
        /* Network plugin unavailable: leave banners hidden. */
      });

    return () => {
      cancelled = true;
      if (listener) void listener.remove();
    };
  }, [isNative]);

  useEffect(() => {
    if (!isAndroid) return;

    let cancelled = false;
    let listener: PluginListenerHandle | undefined;

    void App.addListener("backButton", () => {
      const dialog = document.querySelector<HTMLElement>(
        '[role="dialog"][aria-modal="true"], dialog[open], [data-native-back-dismiss]',
      );

      if (dialog) {
        const dismiss = dialog.querySelector<HTMLElement>(
          "[data-native-back-dismiss]",
        );
        if (dismiss) {
          dismiss.click();
          return;
        }
        window.history.back();
        return;
      }

      if (window.history.length > 1 && window.location.pathname !== "/") {
        window.history.back();
        return;
      }

      void App.exitApp().catch(() => {
        /* Exit is unavailable outside a real Android runtime. */
      });
    })
      .then((handle) => {
        if (cancelled) void handle.remove();
        else listener = handle;
      })
      .catch(() => {
        /* Back plugin unavailable: Capacitor's fallback stays disabled. */
      });

    return () => {
      cancelled = true;
      if (listener) void listener.remove();
    };
  }, [isAndroid]);

  useEffect(() => {
    if (!isNative) return;

    let cancelled = false;
    let listener: PluginListenerHandle | undefined;

    void App.addListener("appUrlOpen", (event) => {
      if (cancelled || !event.url) return;
      try {
        const url = new URL(event.url);
        if (
          url.protocol === "sheegowacademy:" ||
          url.origin === INTERNAL_ORIGIN ||
          url.hostname === "sheegowacademy.com"
        ) {
          const path = url.pathname + url.search + url.hash;
          if (path && path !== window.location.pathname) {
            window.location.href = path;
          }
        }
      } catch {
        /* Ignore malformed deep link URLs */
      }
    })
      .then((handle) => {
        if (cancelled) void handle.remove();
        else listener = handle;
      })
      .catch(() => {
        /* App plugin unavailable */
      });

    return () => {
      cancelled = true;
      if (listener) void listener.remove();
    };
  }, [isNative]);

  useEffect(() => {
    if (!isNative) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const anchor = event.target.closest("a[href]");
      if (!anchor) return;

      const raw = anchor.getAttribute("href");
      if (!raw || raw.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(raw, window.location.href);
      } catch {
        return;
      }

      if (OS_HANDLED_SCHEMES.has(url.protocol)) {
        event.preventDefault();
        window.location.href = url.href;
        return;
      }

      if (!EXTERNAL_SCHEMES.has(url.protocol)) return;
      if (url.origin === INTERNAL_ORIGIN) return;

      // The WebView allow-list contains only INTERNAL_ORIGIN. Everything else
      // must be handed to the OS browser, including the apex domain.
      event.preventDefault();
      void Browser.open({
        url: url.toString(),
        presentationStyle: "popover",
      }).catch(() => {
        /* User cancelled or no browser available; stay inside the app. */
      });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [isNative]);

  useEffect(() => {
    if (!isAndroid) return;
    const isDark = document.documentElement.classList.contains("dark");
    void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => undefined);
    void StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => undefined);
    void StatusBar.setBackgroundColor({ color: isDark ? "#0f172a" : "#ffffff" }).catch(() => undefined);
  }, [isAndroid]);

  if (!isNative) return <>{children}</>;

  const offline = network !== null && !network.connected;
  const slow = !offline && isSlowConnection(network);

  return (
    <div className="flex min-h-screen flex-col">
      {offline ? (
        <div className="sticky top-0 z-[80] px-safe pt-safe">
          <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-b-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white shadow-lg sm:text-sm">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1">
              <strong className="font-semibold">{t("native.offline.title")}</strong>{" "}
              {t("native.offline.body")}
            </span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/15 px-2 py-1 font-semibold"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden />
              {t("native.retry")}
            </button>
          </div>
        </div>
      ) : null}

      {slow ? (
        <div className="sticky top-0 z-[80] px-safe pt-safe">
          <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-b-xl bg-amber-400 px-4 py-2 text-xs font-medium text-amber-950 shadow-lg sm:text-sm">
            <SignalLow className="h-4 w-4 shrink-0" aria-hidden />
            <span>
              <strong className="font-semibold">{t("native.weak.title")}</strong>{" "}
              {t("native.weak.body")}
            </span>
          </div>
        </div>
      ) : null}

      {children}
    </div>
  );
}
