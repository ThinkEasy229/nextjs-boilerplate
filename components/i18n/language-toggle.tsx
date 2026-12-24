"use client"

import { Languages } from "lucide-react"

import { LOCALES, LOCALE_LABELS, LOCALE_SHORT, type Locale } from "@/lib/i18n/config"
import { useTranslation } from "@/components/i18n/locale-provider"
import { cn } from "@/lib/utils"

/**
 * Compact EN/ES segmented toggle. Persists the choice via the provider (cookie
 * + reload) so the whole site — server and client rendered — switches language.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useTranslation()

  return (
    <div
      role="group"
      aria-label={t("lang.switchTo")}
      className={cn("inline-flex items-center gap-1 rounded-full border border-border bg-card p-0.5", className)}
    >
      <Languages className="ml-1.5 size-3.5 text-muted-foreground" aria-hidden="true" />
      {LOCALES.map((code: Locale) => {
        const active = code === locale
        return (
          <button
            key={code}
            type="button"
            onClick={() => !active && setLocale(code)}
            aria-pressed={active}
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-semibold uppercase transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {LOCALE_SHORT[code]}
            <span className="sr-only">{LOCALE_LABELS[code]}</span>
          </button>
        )
      })}
    </div>
  )
}
