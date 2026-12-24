import { NextResponse } from "next/server"
import { authorize } from "@/lib/auth"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { haversineKm } from "@/lib/driver-tracking-data"
import type { Role } from "@/lib/roles"

const DRIVER_ROLES: Role[] = ["owner", "manager", "hr_admin", "recruiter", "driver", "employee"]

/** Coarse area label from coordinates, kept privacy-minimal (no reverse geocode). */
function areaLabel(lat: number, lng: number): string {
  return `${lat.toFixed(2)}, ${lng.toFixed(2)}`
}

export async function POST(request: Request) {
  const auth = await authorize(DRIVER_ROLES)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  let body: { sessionId?: string; lat?: number; lng?: number; accuracy?: number }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const { sessionId, lat, lng, accuracy } = body
  if (
    typeof sessionId !== "string" ||
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json({ error: "Invalid coordinates." }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Verify the session belongs to this user and is still active.
  const { data: session, error: sessionError } = await supabase
    .from("driver_route_sessions")
    .select("id, clerk_user_id, status, last_lat, last_lng, distance_km, ping_count, areas")
    .eq("id", sessionId)
    .maybeSingle()

  if (sessionError) return NextResponse.json({ error: sessionError.message }, { status: 500 })
  if (!session) return NextResponse.json({ error: "Route session not found." }, { status: 404 })
  if (session.clerk_user_id !== auth.user.userId) {
    return NextResponse.json({ error: "You do not own this route session." }, { status: 403 })
  }
  if (session.status !== "active") {
    return NextResponse.json({ error: "Route session is not active." }, { status: 409 })
  }

  const { error: pingError } = await supabase.from("driver_route_pings").insert({
    session_id: sessionId,
    lat,
    lng,
    accuracy: typeof accuracy === "number" && Number.isFinite(accuracy) ? accuracy : null,
    recorded_at: new Date().toISOString(),
  })
  if (pingError) return NextResponse.json({ error: pingError.message }, { status: 500 })

  // Update running totals on the session.
  const prevLat = session.last_lat as number | null
  const prevLng = session.last_lng as number | null
  const addedKm = prevLat !== null && prevLng !== null ? haversineKm(prevLat, prevLng, lat, lng) : 0
  const label = areaLabel(lat, lng)
  const areas: string[] = Array.isArray(session.areas) ? (session.areas as string[]) : []
  const nextAreas = areas.includes(label) ? areas : [...areas, label].slice(-40)

  const { error: updateError } = await supabase
    .from("driver_route_sessions")
    .update({
      last_lat: lat,
      last_lng: lng,
      distance_km: Number(session.distance_km ?? 0) + addedKm,
      ping_count: (session.ping_count ?? 0) + 1,
      areas: nextAreas,
    })
    .eq("id", sessionId)
    .eq("status", "active")
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
