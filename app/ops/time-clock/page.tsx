import type { Metadata } from "next"

import { TimeClock } from "@/components/ops/time-clock"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { EMPLOYEE_ROLES, canManageHr } from "@/lib/roles"
import {
  getOpenEntry,
  listAllEntries,
  listEntriesForUser,
  totalMinutesSince,
} from "@/lib/time-clock-data"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Time clock | Think Easy Agency",
  robots: { index: false, follow: false },
}

/** Start of the current week (Monday 00:00 local-ish, using server time). */
function startOfWeek(): Date {
  const d = new Date()
  const day = (d.getDay() + 6) % 7 // 0 = Monday
  d.setDate(d.getDate() - day)
  d.setHours(0, 0, 0, 0)
  return d
}

export default async function OpsTimeClockPage() {
  const user = await requireRole(EMPLOYEE_ROLES, "/ops/time-clock")
  const isAdmin = canManageHr(user.role) || user.role === "manager"

  const [openEntry, myEntries, allEntries] = await Promise.all([
    getOpenEntry(user.userId),
    listEntriesForUser(user.userId),
    isAdmin ? listAllEntries() : Promise.resolve([]),
  ])

  const weekMinutes = totalMinutesSince(myEntries, startOfWeek())

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ops workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Time clock</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Clock in when you start and out when you finish. Your shifts are logged for payroll and records — no
            outside app required.
          </p>
        </header>

        <TimeClock
          openEntry={openEntry}
          myEntries={myEntries}
          weekMinutes={weekMinutes}
          isAdmin={isAdmin}
          allEntries={allEntries}
        />
      </main>
    </div>
  )
}
