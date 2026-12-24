import Link from "next/link"
import { Download, Search } from "lucide-react"
import { AutoRefresh } from "@/components/hiring/admin/auto-refresh"
import { HIRING_ROLES, OWNER_HEADS, STAGES, ownerLabel, roleLabel, stageLabel } from "@/lib/hiring/config"
import { distinctSources, getCounts, listApplications, parseFilters } from "@/lib/hiring/admin-data"
import { requireStaff } from "@/lib/hiring/staff"
import { getSearchTerm, setSearchAction } from "./actions"

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—"

const select = "h-11 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff()
  const sp = await searchParams
  const q = await getSearchTerm()
  const filters = parseFilters(sp, q)
  const [rows, counts, sources] = await Promise.all([listApplications(staff, filters), getCounts(staff), distinctSources(staff)])

  const qs = new URLSearchParams(
    Object.entries({ stage: filters.stage, role: filters.role, city: filters.city, source: filters.source, owner: filters.owner, from: filters.from, to: filters.to, dupes: filters.dupes ? "1" : undefined }).filter(
      (e): e is [string, string] => !!e[1],
    ),
  ).toString()

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="counts-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h1 id="counts-heading" className="text-2xl font-black tracking-tight text-foreground">
            Applications
          </h1>
          <AutoRefresh />
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Started", value: counts.started },
            { label: "Submitted", value: counts.submitted },
            { label: "Incomplete", value: counts.incomplete },
            { label: "Possible duplicates", value: counts.duplicates },
          ].map((c) => (
            <div key={c.label} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-4">
              <dt className="text-sm text-muted-foreground">{c.label}</dt>
              <dd className="text-3xl font-black tabular-nums text-foreground">{c.value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <CountList title="By stage" items={STAGES.map((s) => ({ label: s.label, count: counts.byStage[s.id] ?? 0, href: `?stage=${s.id}` }))} />
          <CountList title="By role" items={counts.byRole.map((r) => ({ label: r.label, count: r.count, href: `?role=${r.id}` }))} />
          <CountList title="By source / event" items={counts.bySource.map((s) => ({ label: s.source, count: s.count, href: `?source=${encodeURIComponent(s.source)}` }))} />
        </div>
      </section>

      <section aria-label="Filters" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
        <form action={setSearchAction} className="flex flex-col gap-2 sm:flex-row">
          <input type="hidden" name="qs" value={qs} />
          <label htmlFor="q" className="sr-only">Search by name, mobile, email, or confirmation number</label>
          <input id="q" name="q" defaultValue={q ?? ""} placeholder="Search name, mobile, email, or TE-number" className={`${select} flex-1`} />
          <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-accent-foreground">
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>
        </form>
        <form method="get" className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-8">
          <Select name="stage" label="Stage" value={filters.stage} options={STAGES.map((s) => [s.id, s.label])} />
          <Select name="role" label="Role" value={filters.role} options={HIRING_ROLES.map((r) => [r.id, r.label])} />
          <Select name="source" label="Source" value={filters.source} options={sources.map((s) => [s, s])} />
          <Select name="owner" label="Owner" value={filters.owner} options={[["none", "Unassigned"], ...OWNER_HEADS.map((o) => [o.id, o.label] as [string, string])]} />
          <div className="flex flex-col gap-1">
            <label htmlFor="city" className="text-xs text-muted-foreground">City</label>
            <input id="city" name="city" defaultValue={filters.city ?? ""} className={select} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="from" className="text-xs text-muted-foreground">From</label>
            <input id="from" name="from" type="date" defaultValue={filters.from ?? ""} className={select} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="to" className="text-xs text-muted-foreground">To</label>
            <input id="to" name="to" type="date" defaultValue={filters.to ?? ""} className={select} />
          </div>
          <div className="flex items-end gap-2">
            <button type="submit" className="h-11 flex-1 rounded-md border border-input px-3 text-sm font-semibold text-foreground hover:bg-muted">Filter</button>
            <Link href="/admin/applications" className="inline-flex h-11 items-center rounded-md px-3 text-sm text-muted-foreground hover:text-foreground">Clear</Link>
          </div>
          {filters.dupes ? <input type="hidden" name="dupes" value="1" /> : null}
        </form>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link href={`/admin/applications/export?${qs}`} className="inline-flex h-10 items-center gap-2 rounded-md border border-input px-3 font-semibold text-foreground hover:bg-muted" prefetch={false}>
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </Link>
          <Link href={`/admin/applications/export?${qs}${qs ? "&" : ""}format=json`} className="inline-flex h-10 items-center gap-2 rounded-md border border-input px-3 font-semibold text-foreground hover:bg-muted" prefetch={false}>
            <Download className="size-4" aria-hidden="true" />
            Export JSON (full history)
          </Link>
          <Link href={filters.dupes ? "/admin/applications" : "?dupes=1"} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {filters.dupes ? "Show all" : "Show possible duplicates only"}
          </Link>
          {q ? <span className="text-muted-foreground">Search active: &ldquo;{q}&rdquo;</span> : null}
        </div>
      </section>

      <section aria-label="Application list" className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-card text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              {["Name", "Roles", "City", "Source", "Stage", "Owner", "Next step", "Next date", "Submitted", "Confirmation"].map((h) => (
                <th key={h} scope="col" className="px-3 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-3 py-10 text-center text-muted-foreground">No applications match.</td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/40">
                  <td className="px-3 py-3">
                    <Link href={`/admin/applications/${r.id}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
                      {r.legal_name ?? "(no name yet)"}
                    </Link>
                    {r.possible_duplicate ? <span className="ml-2 rounded bg-destructive/15 px-1.5 py-0.5 text-xs font-semibold text-destructive">Duplicate?</span> : null}
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{r.roles.map(roleLabel).join(", ") || "—"}</td>
                  <td className="px-3 py-3 text-muted-foreground">{r.city ?? "—"}</td>
                  <td className="px-3 py-3 text-muted-foreground">{r.source}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${r.completed ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>{stageLabel(r.status)}</span>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{ownerLabel(r.owner_head)}</td>
                  <td className="px-3 py-3 text-muted-foreground">{r.next_step ?? "—"}</td>
                  <td className="px-3 py-3 tabular-nums text-muted-foreground">{r.next_step_date ?? "—"}</td>
                  <td className="px-3 py-3 tabular-nums text-muted-foreground">{fmt(r.submitted_at)}</td>
                  <td className="px-3 py-3 font-mono text-foreground">{r.confirmation_number ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
      {rows.length === 500 ? <p className="text-sm text-muted-foreground">Showing the newest 500. Narrow with filters, or export for the full list.</p> : null}
    </div>
  )
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-xs text-muted-foreground">{label}</label>
      <select id={name} name={name} defaultValue={value ?? ""} className={select}>
        <option value="">All</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  )
}

function CountList({ title, items }: { title: string; items: { label: string; count: number; href: string }[] }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-accent">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">None yet.</p>
      ) : (
        <ul className="flex flex-col">
          {items.map((i) => (
            <li key={i.label}>
              <Link href={i.href} className="flex items-center justify-between gap-2 rounded px-1 py-1 text-sm hover:bg-muted">
                <span className="truncate text-foreground">{i.label}</span>
                <span className="tabular-nums font-semibold text-foreground">{i.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
