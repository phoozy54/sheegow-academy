/**
 * Android shell detection.
 *
 * The Capacitor app appends `SheegowAcademyAndroid` to every request's
 * User-Agent (`appendUserAgent` in capacitor.config.ts). We use that marker to
 * make the Android experience consumption-only: the app can open courses the
 * student already owns, but it must not sell digital content inside the app
 * (Google Play Payments policy) and must not collect card details in a WebView.
 */
export const ANDROID_APP_USER_AGENT = "SheegowAcademyAndroid";

export function isAndroidAppUserAgent(ua: string | null | undefined): boolean {
  return typeof ua === "string" && ua.includes(ANDROID_APP_USER_AGENT);
}

export function isAndroidAppClient(): boolean {
  return typeof navigator !== "undefined" && isAndroidAppUserAgent(navigator.userAgent);
}
