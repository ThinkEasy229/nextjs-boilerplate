"use client"

import { Pencil } from "lucide-react"
import { REFERRAL_SOURCES, SUPPLEMENTS, fieldsForTrack, roleLabel, type Track } from "@/lib/hiring/config"
import { formatMobile, normalizeMobile, type ApplicationForm } from "@/lib/hiring/schema"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
      <dt className="text-sm text-muted-foreground sm:w-48 sm:shrink-0">{label}</dt>
      <dd className="whitespace-pre-wrap break-words text-base text-foreground">{value || "—"}</dd>
    </div>
  )
}

function Block({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-accent">{title}</h2>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Edit<span className="sr-only"> {title}</span>
        </button>
      </div>
      <dl className="flex flex-col divide-y divide-border">{children}</dl>
    </section>
  )
}

const yn = (v: string) => (v === "yes" ? "Yes" : v === "no" ? "No" : "")

export function ReviewStep({
  form,
  tracks,
  onEditGeneral,
  onEditRoles,
}: {
  form: ApplicationForm
  tracks: Track[]
  onEditGeneral: () => void
  onEditRoles: () => void
}) {
  const g = form.general
  const avail = [g.avail_weekdays && "Weekdays", g.avail_evenings && "Evenings", g.avail_weekends && "Weekends"].filter(Boolean).join(", ")
  const referral = REFERRAL_SOURCES.find((r) => r.id === g.referral_source)?.label ?? ""

  return (
    <div className="flex flex-col gap-4">
      <Block title="Your information" onEdit={onEditGeneral}>
        <Row label="Full legal name" value={g.legal_name} />
        <Row label="Preferred name" value={g.preferred_name} />
        <Row label="Mobile" value={formatMobile(normalizeMobile(g.mobile))} />
        <Row label="OK to text" value={yn(g.text_ok)} />
        <Row label="Email" value={g.email} />
        <Row label="City / ZIP" value={`${g.city} ${g.zip}`.trim()} />
        <Row label="Roles" value={g.roles.map(roleLabel).join(", ") + (g.roles.includes("other") ? ` (${g.other_interest})` : "")} />
        <Row label="Available" value={avail} />
        <Row label="Overnight travel" value={yn(g.overnight_travel)} />
        <Row label="Earliest start" value={g.earliest_start} />
        <Row label="Reliable transportation" value={yn(g.transportation)} />
        <Row label="How you heard" value={[referral, g.referral_detail].filter(Boolean).join(" — ")} />
        <Row label="Why Think Easy" value={g.why_think_easy} />
        <Row label="Agreement" value={g.consent ? "Agreed" : "Not agreed"} />
      </Block>

      {tracks.map((t) => (
        <Block key={t} title={SUPPLEMENTS[t].title} onEdit={onEditRoles}>
          {fieldsForTrack(t, g.roles).map((f) => {
            const v = form.supplements[t]?.[f.key]
            const shown = f.type === "ack" ? (v === true ? "Acknowledged" : "") : f.type === "yesno" ? yn(String(v ?? "")) : String(v ?? "")
            return <Row key={f.key} label={f.label} value={shown} />
          })}
        </Block>
      ))}
    </div>
  )
}
