"use client"

import { Menu, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { LanguageToggle } from "@/components/i18n/language-toggle"
import { useTranslation } from "@/components/i18n/locale-provider"

interface NavLink {
  href: string
  label: string
}

/**
 * Mobile navigation for the site header. The desktop nav is hidden below md,
 * so without this, phone visitors have no way to reach any page. Renders a
 * hamburger toggle and an accessible slide-down panel of the same links.
 */
export function MobileNav({
  publicLinks,
  workspaceLinks = [],
}: {
  publicLinks: NavLink[]
  workspaceLinks?: NavLink[]
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { t } = useTranslation()

  // Close the menu whenever the route changes.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Close on Escape and lock body scroll while the menu is open.
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
        className="inline-flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-secondary"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
      </button>

      {open && (
        <div className="fixed inset-0 top-16 z-40">
          {/* Backdrop */}
          <button
            type="button"
            aria-label={t("nav.closeMenu")}
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />
          {/* Panel */}
          <nav
            id="mobile-nav-panel"
            className="relative max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-background px-4 py-4 shadow-lg"
          >
            <div className="mb-3 flex items-center justify-between rounded-md bg-secondary/50 px-3 py-2">
              <span className="text-sm font-medium text-muted-foreground">{t("lang.label")}</span>
              <LanguageToggle />
            </div>

            <ul className="flex flex-col gap-1">
              {publicLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {workspaceLinks.length > 0 && (
              <div className="mt-4 border-t border-border pt-4">
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("nav.workspace")}
                </p>
                <ul className="flex flex-col gap-1">
                  {workspaceLinks.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="block rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  )
}
