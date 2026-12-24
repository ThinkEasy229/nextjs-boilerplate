import { getMessages } from "./messages"
import { DEFAULT_LOCALE, type Locale } from "./config"

export type Translator = (key: string, vars?: Record<string, string | number>) => string

/**
 * Builds a translator function for a locale. Looks up a flat, namespaced key
 * (e.g. "nav.careers") in the locale's dictionary, falls back to English, then
 * to the key itself so a missing string is visible but never crashes. Supports
 * simple {placeholder} interpolation.
 */
export function createTranslator(locale: Locale): Translator {
  const dict = getMessages(locale)
  const fallback = getMessages(DEFAULT_LOCALE)

  return (key, vars) => {
    let value = dict[key] ?? fallback[key] ?? key
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.replace(new RegExp(`\\{${name}\\}`, "g"), String(replacement))
      }
    }
    return value
  }
}
