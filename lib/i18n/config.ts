/**
 * Locale configuration for the bilingual (English / Spanish) site.
 *
 * The site uses a cookie-based locale (no URL prefix) so every existing route
 * keeps working unchanged. The active locale is resolved server-side from the
 * `locale` cookie, falling back to the visitor's `Accept-Language` header, then
 * to English. A manual toggle (LanguageSwitcher) persists the choice by setting
 * the cookie via a server action.
 */

export const LOCALES = ["en", "es"] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "en"

/** Cookie that stores the visitor's explicit language choice (1 year). */
export const LOCALE_COOKIE = "locale"
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  es: "Español",
}

/** Short code shown inside the compact header toggle. */
export const LOCALE_SHORT: Record<Locale, string> = {
  en: "EN",
  es: "ES",
}

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "es"
}

/**
 * Picks the best supported locale from an `Accept-Language` header value.
 * Returns `es` when Spanish is the highest-weighted supported match, else `en`.
 */
export function detectLocaleFromHeader(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE

  const parsed = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";")
      const qParam = params.find((p) => p.trim().startsWith("q="))
      const q = qParam ? Number.parseFloat(qParam.split("=")[1]) : 1
      return { lang: tag.toLowerCase(), q: Number.isFinite(q) ? q : 1 }
    })
    .sort((a, b) => b.q - a.q)

  for (const { lang } of parsed) {
    if (lang.startsWith("es")) return "es"
    if (lang.startsWith("en")) return "en"
  }
  return DEFAULT_LOCALE
}
