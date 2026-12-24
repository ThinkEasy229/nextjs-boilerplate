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

  // Update running totals with compare-and-swap on ping_count so concurrent pings
  // can't overwrite each other's distance and count.
  let current = session
  for (let attempt = 0; attempt < 4; attempt++) {
    const prevLat = current.last_lat as number | null
    const prevLng = current.last_lng as number | null
    const addedKm = prevLat !== null && prevLng !== null ? haversineKm(prevLat, prevLng, lat, lng) : 0
    const label = areaLabel(lat, lng)
    const areas: string[] = Array.isArray(current.areas) ? (current.areas as string[]) : []
    const nextAreas = areas.includes(label) ? areas : [...areas, label].slice(-40)
    const prevCount = (current.ping_count as number | null) ?? 0

    let update = supabase
      .from("driver_route_sessions")
      .update({
        last_lat: lat,
        last_lng: lng,
        distance_km: Number(current.distance_km ?? 0) + addedKm,
        ping_count: prevCount + 1,
        areas: nextAreas,
      })
      .eq("id", sessionId)
      .eq("status", "active")
    update = current.ping_count === null ? update.is("ping_count", null) : update.eq("ping_count", prevCount)
    const { data: updated, error: updateError } = await update.select("id")
    if (updateError) return NextResponse.json({ error: "Could not update route totals." }, { status: 500 })
    if (updated && updated.length > 0) return NextResponse.json({ ok: true })

    const { data: fresh } = await supabase
      .from("driver_route_sessions")
      .select("id, clerk_user_id, status, last_lat, last_lng, distance_km, ping_count, areas")
      .eq("id", sessionId)
      .maybeSingle()
    if (!fresh || fresh.status !== "active") {
      return NextResponse.json({ error: "Route session is not active." }, { status: 409 })
    }
    current = fresh
  }

  return NextResponse.json({ error: "Too many simultaneous updates. Try again." }, { status: 409 })
}
