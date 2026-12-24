"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { LANES, OWNER_HEADS, STAGE_IDS, stageLabel, ownerLabel } from "@/lib/hiring/config"
import { notifyAssignment } from "@/lib/hiring/notify"
import { computeTotal, type BookingType } from "@/lib/hiring/rates"
import { can, canSeeRecord, getStaff, type Staff } from "@/lib/hiring/staff"

export type ActionState = { ok: boolean; message: string } | null

const SEARCH_COOKIE = "hiring_q"

async function staffOrThrow(): Promise<Staff> {
  const staff = await getStaff()
  if (!staff) throw new Error("not-authorized")
  return staff
}

async function loadVisible(staff: Staff, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const { data } = await getSupabaseAdmin()
    .from("hiring_applications")
    .select("id, status, roles, owner_head, confirmation_number, notes, next_step, next_step_date")
    .eq("id", id)
    .maybeSingle()
  return data && canSeeRecord(staff, data.roles ?? []) ? data : null
}

const actorOf = (s: Staff) => `${s.displayName} <${s.email}>`

/** Search terms (names, phones, emails) live in a short-lived httpOnly cookie, never the URL. */
export async function setSearchAction(formData: FormData) {
  const staff = await getStaff()
  if (!staff) return
  const q = String(formData.get("q") ?? "").trim().slice(0, 100)
  const jar = await cookies()
  if (q) jar.set(SEARCH_COOKIE, q, { httpOnly: true, secure: true, sameSite: "lax", path: "/admin", maxAge: 60 * 60 * 8 })
  else jar.delete({ name: SEARCH_COOKIE, path: "/admin" })
  const qs = String(formData.get("qs") ?? "")
  redirect(`/admin/applications${/^[\w=&%.-]*$/.test(qs) && qs ? `?${qs}` : ""}`)
}

export async function getSearchTerm() {
  return (await cookies()).get(SEARCH_COOKIE)?.value
}

const recordSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STAGE_IDS as [string, ...string[]]),
  next_step: z.string().trim().max(300),
  next_step_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
  owner_head: z.string().optional(),
  reason: z.string().trim().max(500).optional(),
})

export async function updateRecordAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  const parsed = recordSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    next_step: formData.get("next_step") ?? "",
    next_step_date: formData.get("next_step_date") ?? "",
    owner_head: formData.get("owner_head") ?? undefined,
    reason: formData.get("reason") ?? undefined,
  })
  if (!parsed.success) return { ok: false, message: "Please check the stage, next step, and date." }
  const input = parsed.data
  const current = await loadVisible(staff, input.id)
  if (!current) return { ok: false, message: "Record not found." }

  const stageChanged = input.status !== current.status
  const ownerRequested = input.owner_head !== undefined && input.owner_head !== (current.owner_head ?? "")
  if (stageChanged && !can.changeStage(staff)) return { ok: false, message: "Your role cannot change stages." }
  if (ownerRequested && !can.assignOwner(staff)) return { ok: false, message: "Your role cannot reassign owners." }
  if (ownerRequested && input.owner_head && !OWNER_HEADS.some((o) => o.id === input.owner_head)) {
    return { ok: false, message: "Unknown owner." }
  }
  if (!input.next_step || !input.next_step_date) {
    return { ok: false, message: "Next step and next-step date are both required to save." }
  }
  if (stageChanged && input.status === "not_now" && !input.reason) {
    return { ok: false, message: "Please log a reason for Not Now." }
  }

  const now = new Date().toISOString()
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("hiring_applications")
    .update({
      status: input.status,
      next_step: input.next_step,
      next_step_date: input.next_step_date,
      ...(ownerRequested ? { owner_head: input.owner_head || null } : {}),
      updated_at: now,
    })
    .eq("id", input.id)
  if (error) return { ok: false, message: "Could not save. Please try again." }

  const events: Record<string, unknown>[] = []
  if (stageChanged) {
    events.push({
      application_id: input.id,
      event_type: "stage_change",
      from_stage: current.status,
      to_stage: input.status,
      actor: actorOf(staff),
      detail: `${stageLabel(current.status)} → ${stageLabel(input.status)}. Next: ${input.next_step} (${input.next_step_date})${input.reason ? `. Reason: ${input.reason}` : ""}`,
    })
  } else if (input.next_step !== current.next_step || input.next_step_date !== current.next_step_date) {
    events.push({ application_id: input.id, event_type: "note", actor: actorOf(staff), detail: `Next step set: ${input.next_step} (${input.next_step_date})` })
  }
  if (ownerRequested) {
    events.push({
      application_id: input.id,
      event_type: "assignment",
      actor: actorOf(staff),
      detail: `${ownerLabel(current.owner_head)} → ${ownerLabel(input.owner_head || null)}`,
    })
  }
  if (events.length) await supabase.from("hiring_application_events").insert(events)
  if (ownerRequested && input.owner_head) await notifyAssignment(input.id, current.confirmation_number, input.owner_head)

  revalidatePath(`/admin/applications/${input.id}`)
  revalidatePath("/admin/applications")
  return { ok: true, message: "Saved." }
}

export async function saveNotesAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.editNotes(staff)) return { ok: false, message: "Your role cannot edit notes." }
  const id = String(formData.get("id") ?? "")
  const notes = String(formData.get("notes") ?? "").slice(0, 10000)
  const current = await loadVisible(staff, id)
  if (!current) return { ok: false, message: "Record not found." }
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("hiring_applications").update({ notes, updated_at: new Date().toISOString() }).eq("id", id)
  if (error) return { ok: false, message: "Could not save notes." }
  await supabase.from("hiring_application_events").insert({ application_id: id, event_type: "note", actor: actorOf(staff), detail: "Notes updated" })
  revalidatePath(`/admin/applications/${id}`)
  return { ok: true, message: "Notes saved." }
}

export async function resolveDuplicateAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.manageDuplicates(staff)) return { ok: false, message: "Only Mrs. Wade or Zay can merge duplicates." }
  const id = String(formData.get("id") ?? "")
  const mode = String(formData.get("mode") ?? "")
  const primaryId = String(formData.get("primary_id") ?? "")
  const current = await loadVisible(staff, id)
  if (!current) return { ok: false, message: "Record not found." }
  const supabase = getSupabaseAdmin()

  if (mode === "clear") {
    await supabase.from("hiring_applications").update({ possible_duplicate: false, updated_at: new Date().toISOString() }).eq("id", id)
    await supabase.from("hiring_application_events").insert({ application_id: id, event_type: "merged", actor: actorOf(staff), detail: "Reviewed: not a duplicate / merge confirmed" })
  } else if (mode === "mark") {
    if (!/^[0-9a-f-]{36}$/i.test(primaryId) || primaryId === id) return { ok: false, message: "Pick the record to keep." }
    const primary = await loadVisible(staff, primaryId)
    if (!primary) return { ok: false, message: "Record to keep not found." }
    await supabase
      .from("hiring_applications")
      .update({ duplicate_of: primaryId, possible_duplicate: false, status: "not_now", next_step: "Duplicate — see kept record", next_step_date: new Date().toISOString().slice(0, 10), updated_at: new Date().toISOString() })
      .eq("id", id)
    await supabase.from("hiring_application_events").insert([
      { application_id: id, event_type: "merged", actor: actorOf(staff), detail: `Marked duplicate of ${primary.confirmation_number ?? primaryId}` },
      { application_id: primaryId, event_type: "merged", actor: actorOf(staff), detail: `Absorbed duplicate ${current.confirmation_number ?? id}` },
    ])
  } else return { ok: false, message: "Unknown action." }

  revalidatePath(`/admin/applications/${id}`)
  revalidatePath("/admin/applications")
  return { ok: true, message: "Duplicate review saved." }
}

export async function markHubspotSyncedAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.markHubspot(staff)) return { ok: false, message: "Your role cannot mark HubSpot sync." }
  const id = String(formData.get("id") ?? "")
  if (!(await loadVisible(staff, id))) return { ok: false, message: "Record not found." }
  const now = new Date().toISOString()
  const supabase = getSupabaseAdmin()
  await supabase.from("hiring_applications").update({ hubspot_synced_at: now, updated_at: now }).eq("id", id)
  await supabase.from("hiring_application_events").insert({ application_id: id, event_type: "hubspot_synced", actor: actorOf(staff), detail: "Marked imported to HubSpot" })
  revalidatePath(`/admin/applications/${id}`)
  return { ok: true, message: "Marked as synced to HubSpot." }
}

const bookingSchema = z
  .object({
    id: z.string().uuid(),
    role: z.string().min(1).max(60),
    booking_type: z.enum(["day", "half_day", "weekly_retainer", "monthly_retainer"]),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    scheduled_days: z.coerce.number().int().min(0).max(366),
    retainer_periods: z.coerce.number().int().min(0).max(52),
    hours_on_site: z.coerce.number().min(0).max(5000),
    overtime_hours: z.coerce.number().min(0).max(2000),
  })
  .refine((b) => b.end_date >= b.start_date, { message: "End date must be on or after start date." })
  .refine((b) => (b.booking_type === "day" || b.booking_type === "half_day" ? b.scheduled_days > 0 : b.retainer_periods > 0), {
    message: "Enter the number of days (day/half-day) or retainer periods (weekly/monthly).",
  })

export async function createBookingAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.manageBookings(staff)) return { ok: false, message: "Your role cannot create bookings." }
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the booking fields." }
  const b = parsed.data
  const app = await loadVisible(staff, b.id)
  if (!app) return { ok: false, message: "Record not found." }
  if (app.status !== "campaign_ready" && app.status !== "assigned") {
    return { ok: false, message: "Bookings are only for Campaign-Ready or Assigned / Active people." }
  }

  const supabase = getSupabaseAdmin()
  const { data: card } = await supabase
    .from("hiring_rate_cards")
    .select("id, worker_day_rate, client_day_rate")
    .eq("role", b.role)
    .eq("active", true)
    .maybeSingle()
  if (!card) return { ok: false, message: "No active rate card for that role." }

  const input = {
    bookingType: b.booking_type as BookingType,
    scheduledDays: b.scheduled_days,
    retainerPeriods: b.retainer_periods,
    overtimeHours: b.booking_type === "half_day" ? 0 : b.overtime_hours,
  }
  const worker = computeTotal(Number(card.worker_day_rate), input)
  const client = computeTotal(Number(card.client_day_rate), input)

  const { error } = await supabase.from("hiring_bookings").insert({
    application_id: b.id,
    role: b.role,
    booking_type: b.booking_type,
    start_date: b.start_date,
    end_date: b.end_date,
    scheduled_days: b.scheduled_days,
    retainer_periods: b.retainer_periods,
    hours_on_site: b.hours_on_site,
    overtime_hours: input.overtimeHours,
    rate_card_id: card.id,
    worker_day_rate_snapshot: card.worker_day_rate,
    client_day_rate_snapshot: card.client_day_rate,
    worker_pay_total: worker,
    client_charge_total: client,
    created_by: actorOf(staff),
  })
  if (error) return { ok: false, message: "Could not save the booking." }
  await supabase.from("hiring_application_events").insert({ application_id: b.id, event_type: "booking", actor: actorOf(staff), detail: `Draft booking: ${b.booking_type}, ${b.start_date} to ${b.end_date}` })
  revalidatePath(`/admin/applications/${b.id}`)
  return { ok: true, message: "Draft booking saved with rate snapshot." }
}

export async function confirmBookingAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.manageBookings(staff)) return { ok: false, message: "Your role cannot confirm bookings." }
  const bookingId = String(formData.get("booking_id") ?? "")
  const appId = String(formData.get("id") ?? "")
  if (!(await loadVisible(staff, appId))) return { ok: false, message: "Record not found." }
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("hiring_bookings")
    .update({ status: "confirmed", confirmed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("id", bookingId)
    .eq("application_id", appId)
    .eq("status", "draft")
    .select("id")
  if (error || !data?.length) return { ok: false, message: "Booking not found or already confirmed." }
  await supabase.from("hiring_application_events").insert({ application_id: appId, event_type: "booking", actor: actorOf(staff), detail: "Booking confirmed — totals locked" })
  revalidatePath(`/admin/applications/${appId}`)
  return { ok: true, message: "Booking confirmed. Totals are now locked." }
}

const rateSchema = z.object({
  role: z.string().min(1).max(60),
  worker_day_rate: z.coerce.number().positive().max(10000),
  client_day_rate: z.coerce.number().positive().max(20000),
  effective_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

/** New effective-dated rate row; old row is deactivated, never edited. Confirmed bookings keep their snapshot. */
export async function addRateCardAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.editRates(staff)) return { ok: false, message: "Only Zay can change rate cards." }
  const parsed = rateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: "Please enter valid rates and a date." }
  const r = parsed.data
  const supabase = getSupabaseAdmin()
  const { data: current } = await supabase.from("hiring_rate_cards").select("id, role_label").eq("role", r.role).eq("active", true).maybeSingle()
  if (!current) return { ok: false, message: "Unknown rate-card role." }
  // Only the request that actually deactivates the current row may insert its replacement,
  // so two simultaneous saves can't leave two active rates for one role.
  const { data: retired, error: retireError } = await supabase
    .from("hiring_rate_cards")
    .update({ active: false })
    .eq("id", current.id)
    .eq("active", true)
    .select("id")
  if (retireError) return { ok: false, message: "Could not save the new rate." }
  if (!retired || retired.length === 0) {
    return { ok: false, message: "This rate was just changed by someone else. Refresh and try again." }
  }
  const { error } = await supabase.from("hiring_rate_cards").insert({
    role: r.role,
    role_label: current.role_label,
    worker_day_rate: r.worker_day_rate,
    client_day_rate: r.client_day_rate,
    effective_from: r.effective_from,
    created_by: actorOf(staff),
  })
  if (error) {
    await supabase.from("hiring_rate_cards").update({ active: true }).eq("id", current.id)
    return { ok: false, message: "Could not save the new rate." }
  }
  revalidatePath("/admin/applications/rates")
  return { ok: true, message: "New rate saved. History preserved." }
}

const staffSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  display_name: z.string().trim().min(2).max(60),
  role: z.enum(["admin", "pipeline_admin", "schedule_report", "lane_head"]),
  lane: z.enum(["", ...(Object.keys(LANES) as [string, ...string[]])]),
  owner_head: z.enum(["", ...(OWNER_HEADS.map((o) => o.id) as [string, ...string[]])]),
  notify_mode: z.enum(["instant", "digest", "off"]),
})

export async function upsertStaffAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.manageStaff(staff)) return { ok: false, message: "Only Zay can manage staff access." }
  const parsed = staffSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: "Please check the email, name, and role." }
  const s = parsed.data
  if (s.role === "lane_head" && !s.lane) return { ok: false, message: "Lane heads need a lane." }
  const { error } = await getSupabaseAdmin()
    .from("hiring_staff_users")
    .upsert(
      {
        email: s.email,
        display_name: s.display_name,
        role: s.role,
        lane: s.role === "lane_head" ? s.lane : null,
        owner_head: s.owner_head || null,
        notify_mode: s.notify_mode,
        active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    )
  if (error) return { ok: false, message: "Could not save staff access." }
  revalidatePath("/admin/applications/staff")
  return { ok: true, message: `${s.display_name} saved.` }
}

export async function deactivateStaffAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  if (!can.manageStaff(staff)) return { ok: false, message: "Only Zay can manage staff access." }
  const email = String(formData.get("email") ?? "").toLowerCase()
  if (email === staff.email) return { ok: false, message: "You cannot remove your own access." }
  await getSupabaseAdmin().from("hiring_staff_users").update({ active: false, updated_at: new Date().toISOString() }).eq("email", email)
  revalidatePath("/admin/applications/staff")
  return { ok: true, message: "Access removed." }
}

export async function setMyNotifyModeAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await staffOrThrow()
  const mode = String(formData.get("notify_mode") ?? "")
  if (!["instant", "digest", "off"].includes(mode)) return { ok: false, message: "Unknown option." }
  await getSupabaseAdmin().from("hiring_staff_users").update({ notify_mode: mode, updated_at: new Date().toISOString() }).eq("id", staff.id)
  revalidatePath("/admin/applications")
  return { ok: true, message: "Notification preference saved." }
}
