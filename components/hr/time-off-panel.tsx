"use client"

import { AlertCircle, CalendarClock, Check, Loader2, X } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { setTimeOffStatusAction } from "@/app/hr-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { TimeOffRequest } from "@/lib/employees-data"

function isPending(status: string) {
  const s = status.toLowerCase()
  return s === "requested" || s === "pending"
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  const s = status.toLowerCase()
  if (s === "approved") return "default"
  if (s === "denied" || s === "canceled" || s === "cancelled") return "destructive"
  if (isPending(s)) return "secondary"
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

export function TimeOffPanel({ requests, error }: { requests: TimeOffRequest[]; error: string | null }) {
  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
        <AlertCircle className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="font-medium text-foreground">Time-off unavailable</p>
        <p className="max-w-sm text-sm text-muted-foreground text-pretty">{error}</p>
      </div>
    )
  }

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
        <CalendarClock className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="font-medium text-foreground">No time-off requests</p>
        <p className="max-w-sm text-sm text-muted-foreground text-pretty">
          When employees submit time-off requests, they&apos;ll appear here for your approval.
        </p>
      </div>
    )
  }

  const pending = requests.filter((r) => isPending(r.status))
  const rest = requests.filter((r) => !isPending(r.status))

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">
          Awaiting decision {pending.length > 0 && <span className="text-muted-foreground">({pending.length})</span>}
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing needs your approval right now.</p>
        ) : (
          pending.map((r) => <RequestRow key={r.id} request={r} actionable />)
        )}
      </section>

      {rest.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Recent & upcoming</h2>
          {rest.map((r) => (
            <RequestRow key={r.id} request={r} />
          ))}
        </section>
      )}
    </div>
  )
}

function RequestRow({ request, actionable }: { request: TimeOffRequest; actionable?: boolean }) {
  const [isBusy, startTransition] = useTransition()
  const [done, setDone] = useState<string | null>(null)

  function decide(status: "approved" | "denied") {
    startTransition(async () => {
      const res = await setTimeOffStatusAction(request.id, status)
      if (res.ok) {
        setDone(status)
        toast.success(`${request.requesterName}'s request ${status}.`)
      } else {
        toast.error(res.message)
      }
    })
  }

  const effectiveStatus = done ?? request.status

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-4 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground">{request.requesterName}</span>
            <Badge variant={statusVariant(effectiveStatus)} className="capitalize">
              {effectiveStatus}
            </Badge>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {request.typeName} · {request.days != null ? `${request.days} day${request.days === 1 ? "" : "s"}` : "—"} ·{" "}
            {formatRange(request.startDate, request.endDate)}
          </p>
          {request.note && <p className="mt-1 text-sm text-muted-foreground italic">&ldquo;{request.note}&rdquo;</p>}
        </div>

        {actionable && !done && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => decide("denied")} disabled={isBusy}>
              {isBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
              Deny
            </Button>
            <Button size="sm" onClick={() => decide("approved")} disabled={isBusy}>
              {isBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
              Approve
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
