import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"

/**
 * Native campaign tracking (replaces Onfleet). Drivers self-report each shift
 * as a "trip" against a client_projects campaign; clients see the aggregate in
 * their dashboard. Access is always mediated by Clerk role checks in the
 * calling server action/page + the service-role client here.
 */

export interface CampaignTrip {
  id: string
  project_id: string
  driver_clerk_id: string
  driver_name: string | null
  trip_date: string
  miles: number
  hours: number
  areas: string | null
  notes: string | null
  created_at: string
}

/** A campaign a driver can log against (active/review projects only). */
export interface TrackableCampaign {
  id: string
  name: string
  status: string
  client_name: string | null
}

/**
 * Impressions model: industry rule-of-thumb for vehicle-wrap advertising is
 * roughly 30k-70k views per day of active driving. We derive a per-mile figure
 * from a conservative mid-point so the estimate scales with logged mileage.
 * ~25 impressions per mile driven in a populated market.
 */
export const IMPRESSIONS_PER_MILE = 25

export function estimateImpressions(miles: number): number {
  return Math.round(miles * IMPRESSIONS_PER_MILE)
}

/** Campaigns any driver may log trips against. */
export async function getTrackableCampaigns(): Promise<TrackableCampaign[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("client_projects")
    .select("id, name, status, clients(name, company)")
    .in("status", ["active", "review"])
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((p: any) => ({
    id: p.id,
    name: p.name,
    status: p.status,
    client_name: p.clients?.company ?? p.clients?.name ?? null,
  }))
}

/** Trips logged by a specific driver, newest first. */
export async function getDriverTrips(driverClerkId: string, limit = 50): Promise<CampaignTrip[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("campaign_trips")
    .select("*")
    .eq("driver_clerk_id", driverClerkId)
    .order("trip_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? []).map(normalizeTrip)
}

export interface LogTripInput {
  projectId: string
  driverClerkId: string
  driverName: string | null
  tripDate: string
  miles: number
  hours: number
  areas: string | null
  notes: string | null
}

/** Inserts one trip after verifying the target campaign is trackable. */
export async function logTrip(input: LogTripInput): Promise<CampaignTrip> {
  const supabase = getSupabaseAdmin()

  // Verify the campaign exists and is in a trackable status.
  const { data: project, error: projectError } = await supabase
    .from("client_projects")
    .select("id, status")
    .eq("id", input.projectId)
    .single()
  if (projectError || !project) throw new Error("Campaign not found.")
  if (!["active", "review"].includes(project.status)) {
    throw new Error("You can only log trips against active campaigns.")
  }

  const { data, error } = await supabase
    .from("campaign_trips")
    .insert({
      project_id: input.projectId,
      driver_clerk_id: input.driverClerkId,
      driver_name: input.driverName,
      trip_date: input.tripDate,
      miles: input.miles,
      hours: input.hours,
      areas: input.areas,
      notes: input.notes,
    })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeTrip(data)
}

/** Deletes a trip, but only if it belongs to the requesting driver. */
export async function deleteDriverTrip(tripId: string, driverClerkId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("campaign_trips")
    .delete()
    .eq("id", tripId)
    .eq("driver_clerk_id", driverClerkId)
  if (error) throw new Error(error.message)
}

export interface CampaignTrackingSummary {
  totalMiles: number
  totalHours: number
  estimatedImpressions: number
  activeDays: number
  areas: string[]
  weekly: { label: string; miles: number }[]
  trips: CampaignTrip[]
}

/**
 * Aggregated tracking metrics for a single campaign. Callers MUST verify the
 * campaign belongs to the requesting client before exposing this.
 */
export async function getCampaignTracking(projectId: string): Promise<CampaignTrackingSummary> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("campaign_trips")
    .select("*")
    .eq("project_id", projectId)
    .order("trip_date", { ascending: true })
  if (error) throw new Error(error.message)
  const trips = (data ?? []).map(normalizeTrip)
  return summarize(trips)
}

/** Verifies a project belongs to the given client id. */
export async function projectBelongsToClient(projectId: string, clientId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from("client_projects")
    .select("id")
    .eq("id", projectId)
    .eq("client_id", clientId)
    .maybeSingle()
  return Boolean(data)
}

export interface ClientCampaignTracking {
  projectId: string
  projectName: string
  summary: CampaignTrackingSummary
}

/**
 * Tracking for every project owned by a client, verified by client_id. Returns
 * one summary per project so the dashboard can render a block for each campaign.
 */
export async function getClientCampaignTracking(clientId: string): Promise<ClientCampaignTracking[]> {
  const supabase = getSupabaseAdmin()
  const { data: projects, error } = await supabase
    .from("client_projects")
    .select("id, name")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  if (!projects || projects.length === 0) return []

  const projectIds = projects.map((p: any) => p.id)
  const { data: allTrips, error: tripsError } = await supabase
    .from("campaign_trips")
    .select("*")
    .in("project_id", projectIds)
    .order("trip_date", { ascending: true })
  if (tripsError) throw new Error(tripsError.message)

  const byProject = new Map<string, CampaignTrip[]>()
  for (const row of allTrips ?? []) {
    const trip = normalizeTrip(row)
    const list = byProject.get(trip.project_id) ?? []
    list.push(trip)
    byProject.set(trip.project_id, list)
  }

  return projects.map((p: any) => ({
    projectId: p.id,
    projectName: p.name,
    summary: summarize(byProject.get(p.id) ?? []),
  }))
}

/** A campaign row for the ops console: every project, with its tracking rollup. */
export interface OpsCampaign {
  id: string
  name: string
  status: string
  client_name: string | null
  summary: CampaignTrackingSummary
}

/**
 * Every campaign (any status) with its tracking summary, for the ops/staff
 * console. Staff can adjust trips on any campaign, not just active ones.
 */
export async function getOpsCampaigns(): Promise<OpsCampaign[]> {
  const supabase = getSupabaseAdmin()
  const { data: projects, error } = await supabase
    .from("client_projects")
    .select("id, name, status, clients(name, company)")
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  if (!projects || projects.length === 0) return []

  const projectIds = projects.map((p: any) => p.id)
  const { data: allTrips, error: tripsError } = await supabase
    .from("campaign_trips")
    .select("*")
    .in("project_id", projectIds)
    .order("trip_date", { ascending: true })
  if (tripsError) throw new Error(tripsError.message)

  const byProject = new Map<string, CampaignTrip[]>()
  for (const row of allTrips ?? []) {
    const trip = normalizeTrip(row)
    const list = byProject.get(trip.project_id) ?? []
    list.push(trip)
    byProject.set(trip.project_id, list)
  }

  return projects.map((p: any) => ({
    id: p.id,
    name: p.name,
    status: p.status,
    client_name: p.clients?.company ?? p.clients?.name ?? null,
    summary: summarize(byProject.get(p.id) ?? []),
  }))
}

export interface OpsLogTripInput {
  projectId: string
  driverClerkId: string
  driverName: string | null
  tripDate: string
  miles: number
  hours: number
  areas: string | null
  notes: string | null
}

/**
 * Staff-entered trip. Unlike the driver path this does NOT restrict campaign
 * status, so ops can backfill or correct trips on any campaign.
 */
export async function logTripAsOps(input: OpsLogTripInput): Promise<CampaignTrip> {
  const supabase = getSupabaseAdmin()
  const { data: project, error: projectError } = await supabase
    .from("client_projects")
    .select("id")
    .eq("id", input.projectId)
    .single()
  if (projectError || !project) throw new Error("Campaign not found.")

  const { data, error } = await supabase
    .from("campaign_trips")
    .insert({
      project_id: input.projectId,
      driver_clerk_id: input.driverClerkId,
      driver_name: input.driverName,
      trip_date: input.tripDate,
      miles: input.miles,
      hours: input.hours,
      areas: input.areas,
      notes: input.notes,
    })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeTrip(data)
}

export interface UpdateTripPatch {
  tripDate?: string
  miles?: number
  hours?: number
  areas?: string | null
  notes?: string | null
  driverName?: string | null
}

/** Staff edit of any trip's fields. */
export async function updateTrip(tripId: string, patch: UpdateTripPatch): Promise<CampaignTrip> {
  const supabase = getSupabaseAdmin()
  const update: Record<string, unknown> = {}
  if (patch.tripDate !== undefined) update.trip_date = patch.tripDate
  if (patch.miles !== undefined) update.miles = patch.miles
  if (patch.hours !== undefined) update.hours = patch.hours
  if (patch.areas !== undefined) update.areas = patch.areas
  if (patch.notes !== undefined) update.notes = patch.notes
  if (patch.driverName !== undefined) update.driver_name = patch.driverName
  if (Object.keys(update).length === 0) throw new Error("Nothing to update.")

  const { data, error } = await supabase
    .from("campaign_trips")
    .update(update)
    .eq("id", tripId)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeTrip(data)
}

/** Staff delete of any trip (not scoped to a driver). */
export async function deleteTrip(tripId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("campaign_trips").delete().eq("id", tripId)
  if (error) throw new Error(error.message)
}

function normalizeTrip(row: any): CampaignTrip {
  return {
    id: row.id,
    project_id: row.project_id,
    driver_clerk_id: row.driver_clerk_id,
    driver_name: row.driver_name ?? null,
    trip_date: row.trip_date,
    miles: Number(row.miles ?? 0),
    hours: Number(row.hours ?? 0),
    areas: row.areas ?? null,
    notes: row.notes ?? null,
    created_at: row.created_at,
  }
}

function summarize(trips: CampaignTrip[]): CampaignTrackingSummary {
  const totalMiles = round1(trips.reduce((sum, t) => sum + t.miles, 0))
  const totalHours = round1(trips.reduce((sum, t) => sum + t.hours, 0))
  const activeDays = new Set(trips.map((t) => t.trip_date)).size

  const areas = Array.from(
    new Set(
      trips
        .flatMap((t) => (t.areas ? t.areas.split(",") : []))
        .map((a) => a.trim())
        .filter(Boolean),
    ),
  )

  // Group miles into ISO week buckets for a simple trend chart.
  const weekMap = new Map<string, number>()
  for (const t of trips) {
    const key = isoWeekLabel(t.trip_date)
    weekMap.set(key, (weekMap.get(key) ?? 0) + t.miles)
  }
  const weekly = Array.from(weekMap.entries())
    .map(([label, miles]) => ({ label, miles: round1(miles) }))
    .slice(-8)

  return {
    totalMiles,
    totalHours,
    estimatedImpressions: estimateImpressions(totalMiles),
    activeDays,
    areas,
    weekly,
    trips: [...trips].reverse(), // newest first for the timeline
  }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function isoWeekLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00Z")
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() - day + 1) // Monday of that week
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
}
