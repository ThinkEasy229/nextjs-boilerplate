import { Megaphone } from "lucide-react"

import { LeadsTable } from "@/components/leads/leads-table"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { listLeads } from "@/lib/leads-data"
import { LEAD_STATUS_LABELS, LEAD_STATUSES } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function LeadsPage() {
  await requireRole(["hr_admin"], "/leads")

  const leads = await listLeads()

  const counts = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="flex items-center gap-2 text-sm font-medium text-accent">
            <Megaphone className="size-4" aria-hidden="true" />
            Marketing
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">Leads</h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            Everyone who requested a free mockup. Call or email them fast — fresh leads convert best. Update each
            lead&apos;s status as you work it.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LEAD_STATUSES.map((s) => (
            <div key={s} className="rounded-xl border border-border bg-card p-4">
              <p className="text-2xl font-semibold text-foreground">{counts[s] ?? 0}</p>
              <p className="text-sm text-muted-foreground">{LEAD_STATUS_LABELS[s]}</p>
            </div>
          ))}
        </div>

        <LeadsTable leads={leads} />
      </main>
    </div>
  )
}
