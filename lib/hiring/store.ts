import "server-only"

import { createHash, randomBytes } from "node:crypto"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { CONSENT_VERSION, NEXT_STEP_PROMISE, type Track } from "./config"
import type { GeneralForm, GeneralParsed, SupplementValues } from "./schema"

const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex")
const newToken = () => randomBytes(32).toString("base64url")

/** Returns true when the call is allowed. Fails open only on infrastructure errors, never silently on abuse. */
export async function rateLimit(key: string, windowSeconds: number, max: number): Promise<boolean> {
  const { data, error } = await getSupabaseAdmin().rpc("hiring_rate_limit_hit", {
    p_key: createHash("sha256").update(key).digest("hex"),
    p_window_seconds: windowSeconds,
    p_max: max,
  })
  if (error) return true
  return data === true
}

function addDays(date: Date, days: number) {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

type DraftColumns = Partial<{
  legal_name: string
  preferred_name: string | null
  mobile: string
  text_ok: boolean
  email: string
  city: string | null
  zip: string | null
  roles: string[]
  availability: Record<string, boolean>
  earliest_start: string | null
  transportation: boolean | null
  referral_source: string | null
  referral_detail: string | null
  why_think_easy: string | null
}>

/** Maps leniently-validated partial form input onto columns (contact fields are already validated). */
export function draftColumns(contact: { legal_name: string; preferred_name: string; mobile: string; text_ok: "yes" | "no"; email: string }, rest: Partial<GeneralForm>): DraftColumns {
  const s = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null)
  const yn = (v: unknown) => (v === "yes" ? true : v === "no" ? false : null)
  const iso = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)
  return {
    legal_name: contact.legal_name,
    preferred_name: contact.preferred_name || null,
    mobile: contact.mobile,
    text_ok: contact.text_ok === "yes",
    email: contact.email,
    city: s(rest.city, 80),
    zip: typeof rest.zip === "string" && /^\d{5}$/.test(rest.zip.trim()) ? rest.zip.trim() : null,
    roles: Array.isArray(rest.roles) ? rest.roles.filter((r) => typeof r === "string").slice(0, 12) : [],
    availability: {
      weekdays: rest.avail_weekdays === true,
      evenings: rest.avail_evenings === true,
      weekends: rest.avail_weekends === true,
      ...(yn(rest.overnight_travel) === null ? {} : { overnight_travel: yn(rest.overnight_travel) as boolean }),
    },
    earliest_start: iso(rest.earliest_start),
    transportation: yn(rest.transportation),
    referral_source: s(rest.referral_source, 20),
    referral_detail: s(rest.referral_detail, 120),
    why_think_easy: s(rest.why_think_easy, 800),
  }
}

export async function createOrUpdateDraft(opts: {
  token: string | null
  columns: DraftColumns
  source: string
  kiosk: boolean
}): Promise<{ token: string }> {
  const supabase = getSupabaseAdmin()
  const expires = new Date(Date.now() + DRAFT_TTL_MS).toISOString()

  if (opts.token) {
    const { data } = await supabase
      .from("hiring_applications")
      .update({ ...opts.columns, resume_expires_at: expires, updated_at: new Date().toISOString() })
      .eq("resume_token_hash", hashToken(opts.token))
      .eq("completed", false)
      .gt("resume_expires_at", new Date().toISOString())
      .select("id")
    if (data?.length) return { token: opts.token }
  }

  const token = newToken()
  const { data, error } = await supabase
    .from("hiring_applications")
    .insert({
      ...opts.columns,
      status: "interest",
      source: opts.source,
      source_history: [{ source: opts.source, at: new Date().toISOString(), note: "started" }],
      kiosk: opts.kiosk,
      resume_token_hash: hashToken(token),
      resume_expires_at: expires,
    })
    .select("id")
    .single()
  if (error) throw new Error("draft-insert-failed")
  await supabase.from("hiring_application_events").insert({ application_id: data.id, event_type: "started", actor: "applicant", detail: `source: ${opts.source}` })
  return { token }
}

export async function loadDraft(token: string) {
  const { data } = await getSupabaseAdmin()
    .from("hiring_applications")
    .select("id, legal_name, preferred_name, mobile, text_ok, email, city, zip, roles, availability, earliest_start, transportation, referral_source, referral_detail, why_think_easy, supplements, source")
    .eq("resume_token_hash", hashToken(token))
    .eq("completed", false)
    .gt("resume_expires_at", new Date().toISOString())
    .maybeSingle()
  return data
}

export async function draftEmailForToken(token: string): Promise<{ id: string; email: string | null } | null> {
  const { data } = await getSupabaseAdmin()
    .from("hiring_applications")
    .select("id, email")
    .eq("resume_token_hash", hashToken(token))
    .eq("completed", false)
    .gt("resume_expires_at", new Date().toISOString())
    .maybeSingle()
  return data
}

export interface SubmitResult {
  id: string
  confirmationNumber: string
  roles: string[]
  updatedExisting: boolean
}

async function nextConfirmationNumber(): Promise<string> {
  const { data, error } = await getSupabaseAdmin().rpc("hiring_next_confirmation_number")
  if (error || typeof data !== "string") throw new Error("confirmation-number-failed")
  return data
}

export async function submitApplication(opts: {
  token: string | null
  general: GeneralParsed
  supplements: Partial<Record<Track, SupplementValues>>
  source: string
  kiosk: boolean
}): Promise<SubmitResult> {
  const supabase = getSupabaseAdmin()
  const now = new Date()
  const nowIso = now.toISOString()
  const g = opts.general

  const supplements: Record<string, unknown> = { ...opts.supplements }
  if (g.roles.includes("other")) supplements.other = { detail: g.other_interest }

  const general = {
    legal_name: g.legal_name,
    preferred_name: g.preferred_name || null,
    mobile: g.mobile,
    text_ok: g.text_ok === "yes",
    email: g.email,
    city: g.city,
    zip: g.zip,
    roles: g.roles,
    availability: {
      weekdays: g.avail_weekdays,
      evenings: g.avail_evenings,
      weekends: g.avail_weekends,
      overnight_travel: g.overnight_travel === "yes",
    },
    earliest_start: g.earliest_start,
    transportation: g.transportation === "yes",
    referral_source: g.referral_source,
    referral_detail: g.referral_detail || null,
    why_think_easy: g.why_think_easy,
    consent_at: nowIso,
    consent_version: CONSENT_VERSION,
    updated_at: nowIso,
  }

  // Locate this applicant's own draft (if any).
  let draft: { id: string; completed: boolean; confirmation_number: string | null; roles: string[] } | null = null
  if (opts.token) {
    const { data } = await supabase
      .from("hiring_applications")
      .select("id, completed, confirmation_number, roles")
      .eq("resume_token_hash", hashToken(opts.token))
      .maybeSingle()
    draft = data
    // Double-submit: already finished with this token.
    if (draft?.completed && draft.confirmation_number) {
      return { id: draft.id, confirmationNumber: draft.confirmation_number, roles: draft.roles, updatedExisting: false }
    }
  }

  // Duplicate check: mobile first, then email. Ignore the applicant's own draft.
  const findBy = async (column: "mobile" | "email", value: string) => {
    let q = supabase
      .from("hiring_applications")
      .select("id, completed, confirmation_number, roles, supplements, source_history, status, email, mobile")
      .eq(column, value)
      .order("completed", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(1)
    if (draft) q = q.neq("id", draft.id)
    const { data } = await q
    return data?.[0] ?? null
  }
  const match = (await findBy("mobile", g.mobile)) ?? (await findBy("email", g.email))
  const matchedOn = match ? (match.mobile === g.mobile ? "mobile" : "email") : null

  if (match) {
    const wasSubmitted = match.completed && !!match.confirmation_number
    const confirmation = match.confirmation_number ?? (await nextConfirmationNumber())
    const mergedRoles = Array.from(new Set([...(match.roles ?? []), ...g.roles]))
    const history = Array.isArray(match.source_history) ? match.source_history : []

    const { error } = await supabase
      .from("hiring_applications")
      .update({
        ...general,
        roles: mergedRoles,
        supplements: { ...(match.supplements ?? {}), ...supplements },
        source_history: [...history, { source: opts.source, at: nowIso, note: wasSubmitted ? `re-applied (matched on ${matchedOn})` : "submitted" }],
        confirmation_number: confirmation,
        completed: true,
        ...(wasSubmitted
          ? { possible_duplicate: true }
          : {
              status: "applied",
              submitted_at: nowIso,
              owner_head: "Wade",
              next_step: "Mrs. Wade phone screen",
              next_step_date: addDays(now, 2),
            }),
        resume_token_hash: null,
        resume_expires_at: null,
      })
      .eq("id", match.id)
    if (error) throw new Error("merge-failed")

    await supabase.from("hiring_application_events").insert(
      wasSubmitted
        ? {
            application_id: match.id,
            event_type: "duplicate_flagged",
            actor: "applicant",
            detail: `Re-applied from source "${opts.source}", matched on ${matchedOn}. Roles now: ${mergedRoles.join(", ")}.${
              matchedOn === "mobile" && match.email !== g.email ? " Email differs — check for a shared phone." : ""
            }`,
          }
        : { application_id: match.id, event_type: "submitted", to_stage: "applied", actor: "applicant", detail: `source: ${opts.source}` },
    )
    if (draft) await supabase.from("hiring_applications").delete().eq("id", draft.id)

    return { id: match.id, confirmationNumber: confirmation, roles: mergedRoles, updatedExisting: wasSubmitted }
  }

  const confirmation = await nextConfirmationNumber()
  const submitted = {
    ...general,
    supplements,
    confirmation_number: confirmation,
    completed: true,
    status: "applied",
    submitted_at: nowIso,
    owner_head: "Wade",
    next_step: "Mrs. Wade phone screen",
    next_step_date: addDays(now, 2),
    resume_token_hash: null,
    resume_expires_at: null,
  }

  let id: string
  if (draft) {
    const { data, error } = await supabase
      .from("hiring_applications")
      .update({
        ...submitted,
        source_history: [{ source: opts.source, at: nowIso, note: "submitted" }],
      })
      .eq("id", draft.id)
      .eq("completed", false)
      .select("id")
    if (error) throw new Error("submit-failed")
    if (!data?.length) {
      const { data: done } = await supabase.from("hiring_applications").select("id, confirmation_number, roles").eq("id", draft.id).single()
      return { id: done!.id, confirmationNumber: done!.confirmation_number, roles: done!.roles, updatedExisting: false }
    }
    id = draft.id
  } else {
    const { data, error } = await supabase
      .from("hiring_applications")
      .insert({
        ...submitted,
        source: opts.source,
        kiosk: opts.kiosk,
        started_at: nowIso,
        source_history: [{ source: opts.source, at: nowIso, note: "submitted" }],
      })
      .select("id")
      .single()
    if (error) throw new Error("submit-failed")
    id = data.id
  }

  await supabase.from("hiring_application_events").insert({
    application_id: id,
    event_type: "submitted",
    from_stage: "interest",
    to_stage: "applied",
    actor: "applicant",
    detail: `source: ${opts.source}. Next step: ${NEXT_STEP_PROMISE}`,
  })

  return { id, confirmationNumber: confirmation, roles: g.roles, updatedExisting: false }
}
