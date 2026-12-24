"use server"

import { revalidatePath } from "next/cache"
import { requireRole } from "@/lib/auth"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { getActiveSession } from "@/lib/driver-tracking-data"

import type { Role } from "@/lib/roles"

const DRIVER_ROLES: Role[] = ["owner", "manager", "hr_admin", "recruiter", "driver", "employee"]

type StartRouteInput = {
  campaignLabel?: string
  clientOrg?: string
  consent: boolean
  startLat?: number
  startLng?: number
}

export async function startRoute(input: StartRouteInput) {
  const { userId, fullName: name, email } = await requireRole(DRIVER_ROLES)

  if (!input.consent) {
    return { ok: false as const, error: "You must consent to location sharing to start a route." }
  }

  const existing = await getActiveSession(userId)
  if (existing) {
    return { ok: false as const, error: "You already have an active route. End it before starting another." }
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_route_sessions")
    .insert({
      clerk_user_id: userId,
      driver_name: name ?? null,
      driver_email: email ?? null,
      campaign_label: input.campaignLabel?.trim() || null,
      client_org: input.clientOrg?.trim() || null,
      status: "active",
      consent_at: new Date().toISOString(),
      started_at: new Date().toISOString(),
      start_lat: input.startLat ?? null,
      start_lng: input.startLng ?? null,
      last_lat: input.startLat ?? null,
      last_lng: input.startLng ?? null,
    })
    .select("id, share_token")
    .single()

  if (error) return { ok: false as const, error: "Could not start the route." }

  // Two simultaneous starts can both pass the check above. Keep the earliest active
  // session and end this one if another was created first.
  const { data: actives } = await supabase
    .from("driver_route_sessions")
    .select("id, started_at")
    .eq("clerk_user_id", userId)
    .eq("status", "active")
    .order("started_at", { ascending: true })
    .order("id", { ascending: true })
  if (actives && actives.length > 1 && actives[0].id !== data.id) {
    await supabase
      .from("driver_route_sessions")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", data.id)
    return { ok: false as const, error: "You already have an active route. End it before starting another." }
  }

  revalidatePath("/ops/route")
  return { ok: true as const, sessionId: data.id as string, shareToken: data.share_token as string }
}

export async function endRoute(sessionId: string) {
  const { userId } = await requireRole(DRIVER_ROLES)

  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("driver_route_sessions")
    .update({ status: "ended", ended_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("clerk_user_id", userId)
    .eq("status", "active")

  if (error) return { ok: false as const, error: error.message }

  revalidatePath("/ops/tracking")
  return { ok: true as const }
}
