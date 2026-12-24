import "server-only"

import { getLocale } from "./server"
import { createTranslator, type Translator } from "./translate"
import type { Locale } from "./config"

/**
 * Server-side translator. Resolves the active locale for the request and
 * returns both the locale and a `t()` function for use in Server Components.
 */
export async function getT(): Promise<{ locale: Locale; t: Translator }> {
  const locale = await getLocale()
  return { locale, t: createTranslator(locale) }
}
