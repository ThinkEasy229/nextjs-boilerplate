"use client"

import {
  Building2,
  Download,
  Eye,
  ImageOff,
  Loader2,
  MapPin,
  Monitor,
  Ruler,
  Save,
  Sparkles,
  Zap,
} from "lucide-react"
import Image from "next/image"
import { useState, useTransition } from "react"

import { updateBillboardNotesAction, updateBillboardStatusAction } from "@/app/billboard-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  BILLBOARD_STATUS_LABELS,
  BILLBOARD_SUBMISSION_STATUSES,
  type BillboardSubmission,
  type BillboardSubmissionStatus,
} from "@/lib/types"

interface BillboardSubmissionCardProps {
  submission: BillboardSubmission
  renderUrl: string | null
}

const STATUS_STYLES: Record<BillboardSubmissionStatus, string> = {
  submitted: "bg-accent/15 text-accent-foreground border-accent/40",
  in_production: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40",
  completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40",
  archived: "bg-muted text-muted-foreground border-border",
}

function formatImpressions(n: number | null): string | null {
  if (n == null) return null
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.round(n / 1000)}K`
  return String(n)
}

export function BillboardSubmissionCard({ submission, renderUrl }: BillboardSubmissionCardProps) {
  const [status, setStatus] = useState<BillboardSubmissionStatus>(submission.status)
  const [notes, setNotes] = useState(submission.design_notes ?? "")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleStatusChange(next: BillboardSubmissionStatus) {
    setStatus(next)
    setFeedback(null)
    startTransition(async () => {
      const res = await updateBillboardStatusAction(submission.id, next)
      setFeedback(res.message)
      if (!res.ok) setStatus(submission.status)
    })
  }

  function handleSaveNotes() {
    setFeedback(null)
    startTransition(async () => {
      const res = await updateBillboardNotesAction(submission.id, notes)
      setFeedback(res.message)
    })
  }

  const created = new Date(submission.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  const isDigital = submission.billboard_type === "digital"
  const dims =
    submission.width_ft && submission.height_ft ? `${submission.width_ft}×${submission.height_ft} ft` : "—"
  const impressions = formatImpressions(submission.daily_impressions)
  const hasBrief = submission.headline || submission.message || submission.logo_notes || submission.theme_vibe

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid gap-0 md:grid-cols-[minmax(0,320px)_1fr]">
        {/* Render */}
        <div className="relative aspect-video bg-[#0b0f1a] md:aspect-auto md:min-h-full">
          {renderUrl ? (
            <Image
              src={renderUrl || "/placeholder.svg"}
              alt={`Billboard mockup: ${submission.summary}`}
              fill
              className="object-cover"
              unoptimized
              sizes="320px"
            />
          ) : (
            <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageOff className="size-6" aria-hidden="true" />
              <span className="text-xs">No mockup available</span>
            </div>
          )}
          {submission.used_reference && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
              <Sparkles className="size-2.5 text-accent" aria-hidden="true" />
              Client artwork
            </span>
          )}
          {renderUrl && (
            <a
              href={renderUrl}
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

        {/* Detail */}
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-foreground">{submission.billboard_name}</h3>
                <Badge variant="outline" className={STATUS_STYLES[status]}>
                  {BILLBOARD_STATUS_LABELS[status]}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    isDigital
                      ? "border-accent/40 bg-accent/15 text-accent-foreground"
                      : "border-border bg-muted text-muted-foreground"
                  }
                >
                  {isDigital ? (
                    <Zap className="mr-1 size-3" aria-hidden="true" />
                  ) : (
                    <Building2 className="mr-1 size-3" aria-hidden="true" />
                  )}
                  {isDigital ? "Digital" : "Traditional"}
                </Badge>
              </div>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5 text-accent" aria-hidden="true" />
                {[submission.city, submission.state_name].filter(Boolean).join(", ")}
              </p>
              {submission.brand_name && (
                <p className="mt-1 text-sm font-medium text-accent">{submission.brand_name}</p>
              )}
              {submission.headline && (
                <p className="mt-0.5 text-sm font-semibold text-foreground text-pretty">
                  &ldquo;{submission.headline}&rdquo;
                </p>
              )}
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <div>{created}</div>
              <div className="mt-0.5">{submission.submitter_name || submission.submitter_email || "Unknown"}</div>
            </div>
          </div>

          {/* Placement spec grid */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-4">
            <Spec label="Format" value={submission.format_name} icon={isDigital ? Zap : Building2} />
            <Spec label="Dimensions" value={dims} icon={Ruler} />
            <Spec label="Resolution" value={submission.resolution ?? "Print"} icon={Monitor} />
            <Spec label="Daily reach" value={impressions ? `${impressions}/day` : "—"} icon={Eye} />
          </dl>

          {/* Print & production spec — everything the design/print team needs */}
          <div className="grid gap-3 rounded-lg border border-border bg-background p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Ruler className="size-3 text-accent" aria-hidden="true" />
              Print &amp; production spec
            </p>
            <ul className="flex list-disc flex-col gap-1 pl-4 text-xs text-muted-foreground">
              {isDigital ? (
                <>
                  <li>
                    Deliver artwork at{" "}
                    {submission.resolution ? `${submission.resolution} px` : "the operator's native pixel resolution"},
                    RGB, 72 dpi.
                  </li>
                  <li>Static: high-quality JPG or PNG. Motion: MP4 (H.264) built to the operator&apos;s slot length.</li>
                  <li>Keep critical text and logos within a 5% safe margin from every edge.</li>
                </>
              ) : (
                <>
                  <li>Final print size {dims}. Build source art at 1:10 scale @ 300 dpi (≈30 dpi at full size).</li>
                  <li>CMYK, add 6 in bleed on all sides, and keep copy inside a 12 in safe area.</li>
                  <li>Print on billboard-grade vinyl/PVC; finish with pole pockets or grommets per the install crew.</li>
                </>
              )}
            </ul>
          </div>

          {/* Creative brief */}
          {hasBrief && (
            <div className="grid gap-3 rounded-lg border border-accent/30 bg-accent/5 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Creative brief</p>
              {submission.message && <BriefRow label="Message / CTA" value={submission.message} />}
              {submission.theme_vibe && <BriefRow label="Vibe" value={submission.theme_vibe} />}
              {submission.logo_notes && <BriefRow label="Logos & graphics" value={submission.logo_notes} />}
            </div>
          )}

          {/* Contact */}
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
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</span>
              <div className="flex flex-wrap gap-1.5">
                {BILLBOARD_SUBMISSION_STATUSES.map((s) => (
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
                    {BILLBOARD_STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor={`bb-notes-${submission.id}`}
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Design & production notes
              </label>
              <Textarea
                id={`bb-notes-${submission.id}`}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Print specs, panel splits, LED spot length, booking notes…"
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

function Spec({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon: typeof Ruler
}) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        <Icon className="size-3 text-accent" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-foreground">{value}</dd>
    </div>
  )
}
