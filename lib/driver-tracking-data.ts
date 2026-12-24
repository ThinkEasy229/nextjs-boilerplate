import "server-only"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export type RouteSession = {
  id: string
  clerkUserId: string
  driverName: string | null
  driverEmail: string | null
  campaignLabel: string | null
  clientOrg: string | null
  status: "active" | "ended"
  consentAt: string
  startedAt: string
  endedAt: string | null
  startLat: number | null
  startLng: number | null
  lastLat: number | null
  lastLng: number | null
  distanceKm: number
  pingCount: number
  areas: string[]
  shareToken: string
}

export type RoutePing = {
  id: string
  lat: number
  lng: number
  accuracy: number | null
  recordedAt: string
}

type SessionRow = {
  id: string
  clerk_user_id: string
  driver_name: string | null
  driver_email: string | null
  campaign_label: string | null
  client_org: string | null
  status: string
  consent_at: string
  started_at: string
  ended_at: string | null
  start_lat: number | null
  start_lng: number | null
  last_lat: number | null
  last_lng: number | null
  distance_km: number
  ping_count: number
  areas: string[] | null
  share_token: string
}

const SESSION_COLUMNS =
  "id, clerk_user_id, driver_name, driver_email, campaign_label, client_org, status, consent_at, started_at, ended_at, start_lat, start_lng, last_lat, last_lng, distance_km, ping_count, areas, share_token"

function mapSession(row: SessionRow): RouteSession {
  return {
    id: row.id,
    clerkUserId: row.clerk_user_id,
    driverName: row.driver_name,
    driverEmail: row.driver_email,
    campaignLabel: row.campaign_label,
    clientOrg: row.client_org,
    status: row.status === "active" ? "active" : "ended",
    consentAt: row.consent_at,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    startLat: row.start_lat,
    startLng: row.start_lng,
    lastLat: row.last_lat,
    lastLng: row.last_lng,
    distanceKm: Number(row.distance_km ?? 0),
    pingCount: row.ping_count ?? 0,
    areas: row.areas ?? [],
    shareToken: row.share_token,
  }
}

/** Haversine distance in km between two lat/lng points. */
export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371
  const dLat = ((bLat - aLat) * Math.PI) / 180
  const dLng = ((bLng - aLng) * Math.PI) / 180
  const lat1 = (aLat * Math.PI) / 180
  const lat2 = (bLat * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export async function getActiveSession(clerkUserId: string): Promise<RouteSession | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_route_sessions")
    .select(SESSION_COLUMNS)
    .eq("clerk_user_id", clerkUserId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapSession(data as SessionRow) : null
}

export async function getRecentSessionsForUser(clerkUserId: string, limit = 10): Promise<RouteSession[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_route_sessions")
    .select(SESSION_COLUMNS)
    .eq("clerk_user_id", clerkUserId)
    .order("started_at", { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data as SessionRow[]).map(mapSession)
}

export async function getAllRecentSessions(limit = 50): Promise<RouteSession[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_route_sessions")
    .select(SESSION_COLUMNS)
    .order("started_at", { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data as SessionRow[]).map(mapSession)
}

export async function getSessionByShareToken(shareToken: string): Promise<RouteSession | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_route_sessions")
    .select(SESSION_COLUMNS)
    .eq("share_token", shareToken)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapSession(data as SessionRow) : null
}

export async function getSessionPings(sessionId: string, limit = 500): Promise<RoutePing[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_route_pings")
    .select("id, lat, lng, accuracy, recorded_at")
    .eq("session_id", sessionId)
    .order("recorded_at", { ascending: true })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? []).map((r) => ({
    id: r.id as string,
    lat: Number(r.lat),
    lng: Number(r.lng),
    accuracy: r.accuracy === null ? null : Number(r.accuracy),
    recordedAt: r.recorded_at as string,
  }))
}
