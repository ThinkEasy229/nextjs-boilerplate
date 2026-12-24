"use client"

import { CalendarDays, Clock, Eye, Pencil, Plus, Route, Trash2, X } from "lucide-react"
import { useMemo, useState, useTransition } from "react"
import { toast } from "sonner"

import { opsDeleteTripAction, opsLogTripAction, opsUpdateTripAction } from "@/app/tracking-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { CampaignTrip, OpsCampaign } from "@/lib/campaign-tracking"

const numberFmt = new Intl.NumberFormat("en-US")

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

const STATUS_STYLES: Record<string, string> = {
  active: "bg-accent/15 text-accent",
  review: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  complete: "bg-muted text-muted-foreground",
  draft: "bg-muted text-muted-foreground",
}

export function CampaignTrackingConsole({ campaigns }: { campaigns: OpsCampaign[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(campaigns[0]?.id ?? null)
  const selected = useMemo(() => campaigns.find((c) => c.id === selectedId) ?? null, [campaigns, selectedId])

  if (campaigns.length === 0) {
    return (
      <div className="border border-dashed border-border bg-card p-10 text-center">
        <p className="font-semibold">No campaigns yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Once client projects exist, they&apos;ll appear here so you can review and adjust driver mileage.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,300px)_1fr]">
      {/* Campaign list */}
      <aside className="flex flex-col gap-2">
        <p className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Campaigns</p>
        <ul className="flex flex-col gap-2">
          {campaigns.map((c) => {
            const isActive = c.id === selectedId
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full border p-3 text-left transition-colors ${
                    isActive
                      ? "border-accent bg-accent/5"
                      : "border-border bg-card hover:border-muted-foreground/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-foreground">{c.name}</span>
                    <span
                      className={`shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        STATUS_STYLES[c.status] ?? "bg-muted text-muted-foreground"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  {c.client_name ? <p className="truncate text-xs text-muted-foreground">{c.client_name}</p> : null}
                  <p className="mt-2 font-mono text-xs text-muted-foreground">
                    {numberFmt.format(Math.round(c.summary.totalMiles))} mi · {c.summary.trips.length} trips
                  </p>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      {/* Selected campaign detail */}
      {selected ? <CampaignDetail key={selected.id} campaign={selected} /> : null}
    </div>
  )
}

function CampaignDetail({ campaign }: { campaign: OpsCampaign }) {
  const { summary } = campaign
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const today = new Date().toISOString().slice(0, 10)

  function submitAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set("project_id", campaign.id)
    startTransition(async () => {
      const res = await opsLogTripAction({ ok: false, message: "" }, formData)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
      form.reset()
      setShowAdd(false)
    })
  }

  function submitEdit(e: React.FormEvent<HTMLFormElement>, tripId: string) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set("trip_id", tripId)
    startTransition(async () => {
      const res = await opsUpdateTripAction({ ok: false, message: "" }, formData)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
      setEditingId(null)
    })
  }

  function onDelete(tripId: string) {
    const formData = new FormData()
    formData.set("trip_id", tripId)
    startTransition(async () => {
      const res = await opsDeleteTripAction({ ok: false, message: "" }, formData)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
    })
  }

  return (
    <div className="min-w-0">
      {/* Header + metrics */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="font-serif text-2xl font-black">{campaign.name}</h2>
          {campaign.client_name ? <p className="text-sm text-muted-foreground">{campaign.client_name}</p> : null}
        </div>
        <Button type="button" onClick={() => setShowAdd((v) => !v)} className="font-bold">
          {showAdd ? <X data-icon="inline-start" /> : <Plus data-icon="inline-start" />}
          {showAdd ? "Cancel" : "Add trip"}
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-px border border-border bg-border lg:grid-cols-4">
        <Metric icon={Route} label="Miles" value={numberFmt.format(Math.round(summary.totalMiles))} />
        <Metric icon={Clock} label="Hours" value={String(Math.round(summary.totalHours * 10) / 10)} />
        <Metric icon={Eye} label="Est. impressions" value={numberFmt.format(summary.estimatedImpressions)} accent />
        <Metric icon={CalendarDays} label="Active days" value={String(summary.activeDays)} />
      </div>

      {/* Add form */}
      {showAdd ? (
        <form onSubmit={submitAdd} className="mt-5 border border-accent/50 bg-accent/5 p-5">
          <p className="mb-4 font-serif text-lg font-black">Add a trip</p>
          <TripFields today={today} />
          <Button type="submit" disabled={pending} className="mt-4 font-bold">
            {pending ? "Saving…" : "Save trip"}
          </Button>
        </form>
      ) : null}

      {/* Trip table */}
      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          All trips ({summary.trips.length})
        </p>
        {summary.trips.length === 0 ? (
          <p className="border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
            No trips logged for this campaign yet. Use “Add trip” to record driver activity.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {summary.trips.map((trip) =>
              editingId === trip.id ? (
                <li key={trip.id} className="border border-accent/50 bg-accent/5 p-5">
                  <form onSubmit={(e) => submitEdit(e, trip.id)}>
                    <TripFields today={today} trip={trip} />
                    <div className="mt-4 flex gap-2">
                      <Button type="submit" disabled={pending} className="font-bold">
                        {pending ? "Saving…" : "Save changes"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </li>
              ) : (
                <li key={trip.id} className="flex items-start justify-between gap-4 border border-border bg-card p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold text-foreground">{formatDate(trip.trip_date)}</span>
                      {trip.driver_name ? (
                        <span className="text-xs text-muted-foreground">{trip.driver_name}</span>
                      ) : null}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                      <span>{trip.miles} mi</span>
                      <span>{trip.hours} hrs</span>
                      {trip.areas ? <span className="truncate">{trip.areas}</span> : null}
                    </div>
                    {trip.notes ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{trip.notes}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingId(trip.id)}
                      aria-label="Edit trip"
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(trip.id)}
                      disabled={pending}
                      aria-label="Delete trip"
                      className="text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </div>
  )
}

function TripFields({ today, trip }: { today: string; trip?: CampaignTrip }) {
  // Unique per form instance so an open add form + edit form never collide.
  const uid = trip ? `edit-${trip.id}` : "add"
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${uid}-date`}>Date *</Label>
          <Input
            id={`${uid}-date`}
            name="trip_date"
            type="date"
            max={today}
            defaultValue={trip?.trip_date ?? today}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${uid}-driver`}>Driver name</Label>
          <Input
            id={`${uid}-driver`}
            name="driver_name"
            defaultValue={trip?.driver_name ?? ""}
            placeholder="e.g. Jordan P."
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${uid}-miles`}>Miles *</Label>
          <Input
            id={`${uid}-miles`}
            name="miles"
            type="number"
            min="0"
            max="2000"
            step="0.1"
            defaultValue={trip?.miles ?? ""}
            placeholder="e.g. 48"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${uid}-hours`}>Hours *</Label>
          <Input
            id={`${uid}-hours`}
            name="hours"
            type="number"
            min="0"
            max="24"
            step="0.25"
            defaultValue={trip?.hours ?? ""}
            placeholder="e.g. 3.5"
            required
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${uid}-areas`}>Areas covered</Label>
        <Input
          id={`${uid}-areas`}
          name="areas"
          defaultValue={trip?.areas ?? ""}
          placeholder="Downtown, Midtown, US-19 (comma separated)"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${uid}-notes`}>Notes</Label>
        <Textarea
          id={`${uid}-notes`}
          name="notes"
          rows={2}
          defaultValue={trip?.notes ?? ""}
          placeholder="Anything notable."
        />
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
    <div className={`flex flex-col gap-2 p-4 ${accent ? "bg-accent/5" : "bg-card"}`}>
      <Icon className="size-5 text-accent" aria-hidden="true" />
      <span className="font-mono text-2xl font-black tabular-nums text-foreground">{value}</span>
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
    </div>
  )
}
