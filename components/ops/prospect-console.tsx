"use client"

import { Check, Download, ExternalLink, Loader2, Search } from "lucide-react"
import { useMemo, useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { saveProspectState } from "@/app/ops/prospects/actions"
import {
  contactSearchUrl,
  PROSPECT_STATUS_LABELS,
  PROSPECT_STATUSES,
  SERVICE_LABELS,
  TIER_LABELS,
  type PipelineProspect,
  type ProspectService,
  type ProspectStatus,
  type ProspectTier,
} from "@/lib/prospects"

type TierFilter = ProspectTier | "all"
type ServiceFilter = ProspectService | "all"
type StatusFilter = ProspectStatus | "all" | "open"

const TIER_ORDER: ProspectTier[] = ["national", "regional", "local"]

function fitColor(fit: number): string {
  if (fit >= 88) return "bg-accent text-accent-foreground"
  if (fit >= 75) return "border border-accent/50 text-accent"
  return "border border-border text-muted-foreground"
}

function statusBadge(status: ProspectStatus): string {
  switch (status) {
    case "won":
      return "bg-accent text-accent-foreground"
    case "quoted":
    case "contacted":
      return "border border-accent/50 text-accent"
    case "lost":
    case "not_interested":
      return "border border-border text-muted-foreground line-through"
    default:
      return "border border-border text-muted-foreground"
  }
}

function toCsv(rows: PipelineProspect[]): string {
  const header = [
    "Business",
    "Tier",
    "Industry",
    "Location",
    "Lead service",
    "Fit",
    "Ask for",
    "Status",
    "Notes",
    "Angle",
  ]
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  const lines = rows.map((p) =>
    [
      p.name,
      TIER_LABELS[p.tier],
      p.industry,
      p.location,
      SERVICE_LABELS[p.service],
      String(p.fit),
      p.contactRole,
      PROSPECT_STATUS_LABELS[p.status],
      p.notes ?? "",
      p.rationale,
    ]
      .map(escape)
      .join(","),
  )
  return [header.map(escape).join(","), ...lines].join("\n")
}

export function ProspectConsole({ prospects }: { prospects: PipelineProspect[] }) {
  const [query, setQuery] = useState("")
  const [tier, setTier] = useState<TierFilter>("all")
  const [service, setService] = useState<ServiceFilter>("all")
  const [status, setStatus] = useState<StatusFilter>("all")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return prospects.filter((p) => {
      if (tier !== "all" && p.tier !== tier) return false
      if (service !== "all" && p.service !== service && p.service !== "both") return false
      if (status === "open" && (p.status === "won" || p.status === "lost" || p.status === "not_interested"))
        return false
      if (status !== "all" && status !== "open" && p.status !== status) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      )
    })
  }, [prospects, query, tier, service, status])

  function handleExport() {
    const csv = toCsv(filtered)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `think-easy-prospects-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const counts = useMemo(() => {
    return {
      total: prospects.length,
      won: prospects.filter((p) => p.status === "won").length,
      active: prospects.filter((p) => p.status === "contacted" || p.status === "quoted").length,
      untouched: prospects.filter((p) => p.status === "new").length,
    }
  }, [prospects])

  return (
    <div>
      {/* Summary */}
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <StatCard label="Total prospects" value={String(counts.total)} highlight />
        <StatCard label="In progress" value={String(counts.active)} />
        <StatCard label="Won" value={String(counts.won)} />
        <StatCard label="Not yet worked" value={String(counts.untouched)} />
      </div>

      <div className="mb-6 rounded-xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
        <span className="font-semibold text-foreground">How to use this list:</span> every business here is real and
        publicly listed. We don&apos;t store guessed phone numbers or personal emails — use{" "}
        <span className="font-semibold text-foreground">Find contact</span> to pull up current, verified details, then
        set a <span className="font-semibold text-foreground">status</span> and add{" "}
        <span className="font-semibold text-foreground">notes</span> so your whole team sees the pipeline. Confirm
        Do-Not-Call status before dialing.
      </div>

      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, industry, city…"
            className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-accent"
            aria-label="Search prospects"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterGroup<StatusFilter>
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All" },
              { value: "open", label: "Open" },
              { value: "new", label: "New" },
              { value: "won", label: "Won" },
            ]}
          />
          <FilterGroup<TierFilter>
            label="Tier"
            value={tier}
            onChange={setTier}
            options={[
              { value: "all", label: "All" },
              ...TIER_ORDER.map((t) => ({ value: t, label: TIER_LABELS[t].split(" ")[0] })),
            ]}
          />
          <FilterGroup<ServiceFilter>
            label="Service"
            value={service}
            onChange={setService}
            options={[
              { value: "all", label: "All" },
              { value: "wraps", label: "Wraps" },
              { value: "billboards", label: "Billboards" },
            ]}
          />
          <Button onClick={handleExport} className="gap-2">
            <Download className="size-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {filtered.length} shown · sorted by fit score
      </p>

      {/* List */}
      <ul className="flex flex-col gap-3">
        {filtered.map((p) => (
          <ProspectCard key={p.id} prospect={p} />
        ))}
      </ul>
    </div>
  )
}

function ProspectCard({ prospect: p }: { prospect: PipelineProspect }) {
  const [status, setStatus] = useState<ProspectStatus>(p.status)
  const [notes, setNotes] = useState(p.notes ?? "")
  const [pending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dirty = status !== (p.status ?? "new") || notes !== (p.notes ?? "")

  function handleSave() {
    setError(null)
    setSaved(false)
    startTransition(async () => {
      const result = await saveProspectState({ prospect_id: p.id, status, notes })
      if (result.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2500)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <li className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent/50">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-lg font-black text-foreground">{p.name}</h3>
            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {TIER_LABELS[p.tier].split(" ")[0]}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusBadge(p.status)}`}>
              {PROSPECT_STATUS_LABELS[p.status]}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {p.industry} · {p.location}
          </p>
        </div>
        <div className={`shrink-0 rounded-lg px-2.5 py-1 text-sm font-bold ${fitColor(p.fit)}`}>{p.fit} fit</div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-foreground/90">{p.rationale}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="rounded-md bg-secondary px-2 py-1 text-xs font-semibold text-secondary-foreground">
          Lead with: {SERVICE_LABELS[p.service]}
        </span>
        <span className="text-muted-foreground">
          Ask for: <span className="font-semibold text-foreground">{p.contactRole}</span>
        </span>
        <a
          href={contactSearchUrl(p)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
        >
          Find contact
          <ExternalLink className="size-3.5" />
        </a>
      </div>

      {/* Pipeline editor */}
      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end">
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProspectStatus)}
            className="rounded-lg border border-border bg-background px-2.5 py-2 text-sm font-medium normal-case tracking-normal text-foreground outline-none focus:border-accent"
          >
            {PROSPECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROSPECT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Notes
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Call log, contact name, next step…"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal normal-case tracking-normal text-foreground outline-none focus:border-accent"
          />
        </label>
        <Button onClick={handleSave} disabled={!dirty || pending} className="gap-2 sm:w-28">
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : saved ? (
            <Check className="size-4" />
          ) : null}
          {pending ? "Saving" : saved ? "Saved" : "Save"}
        </Button>
      </div>
      {error ? <p className="mt-2 text-xs font-semibold text-destructive">{error}</p> : null}
    </li>
  )
}

function StatCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? "border-accent/50 bg-accent/10" : "border-border bg-card"}`}>
      <p className={`font-serif text-3xl font-black ${highlight ? "text-accent" : "text-foreground"}`}>{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  )
}

function FilterGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
            value === o.value ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
