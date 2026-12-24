import { CalendarDays, Clock, Eye, MapPin, Route } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { CampaignTrackingSummary } from "@/lib/campaign-tracking"

const numberFmt = new Intl.NumberFormat("en-US")

export interface CampaignTrackingView {
  projectId: string
  projectName: string
  summary: CampaignTrackingSummary
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

export function CampaignTrackingPanel({ campaigns }: { campaigns: CampaignTrackingView[] }) {
  const tracked = campaigns.filter((c) => c.summary.trips.length > 0)

  if (tracked.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="font-semibold">No campaign miles logged yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Once your wrapped vehicle hits the road, your driver&apos;s logged miles, hours, and coverage will appear
            here in real time.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {tracked.map(({ projectId, projectName, summary }) => (
        <CampaignBlock key={projectId} name={projectName} summary={summary} />
      ))}
    </div>
  )
}

function CampaignBlock({ name, summary }: { name: string; summary: CampaignTrackingSummary }) {
  const maxWeekly = Math.max(1, ...summary.weekly.map((w) => w.miles))

  return (
    <div className="border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <h3 className="font-serif text-xl font-black">{name}</h3>
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
          {summary.activeDays} active {summary.activeDays === 1 ? "day" : "days"}
        </span>
      </div>

      {/* Metric tiles */}
      <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
        <Metric icon={Route} label="Miles driven" value={numberFmt.format(Math.round(summary.totalMiles))} />
        <Metric icon={Clock} label="Hours on road" value={String(Math.round(summary.totalHours * 10) / 10)} />
        <Metric icon={Eye} label="Est. impressions" value={numberFmt.format(summary.estimatedImpressions)} accent />
        <Metric icon={CalendarDays} label="Active days" value={String(summary.activeDays)} />
      </div>

      {/* Weekly miles trend */}
      {summary.weekly.length > 0 ? (
        <div className="border-t border-border px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Miles by week</p>
          <div className="mt-4 flex items-end gap-3" style={{ height: 120 }}>
            {summary.weekly.map((week) => (
              <div key={week.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full bg-accent transition-all"
                    style={{ height: `${Math.max(4, (week.miles / maxWeekly) * 100)}%` }}
                    title={`${week.miles} mi`}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{week.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Areas covered */}
      {summary.areas.length > 0 ? (
        <div className="border-t border-border px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Areas covered</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {summary.areas.map((area) => (
              <span
                key={area}
                className="inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1 text-sm text-foreground"
              >
                <MapPin className="size-3.5 text-accent" aria-hidden="true" />
                {area}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Activity timeline */}
      <div className="border-t border-border px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Recent activity</p>
        <ul className="mt-3 flex flex-col divide-y divide-border">
          {summary.trips.slice(0, 8).map((trip) => (
            <li key={trip.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{formatDate(trip.trip_date)}</p>
                {trip.areas ? <p className="truncate text-xs text-muted-foreground">{trip.areas}</p> : null}
              </div>
              <div className="flex shrink-0 gap-4 text-sm text-muted-foreground">
                <span>{trip.miles} mi</span>
                <span>{trip.hours} hrs</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Metric({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Route
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className={`flex flex-col gap-2 p-5 ${accent ? "bg-accent/5" : "bg-card"}`}>
      <Icon className="size-5 text-accent" aria-hidden="true" />
      <span className="font-mono text-2xl font-black tabular-nums text-foreground">{value}</span>
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
    </div>
  )
}
