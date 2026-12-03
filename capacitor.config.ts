/// <reference types="@capacitor/app" />

import type { CapacitorConfig } from "@capacitor/cli";

const CANONICAL_ORIGIN = "https://www.sheegowacademy.com";

/**
 * Production shell for the Sheegow Academy Android app.
 *
 * `server.url` is deliberately pinned to the canonical HTTPS origin so the app
 * and the website share one deployment, one session and one source of truth.
 * No other origin may navigate inside the WebView; even the apex domain and
 * every external link are handed to the OS browser by NativeShell.
 */
const config: CapacitorConfig = {
  appId: "com.sheegowacademy.app",
  appName: "Sheegow Academy",
  webDir: "android-web",
  loggingBehavior: "none",
  appendUserAgent: " SheegowAcademyAndroid",

  server: {
    url: CANONICAL_ORIGIN,
    cleartext: false,
    allowNavigation: [CANONICAL_ORIGIN],
    // Served from `webDir` only if the remote origin cannot be reached.
    // Capacitor builds the offline URL as `${scheme}://${host}/${errorPath}`,
    // so a leading slash produces `https://localhost//offline.html`, which the
    // local server answers with an HTTP error instead of the offline page.
    errorPath: "offline.html",
  },

  plugins: {
    App: {
      // MainActivity owns the Android back gesture end to end (dialog, history,
      // exit), so Capacitor's own handler stays off to avoid two owners.
      disableBackButtonHandler: true,
    },
  },

  android: {
    allowMixedContent: false,
    captureInput: false,
    webContentsDebuggingEnabled: false,
    minWebViewVersion: 60,
  },
};

export default config;
