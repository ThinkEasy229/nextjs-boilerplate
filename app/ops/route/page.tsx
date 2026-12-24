import { headers } from "next/headers"
import { SiteHeader } from "@/components/site-header"
import { DriverRouteTracker } from "@/components/ops/driver-route-tracker"
import { requireRole } from "@/lib/auth"
import { canManageSales } from "@/lib/roles"
import { getActiveSession, getAllRecentSessions, getRecentSessionsForUser } from "@/lib/driver-tracking-data"

export const dynamic = "force-dynamic"

export default async function OpsRoutePage() {
  const user = await requireRole(["owner", "manager", "hr_admin", "recruiter", "driver", "employee"], "/ops/route")

  const [active, recent] = await Promise.all([
    getActiveSession(user.userId),
    canManageSales(user.role) ? getAllRecentSessions(20) : getRecentSessionsForUser(user.userId, 20),
  ])

  const h = await headers()
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? ""
  const proto = h.get("x-forwarded-proto") ?? "https"
  const shareBaseUrl = host ? `${proto}://${host}` : ""

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ops workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Live route tracking</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Start a route to log your on-shift driving for a campaign. Location is shared only while a route is active,
            and clients can follow progress through a private link. Pair it with the{" "}
            <a href="/ops/time-clock" className="font-semibold text-accent underline underline-offset-2">
              time clock
            </a>{" "}
            when you clock in.
          </p>
        </header>

        <DriverRouteTracker initialActive={active} recentSessions={recent} shareBaseUrl={shareBaseUrl} />
      </main>
    </div>
  )
}
