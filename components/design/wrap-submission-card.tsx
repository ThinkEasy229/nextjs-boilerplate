"use client"

import { Download, ImageOff, Loader2, Ruler, Save } from "lucide-react"
import Image from "next/image"
import { useState, useTransition } from "react"

import { updateWrapNotesAction, updateWrapStatusAction } from "@/app/wrap-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  COVERAGE_LABELS,
  WRAP_STATUS_LABELS,
  WRAP_SUBMISSION_STATUSES,
  type CoverageLevel,
  type WrapSubmission,
  type WrapSubmissionStatus,
} from "@/lib/types"

interface WrapSubmissionCardProps {
  submission: WrapSubmission
  renderUrl: string | null
  /** Every signed camera angle (driver, passenger, front, rear, hood). */
  renderViews?: { side: string; url: string }[]
}

// Human labels + display order for the stored camera angles.
const VIEW_LABELS: Record<string, string> = {
  driver: "Driver",
  passenger: "Passenger",
  front: "Front",
  rear: "Rear",
  hood: "Hood",
}
const VIEW_ORDER = ["driver", "passenger", "front", "rear", "hood"]

const STATUS_STYLES: Record<WrapSubmissionStatus, string> = {
  submitted: "bg-accent/15 text-accent-foreground border-accent/40",
  in_production: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40",
  completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40",
  archived: "bg-muted text-muted-foreground border-border",
}

export function WrapSubmissionCard({ submission, renderUrl, renderViews }: WrapSubmissionCardProps) {
  const [status, setStatus] = useState<WrapSubmissionStatus>(submission.status)
  const [notes, setNotes] = useState(submission.design_notes ?? "")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Angle gallery — sorted into a natural walk-around order. Falls back to the
  // single primary render for older submissions with no stored angles.
  const angles = (renderViews && renderViews.length > 0 ? renderViews : renderUrl ? [{ side: "driver", url: renderUrl }] : [])
    .slice()
    .sort((a, b) => VIEW_ORDER.indexOf(a.side) - VIEW_ORDER.indexOf(b.side))
  const [activeSide, setActiveSide] = useState<string>(angles[0]?.side ?? "driver")
  const activeAngle = angles.find((a) => a.side === activeSide) ?? angles[0] ?? null
  const activeUrl = activeAngle?.url ?? null

  function handleStatusChange(next: WrapSubmissionStatus) {
    setStatus(next)
    setFeedback(null)
    startTransition(async () => {
      const res = await updateWrapStatusAction(submission.id, next)
      setFeedback(res.message)
      if (!res.ok) setStatus(submission.status)
    })
  }

  function handleSaveNotes() {
    setFeedback(null)
    startTransition(async () => {
      const res = await updateWrapNotesAction(submission.id, notes)
      setFeedback(res.message)
    })
  }

  const created = new Date(submission.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  const realVehicle = [submission.vehicle_year, submission.vehicle_make, submission.vehicle_model]
    .filter(Boolean)
    .join(" ")
    .trim()
  const title = realVehicle || submission.vehicle_name
  const coverageLevelLabel = submission.coverage_level
    ? COVERAGE_LABELS[submission.coverage_level as CoverageLevel] ?? submission.coverage_level
    : null
  const hasBrief =
    submission.brand_name || submission.wrap_message || submission.logo_notes || submission.theme_vibe

  // Print/material math for the wrap team.
  const coverageArea = submission.coverage_sqft
  const vinylToOrder = coverageArea ? Math.ceil((coverageArea * 1.15) / 5) * 5 : null

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid gap-0 md:grid-cols-[minmax(0,320px)_1fr]">
        {/* Render + angle gallery */}
        <div className="flex flex-col bg-[#0b0f1a]">
          <div className="relative aspect-video md:min-h-[220px] md:flex-1">
            {activeUrl ? (
              <Image
                key={activeUrl}
                src={activeUrl || "/placeholder.svg"}
                alt={`Wrapped ${submission.vehicle_name}, ${VIEW_LABELS[activeSide] ?? activeSide} view: ${submission.summary}`}
                fill
                className="object-cover"
                unoptimized
                sizes="320px"
              />
            ) : (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageOff className="size-6" aria-hidden="true" />
                <span className="text-xs">No render available</span>
              </div>
            )}
            {activeUrl && (
              <a
                href={activeUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/85"
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download
              </a>
            )}
          </div>

          {/* Angle switcher — inspect the whole vehicle */}
          {angles.length > 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-white/10 bg-black/40 p-2">
              {angles.map((a) => {
                const active = a.side === activeSide
                return (
                  <button
                    key={a.side}
                    type="button"
                    onClick={() => setActiveSide(a.side)}
                    aria-pressed={active}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                      active
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-white/15 bg-white/5 text-white/70 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {VIEW_LABELS[a.side] ?? a.side}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Detail */}
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-foreground">{title}</h3>
                <Badge variant="outline" className={STATUS_STYLES[status]}>
                  {WRAP_STATUS_LABELS[status]}
                </Badge>
              </div>
              {submission.brand_name && (
                <p className="mt-0.5 text-sm font-medium text-accent">{submission.brand_name}</p>
              )}
              <p className="mt-1 text-sm text-muted-foreground text-pretty">{submission.summary}</p>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <div>{created}</div>
              <div className="mt-0.5">{submission.submitter_name || submission.submitter_email || "Unknown"}</div>
            </div>
          </div>

          {/* Spec grid — everything the wrap team needs */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-3">
            <Spec label="Body type" value={submission.vehicle_name} />
            <Spec label="Base color" value={submission.color_name} swatch={submission.color_hex} />
            <Spec label="Finish" value={submission.finish_name} />
            <Spec label="Style" value={submission.style_name} />
            <Spec
              label="Accent"
              value={submission.accent_name ?? "None"}
              swatch={submission.accent_hex ?? undefined}
            />
            <Spec label="Coverage" value={coverageLevelLabel ?? "—"} />
          </dl>

          {/* Production & print spec — everything the wrap team needs to build it */}
          <div className="grid gap-3 rounded-lg border border-border bg-background p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Ruler className="size-3 text-accent" aria-hidden="true" />
              Production &amp; print spec
            </p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
              <Spec label="Coverage area" value={coverageArea ? `~${coverageArea} sq ft` : "—"} />
              <Spec label="Vinyl to order" value={vinylToOrder ? `~${vinylToOrder} sq ft (+15%)` : "—"} />
              <Spec label="Material" value={`${submission.finish_name} cast vinyl + laminate`} />
            </dl>
            <ul className="flex list-disc flex-col gap-1 pl-4 text-xs text-muted-foreground">
              <li>Output source art at 1:1 scale, 720 dpi, CMYK.</li>
              <li>Panelize by body panel with ~2 in (50 mm) overlap; leave extra material for wrap-around edges and door jambs.</li>
              <li>Laminate every panel; post-heat all seams, recesses, and compound curves per the vinyl manufacturer&apos;s spec.</li>
            </ul>
          </div>

          {/* Creative brief from the questionnaire */}
          {hasBrief && (
            <div className="grid gap-3 rounded-lg border border-accent/30 bg-accent/5 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Creative brief</p>
              {submission.wrap_message && (
                <BriefRow label="Tagline / CTA" value={submission.wrap_message} />
              )}
              {submission.theme_vibe && <BriefRow label="Vibe" value={submission.theme_vibe} />}
              {submission.logo_notes && (
                <BriefRow label="Logos & graphics" value={submission.logo_notes} />
              )}
            </div>
          )}

          {/* Contact + submitter for the wrap team */}
          <div className="flex flex-col gap-1 text-xs text-muted-foreground">
            {submission.submitter_email && (
              <p>
                Email:{" "}
                <a href={`mailto:${submission.submitter_email}`} className="text-accent hover:underline">
                  {submission.submitter_email}
                </a>
              </p>
            )}
            {submission.contact_phone && (
              <p>
                Phone:{" "}
                <a href={`tel:${submission.contact_phone}`} className="text-accent hover:underline">
                  {submission.contact_phone}
                </a>
              </p>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Status
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WRAP_SUBMISSION_STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={isPending}
                    onClick={() => handleStatusChange(s)}
                    aria-pressed={status === s}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${
                      status === s
                        ? "border-accent bg-accent/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {WRAP_STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor={`notes-${submission.id}`}
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Design & wrap notes
              </label>
              <Textarea
                id={`notes-${submission.id}`}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Production notes, material specs, panel measurements, print details…"
                className="resize-y text-sm"
              />
              <div className="flex items-center gap-3">
                <Button size="sm" onClick={handleSaveNotes} disabled={isPending}>
                  {isPending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  Save notes
                </Button>
                {feedback && <span className="text-xs text-muted-foreground">{feedback}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BriefRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm text-foreground text-pretty">{value}</p>
    </div>
  )
}

function Spec({ label, value, swatch }: { label: string; value: string; swatch?: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 flex items-center gap-1.5 text-sm text-foreground">
        {swatch && (
          <span
            className="inline-block size-3.5 shrink-0 rounded-full border border-white/20"
            style={{ backgroundColor: swatch }}
            aria-hidden="true"
          />
        )}
        {value}
      </dd>
    </div>
  )
}
