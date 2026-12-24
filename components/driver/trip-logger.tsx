"use client"

import { Clock, MapPin, Route, Trash2 } from "lucide-react"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteTripAction, logTripAction } from "@/app/tracking-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { CampaignTrip, TrackableCampaign } from "@/lib/campaign-tracking"

const numberFmt = new Intl.NumberFormat("en-US")

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function TripLogger({
  campaigns,
  trips: initialTrips,
}: {
  campaigns: TrackableCampaign[]
  trips: CampaignTrip[]
}) {
  const [trips, setTrips] = useState<CampaignTrip[]>(initialTrips)
  const [pending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const today = new Date().toISOString().slice(0, 10)

  const campaignName = (id: string) => campaigns.find((c) => c.id === id)?.name ?? "Campaign"

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    startTransition(async () => {
      const res = await logTripAction({ ok: false, message: "" }, formData)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
      // Optimistically prepend the new trip so the log updates immediately.
      setTrips((prev) => [
        {
          id: `temp-${Date.now()}`,
          project_id: String(formData.get("project_id")),
          driver_clerk_id: "",
          driver_name: null,
          trip_date: String(formData.get("trip_date")),
          miles: Number(formData.get("miles")),
          hours: Number(formData.get("hours")),
          areas: (formData.get("areas") as string) || null,
          notes: (formData.get("notes") as string) || null,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ])
      form.reset()
    })
  }

  function onDelete(tripId: string) {
    setDeletingId(tripId)
    const formData = new FormData()
    formData.set("trip_id", tripId)
    startTransition(async () => {
      const res = await deleteTripAction({ ok: false, message: "" }, formData)
      if (!res.ok) {
        toast.error(res.message)
        setDeletingId(null)
        return
      }
      toast.success(res.message)
      setTrips((prev) => prev.filter((t) => t.id !== tripId))
      setDeletingId(null)
    })
  }

  const totalMiles = trips.reduce((s, t) => s + t.miles, 0)
  const totalHours = trips.reduce((s, t) => s + t.hours, 0)

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
      {/* Log form */}
      <div className="border border-border bg-card p-6">
        <h2 className="font-serif text-2xl font-black">Log a driving shift</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Report your miles and time after each shift. Your client sees the campaign totals—never your personal
          details.
        </p>

        {campaigns.length === 0 ? (
          <p className="mt-6 border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
            No active campaigns are assigned yet. Check back once your campaign goes live.
          </p>
        ) : (
          <form ref={formRef} onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="trip-campaign">Campaign *</Label>
              <select
                id="trip-campaign"
                name="project_id"
                required
                defaultValue=""
                className="h-10 w-full border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="" disabled>
                  Select a campaign
                </option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.client_name ? ` — ${c.client_name}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="trip-date">Date driven *</Label>
              <Input id="trip-date" name="trip_date" type="date" max={today} defaultValue={today} required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="trip-miles">Miles *</Label>
                <Input
                  id="trip-miles"
                  name="miles"
                  type="number"
                  min="0"
                  max="2000"
                  step="0.1"
                  placeholder="e.g. 48"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="trip-hours">Hours *</Label>
                <Input
                  id="trip-hours"
                  name="hours"
                  type="number"
                  min="0"
                  max="24"
                  step="0.25"
                  placeholder="e.g. 3.5"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="trip-areas">Areas covered</Label>
              <Input id="trip-areas" name="areas" placeholder="Downtown, Midtown, US-19 (comma separated)" />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="trip-notes">Notes (optional)</Label>
              <Textarea id="trip-notes" name="notes" rows={2} placeholder="Events, parking spots, anything notable." />
            </div>

            <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full font-bold">
              {pending ? "Saving…" : "Log trip"}
            </Button>
          </form>
        )}
      </div>

      {/* Trip history */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <h2 className="font-serif text-2xl font-black">Your trip log</h2>
          <div className="flex gap-6 text-sm">
            <div>
              <span className="font-mono text-lg font-black text-foreground">{numberFmt.format(Math.round(totalMiles))}</span>
              <span className="ml-1 text-muted-foreground">mi total</span>
            </div>
            <div>
              <span className="font-mono text-lg font-black text-foreground">{Math.round(totalHours * 10) / 10}</span>
              <span className="ml-1 text-muted-foreground">hrs total</span>
            </div>
          </div>
        </div>

        {trips.length === 0 ? (
          <p className="mt-6 border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
            No trips logged yet. Your first shift will appear here.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {trips.map((trip) => (
              <li key={trip.id} className="flex items-start justify-between gap-4 border border-border bg-card p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-foreground">{campaignName(trip.project_id)}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(trip.trip_date)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Route className="size-4 text-accent" aria-hidden="true" />
                      {trip.miles} mi
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-accent" aria-hidden="true" />
                      {trip.hours} hrs
                    </span>
                    {trip.areas ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-accent" aria-hidden="true" />
                        <span className="truncate">{trip.areas}</span>
                      </span>
                    ) : null}
                  </div>
                  {trip.notes ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{trip.notes}</p> : null}
                </div>
                {!trip.id.startsWith("temp-") ? (
                  <button
                    type="button"
                    onClick={() => onDelete(trip.id)}
                    disabled={pending && deletingId === trip.id}
                    aria-label="Delete trip"
                    className="shrink-0 text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
