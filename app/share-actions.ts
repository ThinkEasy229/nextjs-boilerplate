"use server"

import { authorize } from "@/lib/auth"
import { BILLBOARD_RENDERS_BUCKET } from "@/lib/billboard-data"
import { isOwnedRenderPath } from "@/lib/generator-credits"
import { canManageWrapSubmissions } from "@/lib/roles"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { WRAP_RENDERS_BUCKET } from "@/lib/wrap-data"

const SHARE_ROLES = ["applicant", "recruiter", "hr_admin", "design"] as const
/** Staff may share any submitted render, but only plain `<folder>/<file>` paths with no traversal. */
const STAFF_PATH = /^[A-Za-z0-9_-]{1,80}\/[0-9a-f-]{36}\.(png|jpg)$/

export type ShareKind = "wrap" | "billboard"

export interface ShareRenderState {
  ok: boolean
  message: string
  dataUrl?: string
}

/**
 * Downloads a stored render from its private bucket and returns it as a
 * base64 data URL. Serving the image same-origin (as data:) lets the client
 * draw it onto a <canvas> for social share export without CORS tainting,
 * which a cross-origin signed Supabase URL would cause.
 */
export async function getShareRenderDataUrlAction(
  kind: ShareKind,
  renderPath: string | null,
): Promise<ShareRenderState> {
  const authResult = await authorize([...SHARE_ROLES])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  if (!renderPath) return { ok: false, message: "No render to share yet." }
  const { user } = authResult
  const isStaff = canManageWrapSubmissions(user.role) || user.role === "owner"
  if (!isOwnedRenderPath(renderPath, user.userId) && !(isStaff && STAFF_PATH.test(renderPath))) {
    return { ok: false, message: "You can only share your own renders." }
  }

  const bucket = kind === "billboard" ? BILLBOARD_RENDERS_BUCKET : WRAP_RENDERS_BUCKET

  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.storage.from(bucket).download(renderPath)
    if (error || !data) throw new Error(error?.message ?? "Download failed")

    const arrayBuffer = await data.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString("base64")
    const mimeType = data.type || "image/png"
    return { ok: true, message: "ok", dataUrl: `data:${mimeType};base64,${base64}` }
  } catch (err) {
    console.log("[v0] getShareRenderDataUrl failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, message: "Could not prepare the share image. Please try again." }
  }
}
