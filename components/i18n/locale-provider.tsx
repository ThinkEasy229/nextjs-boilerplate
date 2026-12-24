"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"

import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, type Locale } from "@/lib/i18n/config"
import { createTranslator, type Translator } from "@/lib/i18n/translate"

interface LocaleContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  t: Translator
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

/**
 * Wraps the app with the current locale (resolved on the server and passed in)
 * and exposes a translator plus a setter that persists the choice in a cookie
 * and refreshes so every Server Component re-renders in the new language.
 */
export function LocaleProvider({ initialLocale, children }: { initialLocale: Locale; children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`
    document.documentElement.lang = next
    // Full reload so server components pick up the cookie on their next render.
    window.location.reload()
  }, [])

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, t: createTranslator(locale) }),
    [locale, setLocale],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

/** Client-side translation hook. Falls back to English if used outside a provider. */
export function useTranslation(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    return { locale: DEFAULT_LOCALE, setLocale: () => {}, t: createTranslator(DEFAULT_LOCALE) }
  }
  return ctx
}
