import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff, STAFF_ROLE_LABELS, can } from "@/lib/hiring/staff"
import { LANES } from "@/lib/hiring/config"

export const metadata: Metadata = {
  title: "Applications — Staff | Think Easy Agency",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export const dynamic = "force-dynamic"

export default async function HiringAdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff()
  const links = [
    { href: "/admin/applications", label: "Applications" },
    { href: "/admin/applications/rates", label: "Rate cards" },
    ...(can.manageStaff(staff) ? [{ href: "/admin/applications/staff", label: "Staff access" }] : []),
  ]
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-6">
            <p className="text-lg font-black tracking-tight text-foreground">
              Think Easy <span className="text-accent">Hiring</span>
            </p>
            <nav aria-label="Hiring admin" className="flex gap-1">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <p className="text-sm text-muted-foreground">
            {staff.displayName} · {STAFF_ROLE_LABELS[staff.role]}
            {staff.lane ? ` · ${LANES[staff.lane].label}` : ""}
          </p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6">{children}</main>
    </div>
  )
}
