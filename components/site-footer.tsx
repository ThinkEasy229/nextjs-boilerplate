import Link from "next/link"
import { Clock, Mail, MapPin } from "lucide-react"

import { SiteLogo } from "@/components/brand"
import { SocialLinks } from "@/components/social-links"
import { BUSINESS, formattedAddress, formattedHours } from "@/lib/business"
import { getT } from "@/lib/i18n/get-t"

/**
 * Shared marketing footer used across every public landing page. Carries the
 * business NAP (name / address / contact) and direct links to the Privacy
 * Policy and Terms of Service — both required to be reachable from any page an
 * ad points to for Google Ads approval.
 */

export async function SiteFooter() {
  const { t } = await getT()
  const year = new Date().getFullYear()

  const navLinks = [
    { href: "/free-mockup", label: t("nav.freeMockup") },
    { href: "/work", label: t("nav.work") },
    { href: "/studio", label: t("nav.wrapLab") },
    { href: "/billboards", label: t("nav.billboardLab") },
    { href: "/consultation", label: t("nav.pricing") },
    { href: "/careers", label: t("nav.careers") },
    { href: "/contact", label: t("nav.contact") },
  ]

  const legalLinks = [
    { href: "/legal/privacy-policy", label: t("footer.privacy") },
    { href: "/legal/terms-of-service", label: t("footer.terms") },
    { href: "/legal/refund-cancellation", label: t("footer.refunds") },
    { href: "/legal", label: t("footer.allPolicies") },
  ]

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-4">
            <SiteLogo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground text-pretty">
              {BUSINESS.description}
            </p>
            <ul className="mt-1 flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {formattedAddress()} · {t("footer.serviceArea")}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <a href={`mailto:${BUSINESS.email}`} className="hover:text-foreground">
                  {BUSINESS.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{formattedHours()}</span>
              </li>
            </ul>
            <div className="mt-2 flex flex-col gap-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Follow Think Easy Agency</h2>
              <SocialLinks showLabels />
            </div>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">{t("footer.explore")}</h2>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal" className="flex flex-col gap-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">{t("footer.companyLegal")}</h2>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/sign-in" className="hover:text-foreground">
                  {t("footer.clientStaffSignIn")}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {BUSINESS.legalName}. {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  )
}
