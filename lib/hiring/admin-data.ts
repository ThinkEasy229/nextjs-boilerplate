import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { HIRING_ROLES, STAGE_IDS, OWNER_HEADS } from "./config"
import { can, canSeeRecord, laneRoles, visibleRateRoles, type Staff } from "./staff"

export interface ListFilters {
  stage?: string
  role?: string
  city?: string
  source?: string
  owner?: string
  from?: string
  to?: string
  q?: string
  dupes?: boolean
}

const ISO = /^\d{4}-\d{2}-\d{2}$/
const clean = (v: string | undefined, max = 80) => (v && v.trim() ? v.trim().slice(0, max) : undefined)

export function parseFilters(sp: Record<string, string | string[] | undefined>, q?: string): ListFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]?.[0] : (sp[k] as string | undefined))
  const stage = one("stage")
  const role = one("role")
  const owner = one("owner")
  const from = one("from")
  const to = one("to")
  return {
    stage: stage && STAGE_IDS.includes(stage as never) ? stage : undefined,
    role: role && HIRING_ROLES.some((r) => r.id === role) ? role : undefined,
    city: clean(one("city")),
    source: clean(one("source"), 60),
    owner: owner && (owner === "none" || OWNER_HEADS.some((o) => o.id === owner)) ? owner : undefined,
    from: from && ISO.test(from) ? from : undefined,
    to: to && ISO.test(to) ? to : undefined,
    q: clean(q, 100),
    dupes: one("dupes") === "1",
  }
}

const LIST_COLUMNS =
  "id, confirmation_number, status, source, legal_name, preferred_name, city, roles, owner_head, next_step, next_step_date, submitted_at, started_at, completed, possible_duplicate, hubspot_synced_at"

export type ListRow = {
  id: string
  confirmation_number: string | null
  status: string
  source: string
  legal_name: string | null
  preferred_name: string | null
  city: string | null
  roles: string[]
  owner_head: string | null
  next_step: string | null
  next_step_date: string | null
  submitted_at: string | null
  started_at: string
  completed: boolean
  possible_duplicate: boolean
  hubspot_synced_at: string | null
}

// Strip characters that carry meaning in PostgREST filter syntax.
const safeSearch = (q: string) => q.replace(/[,()*:%\\]/g, " ").trim()

function applyFilters<T>(query: T, staff: Staff, f: ListFilters): T {
  // The builder type is generic across selects; cast once for chaining.
  let q = query as unknown as {
    eq: (c: string, v: unknown) => typeof q
    is: (c: string, v: null) => typeof q
    ilike: (c: string, v: string) => typeof q
    gte: (c: string, v: string) => typeof q
    lte: (c: string, v: string) => typeof q
    contains: (c: string, v: string[]) => typeof q
    overlaps: (c: string, v: string[]) => typeof q
    or: (f: string) => typeof q
  }
  const lane = laneRoles(staff)
  if (lane) q = q.overlaps("roles", lane.length ? lane : ["__none__"])
  if (f.stage) q = q.eq("status", f.stage)
  if (f.role) q = q.contains("roles", [f.role])
  if (f.city) q = q.ilike("city", `%${f.city.replace(/[%_]/g, "")}%`)
  if (f.source) q = q.eq("source", f.source)
  if (f.owner === "none") q = q.is("owner_head", null)
  else if (f.owner) q = q.eq("owner_head", f.owner)
  if (f.from) q = q.gte("started_at", `${f.from}T00:00:00-05:00`)
  if (f.to) q = q.lte("started_at", `${f.to}T23:59:59-05:00`)
  if (f.dupes) q = q.eq("possible_duplicate", true)
  if (f.q) {
    const s = safeSearch(f.q)
    const digits = s.replace(/\D/g, "")
    const parts = [`legal_name.ilike.*${s}*`, `preferred_name.ilike.*${s}*`, `email.ilike.*${s.toLowerCase()}*`, `confirmation_number.ilike.*${s.toUpperCase()}*`]
    if (digits.length >= 4) parts.push(`mobile.like.*${digits}*`)
    if (s) q = q.or(parts.join(","))
  }
  return q as unknown as T
}

export async function listApplications(staff: Staff, f: ListFilters): Promise<ListRow[]> {
  const base = getSupabaseAdmin().from("hiring_applications").select(LIST_COLUMNS).order("started_at", { ascending: false }).limit(500)
  const { data, error } = await applyFilters(base, staff, f)
  if (error) throw new Error("list-failed")
  return (data ?? []) as ListRow[]
}

export interface Counts {
  started: number
  submitted: number
  incomplete: number
  byRole: { id: string; label: string; count: number }[]
  bySource: { source: string; count: number }[]
  byStage: Record<string, number>
  duplicates: number
}

export async function getCounts(staff: Staff): Promise<Counts> {
  const base = getSupabaseAdmin().from("hiring_applications").select("status, completed, roles, source, possible_duplicate").limit(10000)
  const { data } = await applyFilters(base, staff, {})
  const rows = (data ?? []) as { status: string; completed: boolean; roles: string[]; source: string; possible_duplicate: boolean }[]
  const role = new Map<string, number>()
  const source = new Map<string, number>()
  const byStage: Record<string, number> = {}
  let submitted = 0
  let duplicates = 0
  for (const r of rows) {
    if (r.completed) submitted++
    if (r.possible_duplicate) duplicates++
    byStage[r.status] = (byStage[r.status] ?? 0) + 1
    source.set(r.source, (source.get(r.source) ?? 0) + 1)
    for (const x of r.roles ?? []) role.set(x, (role.get(x) ?? 0) + 1)
  }
  return {
    started: rows.length,
    submitted,
    incomplete: rows.length - submitted,
    byRole: HIRING_ROLES.map((r) => ({ id: r.id, label: r.label, count: role.get(r.id) ?? 0 })).filter((r) => r.count > 0),
    bySource: [...source.entries()].map(([s, count]) => ({ source: s, count })).sort((a, b) => b.count - a.count),
    byStage,
    duplicates,
  }
}

export async function distinctSources(staff: Staff): Promise<string[]> {
  const base = getSupabaseAdmin().from("hiring_applications").select("source").limit(10000)
  const { data } = await applyFilters(base, staff, {})
  return [...new Set(((data ?? []) as { source: string }[]).map((r) => r.source))].sort()
}

export async function getApplication(staff: Staff, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const supabase = getSupabaseAdmin()
  const { data: app } = await supabase
    .from("hiring_applications")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  if (!app || !canSeeRecord(staff, app.roles ?? [])) return null
  delete (app as Record<string, unknown>).resume_token_hash

  const [{ data: events }, { data: bookings }, { data: dupes }] = await Promise.all([
    supabase.from("hiring_application_events").select("id, event_type, from_stage, to_stage, actor, detail, created_at").eq("application_id", id).order("created_at", { ascending: false }),
    supabase
      .from("hiring_bookings")
      .select("id, role, booking_type, status, start_date, end_date, scheduled_days, retainer_periods, hours_on_site, overtime_hours, worker_day_rate_snapshot, client_day_rate_snapshot, worker_pay_total, client_charge_total, agreement_clause_version, confirmed_at, created_by, created_at")
      .eq("application_id", id)
      .order("created_at", { ascending: false }),
    can.manageDuplicates(staff) && (app.mobile || app.email)
      ? supabase
          .from("hiring_applications")
          .select("id, confirmation_number, legal_name, status, submitted_at")
          .neq("id", id)
          .or([app.mobile ? `mobile.eq.${app.mobile}` : null, app.email ? `email.eq.${app.email}` : null].filter(Boolean).join(","))
          .limit(10)
      : Promise.resolve({ data: [] as { id: string; confirmation_number: string | null; legal_name: string | null; status: string; submitted_at: string | null }[] }),
  ])

  const showClient = can.seeClientRates(staff)
  const safeBookings = (bookings ?? []).map((b) =>
    showClient ? b : { ...b, client_day_rate_snapshot: null, client_charge_total: null },
  )
  return { app, events: events ?? [], bookings: safeBookings, dupes: dupes ?? [] }
}

export type RateCard = {
  id: string
  role: string
  role_label: string
  worker_day_rate: number
  client_day_rate: number | null
  effective_from: string
  active: boolean
  created_by: string
  created_at: string
}

export async function getRateCards(staff: Staff, opts: { includeHistory?: boolean } = {}): Promise<RateCard[]> {
  let q = getSupabaseAdmin()
    .from("hiring_rate_cards")
    .select("id, role, role_label, worker_day_rate, client_day_rate, effective_from, active, created_by, created_at")
    .order("role")
    .order("effective_from", { ascending: false })
  if (!opts.includeHistory) q = q.eq("active", true)
  const { data } = await q
  const allowed = visibleRateRoles(staff)
  const showClient = can.seeClientRates(staff)
  return ((data ?? []) as RateCard[])
    .filter((r) => allowed === null || allowed.includes(r.role))
    .map((r) => ({ ...r, worker_day_rate: Number(r.worker_day_rate), client_day_rate: showClient ? Number(r.client_day_rate) : null }))
}

/** Full rows for CSV/JSON export, respecting lane scope. Sensitive internals excluded. */
export async function exportRows(staff: Staff, f: ListFilters) {
  const base = getSupabaseAdmin()
    .from("hiring_applications")
    .select(
      "id, confirmation_number, status, source, source_history, kiosk, started_at, submitted_at, completed, consent_at, consent_version, owner_head, next_step, next_step_date, duplicate_of, possible_duplicate, legal_name, preferred_name, mobile, text_ok, email, city, zip, roles, availability, earliest_start, transportation, referral_source, referral_detail, why_think_easy, supplements, notes, hubspot_synced_at, created_at, updated_at",
    )
    .order("started_at", { ascending: true })
    .limit(10000)
  const { data, error } = await applyFilters(base, staff, f)
  if (error) throw new Error("export-failed")
  const apps = (data ?? []) as Record<string, unknown>[]
  if (!apps.length) return { apps, events: [], bookings: [] }

  const ids = apps.map((a) => a.id as string)
  const supabase = getSupabaseAdmin()
  const [{ data: events }, { data: bookings }] = await Promise.all([
    supabase.from("hiring_application_events").select("application_id, event_type, from_stage, to_stage, actor, detail, created_at").in("application_id", ids).order("created_at"),
    supabase
      .from("hiring_bookings")
      .select("application_id, role, booking_type, status, start_date, end_date, scheduled_days, retainer_periods, hours_on_site, overtime_hours, rate_card_id, worker_day_rate_snapshot, client_day_rate_snapshot, worker_pay_total, client_charge_total, agreement_clause_version, confirmed_at, created_at")
      .in("application_id", ids),
  ])
  const showClient = can.seeClientRates(staff)
  return {
    apps,
    events: events ?? [],
    bookings: (bookings ?? []).map((b) => {
      if (showClient) return b
      const { client_day_rate_snapshot: _c, client_charge_total: _t, ...rest } = b
      return rest
    }),
  }
}
