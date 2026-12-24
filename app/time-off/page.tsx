import { CalendarClock } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { TimeOffRequestForm } from "@/components/time-off/request-form"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { requireUser } from "@/lib/auth"
import { listTimeOffRequestsForUser } from "@/lib/employees-data"

export const dynamic = "force-dynamic"

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  const s = status.toLowerCase()
  if (s === "approved") return "default"
  if (s === "denied" || s === "canceled") return "destructive"
  if (s === "requested") return "secondary"
  return "outline"
}

function formatRange(start: string, end: string) {
  const fmt = (d: string) => {
    const date = new Date(d)
    if (Number.isNaN(date.getTime())) return d
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
  }
  return start === end ? fmt(start) : `${fmt(start)} → ${fmt(end)}`
}

export default async function TimeOffPage() {
  const user = await requireUser("/time-off")
  const requests = await listTimeOffRequestsForUser(user.userId)

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Time off</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Request time off
          </h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Submit a request and HR will review it. You&apos;ll see the status update below once it&apos;s decided.
          </p>
        </div>

        <TimeOffRequestForm />

        <section className="mt-10">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Your requests</h2>
          {requests.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-14 text-center">
              <CalendarClock className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium text-foreground">No requests yet</p>
              <p className="max-w-sm text-sm text-muted-foreground text-pretty">
                Your submitted time-off requests will appear here with their approval status.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {requests.map((r) => (
                <Card key={r.id}>
                  <CardContent className="flex flex-wrap items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{r.typeName}</span>
                        <Badge variant={statusVariant(r.status)} className="capitalize">
                          {r.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {r.days != null ? `${r.days} day${r.days === 1 ? "" : "s"} · ` : ""}
                        {formatRange(r.startDate, r.endDate)}
                      </p>
                      {r.note && <p className="mt-1 text-sm text-muted-foreground italic">&ldquo;{r.note}&rdquo;</p>}
                      {r.decisionNote && (
                        <p className="mt-1 text-sm text-foreground">
                          <span className="font-medium">HR note:</span> {r.decisionNote}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
