import type { Locale } from "./translations";

/**
 * Plain module (no React, no "use client") so both the i18n provider and
 * non-React helpers such as date/time formatters can read the active locale.
 *
 * On the server it stays at "en"; on the client the provider updates it after
 * hydration, which keeps the first client render identical to the server HTML
 * and then localises dates and relative times for the active locale.
 */
let currentLocale: Locale = "en";

export function getCurrentLocale(): Locale {
  return currentLocale;
}

export function setCurrentLocale(locale: Locale): void {
  currentLocale = locale;
}
