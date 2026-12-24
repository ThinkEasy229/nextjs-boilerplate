import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"

export interface TimeClockEntry {
  id: string
  clerkUserId: string
  employeeName: string | null
  employeeEmail: string | null
  clockIn: string
  clockOut: string | null
  note: string | null
  createdAt: string
  /** Worked minutes; for an open entry this is measured up to "now". */
  minutes: number
  open: boolean
}

type TimeClockRow = {
  id: string
  clerk_user_id: string
  employee_name: string | null
  employee_email: string | null
  clock_in: string
  clock_out: string | null
  note: string | null
  created_at: string
}

function mapEntry(row: TimeClockRow): TimeClockEntry {
  const start = new Date(row.clock_in).getTime()
  const end = row.clock_out ? new Date(row.clock_out).getTime() : Date.now()
  const minutes = Math.max(0, Math.round((end - start) / 60000))
  return {
    id: row.id,
    clerkUserId: row.clerk_user_id,
    employeeName: row.employee_name,
    employeeEmail: row.employee_email,
    clockIn: row.clock_in,
    clockOut: row.clock_out,
    note: row.note,
    createdAt: row.created_at,
    minutes,
    open: row.clock_out === null,
  }
}

/** The user's currently-open shift, if any. */
export async function getOpenEntry(clerkUserId: string): Promise<TimeClockEntry | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_clock_entries")
    .select("id, clerk_user_id, employee_name, employee_email, clock_in, clock_out, note, created_at")
    .eq("clerk_user_id", clerkUserId)
    .is("clock_out", null)
    .order("clock_in", { ascending: false })
    .maybeSingle()
  if (error) throw new Error(`Could not check your clock status: ${error.message}`)
  return data ? mapEntry(data as TimeClockRow) : null
}

/** Recent entries for one user (most recent first). */
export async function listEntriesForUser(clerkUserId: string, limit = 60): Promise<TimeClockEntry[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_clock_entries")
    .select("id, clerk_user_id, employee_name, employee_email, clock_in, clock_out, note, created_at")
    .eq("clerk_user_id", clerkUserId)
    .order("clock_in", { ascending: false })
    .limit(limit)
  if (error) throw new Error(`Could not load your time entries: ${error.message}`)
  return (data as TimeClockRow[]).map(mapEntry)
}

/** All entries across staff (admin/manager view), most recent first. */
export async function listAllEntries(limit = 200): Promise<TimeClockEntry[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_clock_entries")
    .select("id, clerk_user_id, employee_name, employee_email, clock_in, clock_out, note, created_at")
    .order("clock_in", { ascending: false })
    .limit(limit)
  if (error) throw new Error(`Could not load time entries: ${error.message}`)
  return (data as TimeClockRow[]).map(mapEntry)
}

export interface ClockInInput {
  clerkUserId: string
  employeeName: string | null
  employeeEmail: string | null
  note?: string | null
}

/**
 * Opens a new shift for the user. Guards against a double clock-in: if an open
 * entry already exists it is returned unchanged instead of creating a second.
 */
export async function clockIn(input: ClockInInput): Promise<{ entry: TimeClockEntry; alreadyOpen: boolean }> {
  const existing = await getOpenEntry(input.clerkUserId)
  if (existing) return { entry: existing, alreadyOpen: true }

  const supabase = getSupabaseAdmin()
  const note = (input.note ?? "").trim()
  const { data, error } = await supabase
    .from("time_clock_entries")
    .insert({
      clerk_user_id: input.clerkUserId,
      employee_name: input.employeeName,
      employee_email: input.employeeEmail,
      note: note.length ? note : null,
    })
    .select("id, clerk_user_id, employee_name, employee_email, clock_in, clock_out, note, created_at")
    .single()
  if (error) throw new Error(`Could not clock in: ${error.message}`)
  return { entry: mapEntry(data as TimeClockRow), alreadyOpen: false }
}

/**
 * Closes the user's open shift. Scoped to the caller's own clerk id so a user
 * can only ever close their own entry.
 */
export async function clockOut(clerkUserId: string): Promise<TimeClockEntry | null> {
  const open = await getOpenEntry(clerkUserId)
  if (!open) return null

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_clock_entries")
    .update({ clock_out: new Date().toISOString() })
    .eq("id", open.id)
    .eq("clerk_user_id", clerkUserId)
    .is("clock_out", null)
    .select("id, clerk_user_id, employee_name, employee_email, clock_in, clock_out, note, created_at")
    .single()
  if (error) throw new Error(`Could not clock out: ${error.message}`)
  return mapEntry(data as TimeClockRow)
}

/** Sums worked minutes for entries whose clock-in falls on/after `since`. */
export function totalMinutesSince(entries: TimeClockEntry[], since: Date): number {
  const cutoff = since.getTime()
  return entries.reduce((sum, e) => (new Date(e.clockIn).getTime() >= cutoff ? sum + e.minutes : sum), 0)
}
