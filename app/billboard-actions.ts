"use server"

import { revalidatePath } from "next/cache"

import { decodeDataUrl } from "@/lib/ai-image"
import { authorize, getSessionUser } from "@/lib/auth"
import { chargeGeneration, isOwnedRenderPath, refundGeneration, renderOwnerId } from "@/lib/generator-credits"
import { PAYWALL_MESSAGE } from "@/lib/generator-packs"
import {
  createBillboardSubmission,
  downloadBillboardRender,
  getBillboardRenderSignedUrl,
  updateBillboardSubmission,
  uploadBillboardRender,
} from "@/lib/billboard-data"
import {
  generateBillboardRender,
  generateBillboardRenderFromArtwork,
  placeArtworkOnPlate,
  regenerateBillboardOnPlate,
  resolveBillboardSpec,
} from "@/lib/billboard-render"
import type { BillboardConfig } from "@/lib/billboards"
import { canManageWrapSubmissions } from "@/lib/roles"
import { WRAP_SUBMISSION_STATUSES, type BillboardSubmissionStatus } from "@/lib/types"

const SUBMITTER_ROLES = ["applicant", "recruiter", "hr_admin", "design"] as const

function clean(value: string | null | undefined, max = 400): string | null {
  if (!value) return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

export type BillboardGenerateState = {
  ok: boolean
  message: string
  renderUrl?: string
  renderPath?: string
  renderPrompt?: string
  summary?: string
  usedReference?: boolean
  /** True when this render reused an existing scene (only the ad changed). */
  sceneLocked?: boolean
  /** True when the visitor is out of free tries and credits. */
  paywall?: boolean
}

/** PHASE 1 — Generate a photorealistic billboard mockup from the brief or uploaded artwork. */
export async function generateBillboardPreviewAction(
  config: BillboardConfig,
  artworkDataUrl?: string | null,
  basePlatePath?: string | null,
): Promise<BillboardGenerateState> {
  // Previewing is public — anyone can design and render a mockup. Signing in is
  // only required to SEND it to the team (see submitBillboardAction).
  const sessionUser = await getSessionUser()

  let spec
  try {
    spec = resolveBillboardSpec(config)
  } catch {
    return { ok: false, message: "That billboard selection is invalid. Please pick a billboard." }
  }

  const owner = await renderOwnerId(sessionUser)
  if (basePlatePath && !isOwnedRenderPath(basePlatePath, owner)) {
    return { ok: false, message: "That base scene isn't available. Please generate a fresh mockup." }
  }

  const charged = await chargeGeneration(sessionUser)
  if (!charged.ok) return { ok: false, paywall: true, message: PAYWALL_MESSAGE }

  try {
    const reference = decodeDataUrl(artworkDataUrl)

    // Scene-locked regeneration: when a base plate from the same placement
    // exists, reuse that exact scene and only change the ad on the board. Falls
    // back to a fresh scene if the base plate can't be fetched.
    const plate = basePlatePath ? await downloadBillboardRender(basePlatePath) : null

    let render
    let sceneLocked = false
    if (plate) {
      render = reference
        ? await placeArtworkOnPlate(spec.plateReferencePrompt, plate, reference)
        : await regenerateBillboardOnPlate(spec.platePrompt, plate)
      sceneLocked = true
    } else {
      render = reference
        ? await generateBillboardRenderFromArtwork(spec.referencePrompt, reference)
        : await generateBillboardRender(spec.prompt)
    }

    const renderPath = await uploadBillboardRender(owner, render.bytes, render.mimeType)
    const renderUrl = await getBillboardRenderSignedUrl(renderPath)
    if (!renderUrl) throw new Error("Could not sign render URL")

    return {
      ok: true,
      message: "Mockup ready.",
      renderUrl,
      renderPath,
      renderPrompt: reference ? spec.referencePrompt : spec.prompt,
      summary: spec.summary,
      usedReference: Boolean(reference),
      sceneLocked,
    }
  } catch (err) {
    console.log("[v0] billboard render generation failed:", err instanceof Error ? err.message : err)
    await refundGeneration(charged.charge)
    return {
      ok: false,
      message: "The render engine is busy right now. Please try generating again in a moment.",
    }
  }
}

export type BillboardSubmitState = {
  ok: boolean
  message: string
  submissionId?: string
}

/** PHASE 2 — Persist the billboard submission with the already-generated mockup. */
export async function submitBillboardAction(
  config: BillboardConfig,
  renderPath: string | null,
  renderPrompt: string | null,
  usedReference: boolean,
): Promise<BillboardSubmitState> {
  const authResult = await authorize([...SUBMITTER_ROLES])
  if (!authResult.ok) return { ok: false, message: authResult.error }
  const user = authResult.user

  let spec
  try {
    spec = resolveBillboardSpec(config)
  } catch {
    return { ok: false, message: "That billboard selection is invalid." }
  }

  if (renderPath && !isOwnedRenderPath(renderPath, user.userId)) {
    return { ok: false, message: "Please generate your mockup again after signing in, then send it." }
  }

  try {
    const submission = await createBillboardSubmission({
      submitter_clerk_id: user.userId,
      submitter_name: user.fullName,
      submitter_email: user.email,
      contact_phone: clean(config.phone, 40),
      billboard_id: spec.billboardId,
      billboard_name: spec.billboardName,
      state_code: spec.stateCode,
      state_name: spec.stateName,
      city: spec.city,
      billboard_type: spec.billboardType,
      format_name: spec.formatName,
      width_ft: spec.widthFt,
      height_ft: spec.heightFt,
      resolution: spec.resolution,
      daily_impressions: spec.dailyImpressions,
      brand_name: clean(config.brandName, 120),
      headline: clean(config.headline, 160),
      message: clean(config.message, 300),
      logo_notes: clean(config.logoNotes, 600),
      theme_vibe: clean(config.themeVibe, 120),
      summary: spec.summary,
      render_path: renderPath,
      render_prompt: renderPrompt ?? spec.prompt,
      used_reference: usedReference,
    })

    revalidatePath("/dashboard")
    revalidatePath("/design")
    return {
      ok: true,
      submissionId: submission.id,
      message: "Your billboard mockup was sent to the Design & Wrap team.",
    }
  } catch (err) {
    console.log("[v0] billboard submission insert failed:", err instanceof Error ? err.message : err)
    return { ok: false, message: "Something went wrong submitting your mockup. Please try again." }
  }
}

/* -------------------------- Design/wrap dept actions ---------------------- */

export type BillboardDeptState = { ok: boolean; message: string }

export async function updateBillboardStatusAction(
  id: string,
  status: BillboardSubmissionStatus,
): Promise<BillboardDeptState> {
  const authResult = await authorize(["design", "hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }
  if (!canManageWrapSubmissions(authResult.user.role)) {
    return { ok: false, message: "You do not have permission to manage submissions." }
  }
  if (!WRAP_SUBMISSION_STATUSES.includes(status)) {
    return { ok: false, message: "Invalid status." }
  }

  try {
    await updateBillboardSubmission(id, { status })
    revalidatePath("/design")
    return { ok: true, message: "Status updated." }
  } catch {
    return { ok: false, message: "Could not update status." }
  }
}

export async function updateBillboardNotesAction(
  id: string,
  notes: string,
): Promise<BillboardDeptState> {
  const authResult = await authorize(["design", "hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  try {
    await updateBillboardSubmission(id, { design_notes: notes.slice(0, 2000) })
    revalidatePath("/design")
    return { ok: true, message: "Notes saved." }
  } catch {
    return { ok: false, message: "Could not save notes." }
  }
}
