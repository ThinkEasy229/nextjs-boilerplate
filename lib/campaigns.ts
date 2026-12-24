import "server-only"

import {
  CAMPAIGN_PHOTOS_BUCKET,
  isPhotoCategory,
  type CampaignAssignment,
  type CampaignDetail,
  type CampaignPhoto,
  type ClientOption,
  type PhotoCategory,
} from "@/lib/campaign-types"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

// Re-export the client-safe types/constants so existing server callers keep working.
export * from "@/lib/campaign-types"

function normalizeCampaign(row: any): CampaignDetail {
  return {
    id: row.id,
    clientId: row.client_id,
    name: row.name,
    description: row.description ?? null,
    status: row.status ?? "consultation",
    isLive: Boolean(row.is_live),
    packageTier: row.package_tier ?? null,
    addOns: Array.isArray(row.add_ons) ? row.add_ons : [],
    wrapType: row.wrap_type ?? null,
    wrapCoverage: row.wrap_coverage ?? null,
    wrapDesigner: row.wrap_designer ?? null,
    productionVendor: row.production_vendor ?? null,
    installDate: row.install_date ?? null,
    wrapNotes: row.wrap_notes ?? null,
    markets: Array.isArray(row.markets) ? row.markets : [],
    monthlyMileageGoal: row.monthly_mileage_goal ?? null,
    startDate: row.start_date ?? null,
    targetLaunch: row.target_launch ?? null,
    goLiveDate: row.go_live_date ?? null,
    opsNotes: row.ops_notes ?? null,
    updatedAt: row.updated_at ?? null,
  }
}

function normalizeAssignment(row: any): CampaignAssignment {
  return {
    id: row.id,
    projectId: row.project_id,
    driverClerkId: row.driver_clerk_id ?? null,
    driverName: row.driver_name ?? null,
    vehicleLabel: row.vehicle_label ?? null,
    createdAt: row.created_at,
  }
}

/** Generates a signed URL for a stored photo (1 hour expiry). */
async function signPhoto(storagePath: string): Promise<string | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage
    .from(CAMPAIGN_PHOTOS_BUCKET)
    .createSignedUrl(storagePath, 60 * 60)
  if (error || !data) return null
  return data.signedUrl
}

async function normalizePhoto(row: any): Promise<CampaignPhoto> {
  return {
    id: row.id,
    projectId: row.project_id,
    storagePath: row.storage_path,
    caption: row.caption ?? null,
    category: isPhotoCategory(row.category) ? row.category : "other",
    uploadedByName: row.uploaded_by_name ?? null,
    createdAt: row.created_at,
    url: await signPhoto(row.storage_path),
  }
}

/** Clients available to attach a new campaign to (ops create form). */
export async function listClientsForOps(): Promise<ClientOption[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, company")
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((c: any) => ({
    id: c.id,
    label: c.company ? `${c.company}${c.name ? ` (${c.name})` : ""}` : (c.name ?? c.id),
  }))
}

/* -------------------------------------------------------------------------- */
/* Reads                                                                      */
/* -------------------------------------------------------------------------- */

/** Every campaign (any status) — for the ops console. */
export async function listAllCampaigns(): Promise<CampaignDetail[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("client_projects")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(normalizeCampaign)
}

export async function getCampaign(projectId: string): Promise<CampaignDetail | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("client_projects").select("*").eq("id", projectId).single()
  if (error) return null
  return normalizeCampaign(data)
}

export async function getCampaignAssignments(projectId: string): Promise<CampaignAssignment[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("campaign_assignments")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(normalizeAssignment)
}

export async function getCampaignPhotos(projectId: string): Promise<CampaignPhoto[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("campaign_photos")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return Promise.all((data ?? []).map(normalizePhoto))
}

/** Campaigns a given driver is assigned to (by Clerk id). */
export async function getDriverCampaigns(driverClerkId: string): Promise<CampaignDetail[]> {
  const supabase = getSupabaseAdmin()
  const { data: assignments, error } = await supabase
    .from("campaign_assignments")
    .select("project_id")
    .eq("driver_clerk_id", driverClerkId)
  if (error) throw new Error(error.message)
  const ids = Array.from(new Set((assignments ?? []).map((a: any) => a.project_id)))
  if (ids.length === 0) return []
  const { data, error: projErr } = await supabase
    .from("client_projects")
    .select("*")
    .in("id", ids)
    .order("created_at", { ascending: false })
  if (projErr) throw new Error(projErr.message)
  return (data ?? []).map(normalizeCampaign)
}

/** True if the driver is assigned to the campaign (authorization helper). */
export async function driverIsAssigned(projectId: string, driverClerkId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("campaign_assignments")
    .select("id")
    .eq("project_id", projectId)
    .eq("driver_clerk_id", driverClerkId)
    .limit(1)
  if (error) throw new Error(error.message)
  return (data ?? []).length > 0
}

/* -------------------------------------------------------------------------- */
/* Writes                                                                     */
/* -------------------------------------------------------------------------- */

export interface CampaignPatch {
  name?: string
  description?: string | null
  status?: string
  isLive?: boolean
  packageTier?: string | null
  addOns?: string[]
  wrapType?: string | null
  wrapCoverage?: string | null
  wrapDesigner?: string | null
  productionVendor?: string | null
  installDate?: string | null
  wrapNotes?: string | null
  markets?: string[]
  monthlyMileageGoal?: number | null
  startDate?: string | null
  targetLaunch?: string | null
  goLiveDate?: string | null
  opsNotes?: string | null
}

function patchToRow(patch: CampaignPatch): Record<string, unknown> {
  const row: Record<string, unknown> = {}
  if (patch.name !== undefined) row.name = patch.name
  if (patch.description !== undefined) row.description = patch.description
  if (patch.status !== undefined) row.status = patch.status
  if (patch.isLive !== undefined) row.is_live = patch.isLive
  if (patch.packageTier !== undefined) row.package_tier = patch.packageTier
  if (patch.addOns !== undefined) row.add_ons = patch.addOns
  if (patch.wrapType !== undefined) row.wrap_type = patch.wrapType
  if (patch.wrapCoverage !== undefined) row.wrap_coverage = patch.wrapCoverage
  if (patch.wrapDesigner !== undefined) row.wrap_designer = patch.wrapDesigner
  if (patch.productionVendor !== undefined) row.production_vendor = patch.productionVendor
  if (patch.installDate !== undefined) row.install_date = patch.installDate
  if (patch.wrapNotes !== undefined) row.wrap_notes = patch.wrapNotes
  if (patch.markets !== undefined) row.markets = patch.markets
  if (patch.monthlyMileageGoal !== undefined) row.monthly_mileage_goal = patch.monthlyMileageGoal
  if (patch.startDate !== undefined) row.start_date = patch.startDate
  if (patch.targetLaunch !== undefined) row.target_launch = patch.targetLaunch
  if (patch.goLiveDate !== undefined) row.go_live_date = patch.goLiveDate
  if (patch.opsNotes !== undefined) row.ops_notes = patch.opsNotes
  return row
}

export async function createCampaign(clientId: string, patch: CampaignPatch): Promise<CampaignDetail> {
  const supabase = getSupabaseAdmin()
  const row: Record<string, unknown> = { client_id: clientId, ...patchToRow(patch) }
  if (!row.name) throw new Error("Campaign name is required.")
  const { data, error } = await supabase.from("client_projects").insert(row).select().single()
  if (error) throw new Error(error.message)
  return normalizeCampaign(data)
}

export async function updateCampaign(projectId: string, patch: CampaignPatch): Promise<CampaignDetail> {
  const supabase = getSupabaseAdmin()
  const row = patchToRow(patch)
  row.updated_at = new Date().toISOString()
  const { data, error } = await supabase
    .from("client_projects")
    .update(row)
    .eq("id", projectId)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeCampaign(data)
}

export async function addAssignment(
  projectId: string,
  input: { driverClerkId: string | null; driverName: string | null; vehicleLabel: string | null },
): Promise<CampaignAssignment> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("campaign_assignments")
    .insert({
      project_id: projectId,
      driver_clerk_id: input.driverClerkId,
      driver_name: input.driverName,
      vehicle_label: input.vehicleLabel,
    })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeAssignment(data)
}

export async function removeAssignment(assignmentId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("campaign_assignments").delete().eq("id", assignmentId)
  if (error) throw new Error(error.message)
}

export interface UploadPhotoInput {
  projectId: string
  bytes: ArrayBuffer
  contentType: string
  extension: string
  caption: string | null
  category: PhotoCategory
  uploadedByClerkId: string
  uploadedByName: string | null
}

export async function uploadCampaignPhoto(input: UploadPhotoInput): Promise<CampaignPhoto> {
  const supabase = getSupabaseAdmin()
  const storagePath = `${input.projectId}/${crypto.randomUUID()}.${input.extension}`
  const { error: uploadError } = await supabase.storage
    .from(CAMPAIGN_PHOTOS_BUCKET)
    .upload(storagePath, input.bytes, { contentType: input.contentType, upsert: false })
  if (uploadError) throw new Error(uploadError.message)

  const { data, error } = await supabase
    .from("campaign_photos")
    .insert({
      project_id: input.projectId,
      storage_path: storagePath,
      caption: input.caption,
      category: input.category,
      uploaded_by_clerk_id: input.uploadedByClerkId,
      uploaded_by_name: input.uploadedByName,
    })
    .select()
    .single()
  if (error) {
    // Roll back the orphaned upload if the row insert fails.
    await supabase.storage.from(CAMPAIGN_PHOTOS_BUCKET).remove([storagePath])
    throw new Error(error.message)
  }
  return normalizePhoto(data)
}

export async function deleteCampaignPhoto(photoId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("campaign_photos").select("storage_path").eq("id", photoId).single()
  if (error) throw new Error(error.message)
  await supabase.storage.from(CAMPAIGN_PHOTOS_BUCKET).remove([data.storage_path])
  const { error: delError } = await supabase.from("campaign_photos").delete().eq("id", photoId)
  if (delError) throw new Error(delError.message)
}

export async function updatePhotoMeta(
  photoId: string,
  patch: { caption?: string | null; category?: PhotoCategory },
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const update: Record<string, unknown> = {}
  if (patch.caption !== undefined) update.caption = patch.caption
  if (patch.category !== undefined) update.category = patch.category
  if (Object.keys(update).length === 0) return
  const { error } = await supabase.from("campaign_photos").update(update).eq("id", photoId)
  if (error) throw new Error(error.message)
}
