import "server-only"

import { cookies, headers } from "next/headers"

import { DEFAULT_LOCALE, LOCALE_COOKIE, detectLocaleFromHeader, isLocale, type Locale } from "./config"

/**
 * Resolves the active locale for the current request. Order of precedence:
 *   1. An explicit choice saved in the locale cookie (manual toggle).
 *   2. The browser's Accept-Language header (auto-detect on first visit).
 *   3. The default locale (English).
 *
 * This runs per-request in Server Components, so it never needs the Clerk
 * middleware to be involved — keeping auth routing untouched.
 */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies()
  const saved = cookieStore.get(LOCALE_COOKIE)?.value
  if (saved && isLocale(saved)) return saved

  const headerStore = await headers()
  const accept = headerStore.get("accept-language")
  return detectLocaleFromHeader(accept)
}
