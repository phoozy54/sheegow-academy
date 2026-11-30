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
    errorPath: "/offline.html",
  },

  plugins: {
    App: {
      // NativeShell owns the back gesture (history first, exit on root).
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
