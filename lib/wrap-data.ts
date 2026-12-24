import "server-only"

import type { SessionUser } from "./auth"
import { getSupabaseAdmin } from "./supabase/admin"
import type { StoredRenderView, WrapSubmission, WrapSubmissionStatus } from "./types"

export const WRAP_RENDERS_BUCKET = "wrap-renders"

const WRAP_COLUMNS =
  "id, submitter_clerk_id, submitter_name, submitter_email, status, vehicle_id, vehicle_name, color_id, color_name, color_hex, finish_id, finish_name, style_id, style_name, accent_id, accent_name, accent_hex, coverage_sqft, summary, vehicle_make, vehicle_model, vehicle_year, brand_name, wrap_message, logo_notes, theme_vibe, coverage_level, contact_phone, render_path, render_paths, render_prompt, design_notes, created_at, updated_at"

export interface CreateWrapSubmissionInput {
  submitter_clerk_id: string
  submitter_name: string | null
  submitter_email: string | null
  vehicle_id: string
  vehicle_name: string
  color_id: string
  color_name: string
  color_hex: string
  finish_id: string
  finish_name: string
  style_id: string
  style_name: string
  accent_id: string | null
  accent_name: string | null
  accent_hex: string | null
  coverage_sqft: number | null
  summary: string
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_year: number | null
  brand_name: string | null
  wrap_message: string | null
  logo_notes: string | null
  theme_vibe: string | null
  coverage_level: string | null
  contact_phone: string | null
  render_path: string | null
  render_paths: StoredRenderView[]
  render_prompt: string | null
}

/** Inserts a new wrap submission and returns the created row. */
export async function createWrapSubmission(
  input: CreateWrapSubmissionInput,
): Promise<WrapSubmission> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wrap_submissions")
    .insert(input)
    .select(WRAP_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as WrapSubmission
}

/**
 * Uploads the generated render bytes to the private wrap-renders bucket and
 * returns the stored object path.
 */
export async function uploadWrapRender(
  clerkId: string,
  bytes: Uint8Array,
  mimeType: string,
): Promise<string> {
  const supabase = getSupabaseAdmin()
  const ext = mimeType.includes("jpeg") || mimeType.includes("jpg") ? "jpg" : "png"
  const path = `${clerkId}/${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage
    .from(WRAP_RENDERS_BUCKET)
    .upload(path, bytes, { contentType: mimeType, upsert: false })

  if (error) throw new Error(error.message)
  return path
}

/* ------------------------------ Submitter scope --------------------------- */

export async function getMyWrapSubmissions(user: SessionUser): Promise<WrapSubmission[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wrap_submissions")
    .select(WRAP_COLUMNS)
    .eq("submitter_clerk_id", user.userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data as WrapSubmission[]) ?? []
}

/* -------------------------- Design/wrap dept scope ------------------------ */

export async function listWrapSubmissions(
  status?: WrapSubmissionStatus,
): Promise<WrapSubmission[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase
    .from("wrap_submissions")
    .select(WRAP_COLUMNS)
    .order("created_at", { ascending: false })

  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data as WrapSubmission[]) ?? []
}

export async function getWrapSubmission(id: string): Promise<WrapSubmission | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wrap_submissions")
    .select(WRAP_COLUMNS)
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as WrapSubmission) ?? null
}

export async function updateWrapSubmission(
  id: string,
  updates: { status?: WrapSubmissionStatus; design_notes?: string },
): Promise<WrapSubmission> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wrap_submissions")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(WRAP_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as WrapSubmission
}

/** Downloads a stored render's raw bytes + mime type, for re-editing (refine). */
export async function downloadWrapRender(
  renderPath: string,
): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage.from(WRAP_RENDERS_BUCKET).download(renderPath)
  if (error || !data) return null
  const buf = new Uint8Array(await data.arrayBuffer())
  if (buf.byteLength === 0) return null
  return { bytes: buf, mimeType: data.type || "image/png" }
}

/** Creates a short-lived signed URL for a stored render, or null if none. */
export async function getRenderSignedUrl(
  renderPath: string | null,
  expiresInSeconds = 60 * 10,
): Promise<string | null> {
  if (!renderPath) return null
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage
    .from(WRAP_RENDERS_BUCKET)
    .createSignedUrl(renderPath, expiresInSeconds)

  if (error) return null
  return data?.signedUrl ?? null
}
