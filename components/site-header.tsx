import Link from "next/link"
import { AuthControls } from "@/components/auth-controls"
import { SiteLogo } from "@/components/brand"
import { LanguageToggle } from "@/components/i18n/language-toggle"
import { MobileNav } from "@/components/mobile-nav"
import { getSessionUser } from "@/lib/auth"
import { getT } from "@/lib/i18n/get-t"
import { canManageHr, canManageSales, isEmployeeRole, isOwnerRole, ROLE_LABELS } from "@/lib/roles"

interface NavLink {
  href: string
  label: string
}

export async function SiteHeader() {
  const user = await getSessionUser()
  const { t } = await getT()

  // Public marketing nav — this is all the general public ever sees up top.
  const publicLinks: NavLink[] = [
    { href: "/free-mockup", label: t("nav.freeMockup") },
    { href: "/work", label: t("nav.work") },
    { href: "/studio", label: t("nav.wrapLab") },
    { href: "/billboards", label: t("nav.billboardLab") },
    { href: "/consultation", label: t("nav.pricing") },
    { href: "/careers", label: t("nav.careers") },
    { href: "/contact", label: t("nav.contact") },
  ]

  // Internal tools live in a separate workspace bar that only renders for
  // signed-in staff/applicants, so none of the business is exposed publicly.
  const workspaceLinks: NavLink[] = []
  if (user) {
    // Every signed-in employee gets their portal, training, and time off.
    if (isEmployeeRole(user.role)) {
      workspaceLinks.push({ href: "/portal", label: "My portal" })
      workspaceLinks.push({ href: "/training", label: "Training" })
      workspaceLinks.push({ href: "/time-off", label: "Time off" })
      workspaceLinks.push({ href: "/ops/time-clock", label: "Time clock" })
      workspaceLinks.push({ href: "/ops/route", label: "Live route" })
    }
    if (user.role === "applicant") workspaceLinks.push({ href: "/dashboard", label: "My application" })
    if (user.role === "driver") {
      workspaceLinks.push({ href: "/driver", label: "Driver documents" })
      workspaceLinks.push({ href: "/ops/route", label: "Live route" })
    }
    if (user.role === "client") workspaceLinks.push({ href: "/client", label: "Client portal" })
    if (user.role === "recruiter") workspaceLinks.push({ href: "/recruiter", label: "Recruiter queue" })
    if (user.role === "design") workspaceLinks.push({ href: "/design", label: "Design queue" })
    // Campaign operations console + mileage tracking for the sales team.
    if (canManageSales(user.role)) {
      workspaceLinks.push({ href: "/ops/campaigns", label: "Campaigns" })
      workspaceLinks.push({ href: "/ops/tracking", label: "Campaign tracking" })
      workspaceLinks.push({ href: "/ops/support", label: "Support" })
      workspaceLinks.push({ href: "/ops/prospects", label: "Prospects" })
    }
    // Client pitch deck holds live pricing — HR Admin and Owner only.
    if (canManageHr(user.role)) {
      workspaceLinks.push({ href: "/presentation", label: "Pitch deck" })
    }
    if (canManageHr(user.role)) {
      workspaceLinks.push({ href: "/hr", label: "HR admin" })
      workspaceLinks.push({ href: "/recruiter", label: "Review queue" })
      workspaceLinks.push({ href: "/design", label: "Design queue" })
      workspaceLinks.push({ href: "/leads", label: "Leads" })
    }
    // Owner-only control center for things HR cannot handle.
    if (isOwnerRole(user.role)) {
      workspaceLinks.push({ href: "/owner", label: "Owner" })
    }
    // Copy-paste + one-click email sequences: sales, recruiting, and HR onboarding.
    if (canManageSales(user.role) || canManageHr(user.role) || user.role === "recruiter") {
      workspaceLinks.push({ href: "/ops/emails", label: "Email sequences" })
    }
    if (canManageSales(user.role) || user.role === "design") {
      workspaceLinks.push({ href: "/reviews", label: "Reviews" })
      workspaceLinks.push({ href: "/marketing", label: "Marketing" })
    }
  }

  const showWorkspaceBar = Boolean(user) && workspaceLinks.length > 0

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <Link
        href="/apply"
        className="block bg-accent text-accent-foreground transition-opacity hover:opacity-90"
      >
        <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs font-semibold sm:text-sm">
          <span aria-hidden="true">🇺🇸 </span>
          {t("promo.veterans")} <span className="underline underline-offset-2">{t("promo.veteransTail")}</span>
        </p>
      </Link>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <SiteLogo />
          <nav className="hidden items-center gap-1 lg:flex">
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle className="hidden sm:inline-flex" />
          <AuthControls roleLabel={user ? ROLE_LABELS[user.role] : undefined} />
          <MobileNav publicLinks={publicLinks} workspaceLinks={workspaceLinks} />
        </div>
      </div>

      {/* Internal workspace bar — private to signed-in staff, hidden from the public. */}
      {showWorkspaceBar && (
        <div className="hidden border-t border-border bg-secondary/40 lg:block">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 sm:px-6">
            <span className="shrink-0 py-2 pr-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("nav.workspace")}
            </span>
            <nav className="flex items-center gap-1 overflow-x-auto py-1.5">
              {workspaceLinks.map((link) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  className="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
