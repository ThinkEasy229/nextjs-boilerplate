import "server-only"

import type { SessionUser } from "./auth"
import { getSupabaseAdmin } from "./supabase/admin"
import type { BillboardSubmission, BillboardSubmissionStatus } from "./types"

export const BILLBOARD_RENDERS_BUCKET = "billboard-renders"

const BILLBOARD_COLUMNS =
  "id, submitter_clerk_id, submitter_name, submitter_email, contact_phone, status, billboard_id, billboard_name, state_code, state_name, city, billboard_type, format_name, width_ft, height_ft, resolution, daily_impressions, brand_name, headline, message, logo_notes, theme_vibe, summary, render_path, render_prompt, used_reference, design_notes, created_at, updated_at"

export interface CreateBillboardSubmissionInput {
  submitter_clerk_id: string
  submitter_name: string | null
  submitter_email: string | null
  contact_phone: string | null
  billboard_id: string
  billboard_name: string
  state_code: string
  state_name: string
  city: string | null
  billboard_type: string
  format_name: string
  width_ft: number | null
  height_ft: number | null
  resolution: string | null
  daily_impressions: number | null
  brand_name: string | null
  headline: string | null
  message: string | null
  logo_notes: string | null
  theme_vibe: string | null
  summary: string
  render_path: string | null
  render_prompt: string | null
  used_reference: boolean
}

export async function createBillboardSubmission(
  input: CreateBillboardSubmissionInput,
): Promise<BillboardSubmission> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("billboard_submissions")
    .insert(input)
    .select(BILLBOARD_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as BillboardSubmission
}

/** Uploads render bytes to the private billboard-renders bucket, returns the path. */
export async function uploadBillboardRender(
  clerkId: string,
  bytes: Uint8Array,
  mimeType: string,
): Promise<string> {
  const supabase = getSupabaseAdmin()
  const ext = mimeType.includes("jpeg") || mimeType.includes("jpg") ? "jpg" : "png"
  const path = `${clerkId}/${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage
    .from(BILLBOARD_RENDERS_BUCKET)
    .upload(path, bytes, { contentType: mimeType, upsert: false })

  if (error) throw new Error(error.message)
  return path
}

/* ------------------------------ Submitter scope --------------------------- */

export async function getMyBillboardSubmissions(user: SessionUser): Promise<BillboardSubmission[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("billboard_submissions")
    .select(BILLBOARD_COLUMNS)
    .eq("submitter_clerk_id", user.userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data as BillboardSubmission[]) ?? []
}

/* -------------------------- Design/wrap dept scope ------------------------ */

export async function listBillboardSubmissions(
  status?: BillboardSubmissionStatus,
): Promise<BillboardSubmission[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase
    .from("billboard_submissions")
    .select(BILLBOARD_COLUMNS)
    .order("created_at", { ascending: false })

  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data as BillboardSubmission[]) ?? []
}

export async function updateBillboardSubmission(
  id: string,
  updates: { status?: BillboardSubmissionStatus; design_notes?: string },
): Promise<BillboardSubmission> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("billboard_submissions")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(BILLBOARD_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as BillboardSubmission
}

/**
 * Downloads a stored billboard render back into raw bytes, for use as a fixed
 * "base plate" when regenerating (so only the ad changes, not the scene).
 * Returns null if the object can't be fetched.
 */
export async function downloadBillboardRender(
  renderPath: string,
): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage.from(BILLBOARD_RENDERS_BUCKET).download(renderPath)
  if (error || !data) return null
  try {
    const bytes = new Uint8Array(await data.arrayBuffer())
    if (bytes.byteLength === 0) return null
    return { bytes, mimeType: data.type || "image/png" }
  } catch {
    return null
  }
}

/** Short-lived signed URL for a stored billboard render, or null. */
export async function getBillboardRenderSignedUrl(
  renderPath: string | null,
  expiresInSeconds = 60 * 10,
): Promise<string | null> {
  if (!renderPath) return null
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage
    .from(BILLBOARD_RENDERS_BUCKET)
    .createSignedUrl(renderPath, expiresInSeconds)

  if (error) return null
  return data?.signedUrl ?? null
}
