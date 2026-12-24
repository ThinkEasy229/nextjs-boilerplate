import "server-only"

import { notFound, redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { LANES, type Lane, type OwnerHead } from "./config"

export type StaffRole = "admin" | "pipeline_admin" | "schedule_report" | "lane_head"

export interface Staff {
  id: string
  email: string
  displayName: string
  role: StaffRole
  lane: Lane | null
  ownerHead: OwnerHead | null
  notifyMode: "instant" | "digest" | "off"
}

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Full admin",
  pipeline_admin: "Pipeline admin",
  schedule_report: "Schedule / report",
  lane_head: "Lane head",
}

/** Resolves the signed-in Clerk user to an active hiring staff row, or null. */
export async function getStaff(): Promise<Staff | null> {
  const session = await getSessionUser()
  const email = session?.email?.trim().toLowerCase()
  if (!email) return null

  const { data, error } = await getSupabaseAdmin()
    .from("hiring_staff_users")
    .select("id, email, display_name, role, lane, owner_head, notify_mode")
    .eq("email", email)
    .eq("active", true)
    .maybeSingle()
  if (error || !data) return null

  return {
    id: data.id,
    email: data.email,
    displayName: data.display_name,
    role: data.role,
    lane: data.lane,
    ownerHead: data.owner_head,
    notifyMode: data.notify_mode,
  }
}

/** For pages: signed-out users go to sign-in; signed-in non-staff get a 404. */
export async function requireStaff(returnTo = "/admin/applications"): Promise<Staff> {
  const session = await getSessionUser()
  if (!session) redirect(`/sign-in?redirect_url=${encodeURIComponent(returnTo)}`)
  const staff = await getStaff()
  if (!staff) notFound()
  return staff
}

export const can = {
  seeAllLanes: (s: Staff) => s.role !== "lane_head",
  seeClientRates: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin" || s.role === "schedule_report",
  changeStage: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin" || s.role === "lane_head",
  editNotes: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin" || s.role === "lane_head",
  assignOwner: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin",
  manageDuplicates: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin",
  manageBookings: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin",
  markHubspot: (s: Staff) => s.role === "admin" || s.role === "pipeline_admin",
  editRates: (s: Staff) => s.role === "admin",
  manageStaff: (s: Staff) => s.role === "admin",
  export: (_s: Staff) => true,
}

export function laneRoles(staff: Staff): string[] | null {
  if (can.seeAllLanes(staff)) return null
  return staff.lane ? LANES[staff.lane].roles : []
}

export function canSeeRecord(staff: Staff, roles: string[]): boolean {
  const allowed = laneRoles(staff)
  return allowed === null || roles.some((r) => allowed.includes(r))
}

/** Rate-card roles whose worker pay a lane head may see. */
export function visibleRateRoles(staff: Staff): string[] | null {
  return laneRoles(staff)
}
