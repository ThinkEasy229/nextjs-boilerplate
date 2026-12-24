"use server"

import { revalidatePath } from "next/cache"

import { authorize, getSessionUser } from "@/lib/auth"
import { canManageWrapSubmissions } from "@/lib/roles"
import { WRAP_SUBMISSION_STATUSES, type WrapSubmissionStatus } from "@/lib/types"
import {
  createWrapSubmission,
  downloadWrapRender,
  getRenderSignedUrl,
  updateWrapSubmission,
  uploadWrapRender,
} from "@/lib/wrap-data"
import { decodeDataUrl } from "@/lib/ai-image"
import { chargeGeneration, isOwnedRenderPath, refundGeneration, renderOwnerId } from "@/lib/generator-credits"
import { PAYWALL_MESSAGE } from "@/lib/generator-packs"
import {
  generateWrapAngle,
  generateWrapRender,
  refineWrapRender,
  resolveWrapSpec,
  type WrapBrief,
  type WrapView,
} from "@/lib/wrap-render"

const SUBMITTER_ROLES = ["applicant", "recruiter", "hr_admin", "design"] as const

/** Trims a string to a max length, returning null for empty input. */
function clean(value: string | null | undefined, max = 400): string | null {
  if (!value) return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

/** One rendered camera angle of the vehicle, with its signed URL + stored path. */
export type RenderView = {
  side: WrapView
  url: string
  path: string
}

export type GenerateState = {
  ok: boolean
  message: string
  views?: RenderView[]
  renderPrompt?: string
  summary?: string
  /** True when the visitor is out of free tries and credits. */
  paywall?: boolean
}

/**
 * PHASE 1 — Generate a two-sided photorealistic wrap render from the brief.
 * Renders the driver side, then a scene-locked passenger side, uploads each to
 * private storage, and returns signed preview URLs + stored paths. The submit
 * action reuses the primary (driver) path so we never regenerate.
 */
export async function generateWrapPreviewAction(
  brief: WrapBrief,
  logoDataUrl?: string | null,
): Promise<GenerateState> {
  // Previewing is public — anyone can design and render a mockup. Signing in is
  // only required to SEND the mockup to the team (see submitWrapAction).
  const sessionUser = await getSessionUser()
  const owner = await renderOwnerId(sessionUser)

  let spec
  try {
    spec = resolveWrapSpec(brief)
  } catch {
    return { ok: false, message: "That wrap configuration is invalid. Please adjust your selections." }
  }

  const charged = await chargeGeneration(sessionUser)
  if (!charged.ok) return { ok: false, paywall: true, message: PAYWALL_MESSAGE }

  try {
    const logo = decodeDataUrl(logoDataUrl)
    const driver = await generateWrapRender(spec, logo)

    const views: RenderView[] = []

    const driverPath = await uploadWrapRender(owner, driver.bytes, driver.mimeType)
    const driverUrl = await getRenderSignedUrl(driverPath)
    if (!driverUrl) throw new Error("Could not sign render URL")
    views.push({ side: "driver", url: driverUrl, path: driverPath })

    return {
      ok: true,
      message: "Render ready.",
      views,
      renderPrompt: spec.driverPrompt,
      summary: spec.summary,
    }
  } catch (err) {
    console.log("[v0] wrap render generation failed:", err instanceof Error ? err.message : err)
    await refundGeneration(charged.charge)
    return {
      ok: false,
      message: "The render engine is busy right now. Please try generating again in a moment.",
    }
  }
}

/**
 * On-demand render of one additional camera angle (passenger, front, rear,
 * hood). Uses the already-generated primary/driver render as the visual
 * reference so the wrap design stays identical while only the camera moves.
 * Called lazily the first time a client clicks that angle in the viewer.
 */
export async function generateWrapAngleAction(
  brief: WrapBrief,
  angle: Exclude<WrapView, "driver">,
  basePath: string,
): Promise<RefineState> {
  const sessionUser = await getSessionUser()
  const owner = await renderOwnerId(sessionUser)

  let spec
  try {
    spec = resolveWrapSpec(brief)
  } catch {
    return { ok: false, message: "That wrap configuration is invalid." }
  }

  if (!isOwnedRenderPath(basePath, owner)) {
    return { ok: false, message: "We couldn't load the base render for this angle. Try regenerating." }
  }
  const base = await downloadWrapRender(basePath).catch(() => null)
  if (!base) return { ok: false, message: "We couldn't load the base render for this angle. Try regenerating." }

  const charged = await chargeGeneration(sessionUser)
  if (!charged.ok) return { ok: false, paywall: true, message: PAYWALL_MESSAGE }

  try {
    // The base (driver) render already carries the wrap + artwork; the angle
    // extrapolates from it so no raw flyer can bleed into the scene.
    const rendered = await generateWrapAngle(spec, angle, base)
    const path = await uploadWrapRender(owner, rendered.bytes, rendered.mimeType)
    const url = await getRenderSignedUrl(path)
    if (!url) throw new Error("Could not sign render URL")

    return { ok: true, message: "Angle ready.", view: { side: angle, url, path } }
  } catch (err) {
    console.log("[v0] wrap angle render failed:", err instanceof Error ? err.message : err)
    await refundGeneration(charged.charge)
    return { ok: false, message: "The render engine is busy right now. Please try that angle again in a moment." }
  }
}

export type RefineState = {
  ok: boolean
  message: string
  view?: RenderView
  /** True when the visitor is out of free tries and credits. */
  paywall?: boolean
}

/**
 * Applies a single client-requested tweak to an existing rendered side and
 * returns a new signed view. Public, like previewing.
 */
export async function refineWrapAction(
  side: WrapView,
  renderPath: string,
  instruction: string,
): Promise<RefineState> {
  const sessionUser = await getSessionUser()
  const owner = await renderOwnerId(sessionUser)

  const tweak = clean(instruction, 300)
  if (!tweak) return { ok: false, message: "Tell us what to adjust first." }

  if (!isOwnedRenderPath(renderPath, owner)) {
    return { ok: false, message: "We couldn't load that render to edit. Try regenerating." }
  }
  const current = await downloadWrapRender(renderPath).catch(() => null)
  if (!current) return { ok: false, message: "We couldn't load that render to edit. Try regenerating." }

  const charged = await chargeGeneration(sessionUser)
  if (!charged.ok) return { ok: false, paywall: true, message: PAYWALL_MESSAGE }

  try {
    const edited = await refineWrapRender(tweak, current)
    const path = await uploadWrapRender(owner, edited.bytes, edited.mimeType)
    const url = await getRenderSignedUrl(path)
    if (!url) throw new Error("Could not sign render URL")

    return { ok: true, message: "Adjustment applied.", view: { side, url, path } }
  } catch (err) {
    console.log("[v0] wrap refine failed:", err instanceof Error ? err.message : err)
    await refundGeneration(charged.charge)
    return { ok: false, message: "The render engine is busy right now. Please try again in a moment." }
  }
}

export type SubmitState = {
  ok: boolean
  message: string
  submissionId?: string
}

/**
 * PHASE 2 — Persist the wrap submission with the already-generated render.
 * Attaches to the submitter's profile and hands off to the Design & Wrap team.
 */
export async function submitWrapAction(
  brief: WrapBrief,
  renderViews: { side: WrapView; path: string }[],
  renderPrompt: string | null,
  contactPhone: string | null,
): Promise<SubmitState> {
  const authResult = await authorize([...SUBMITTER_ROLES])
  if (!authResult.ok) return { ok: false, message: authResult.error }
  const user = authResult.user

  const VIEW_SIDES: readonly WrapView[] = ["driver", "passenger", "front", "rear", "hood"]
  if (
    !Array.isArray(renderViews) ||
    renderViews.length > VIEW_SIDES.length ||
    renderViews.some((v) => !v || !VIEW_SIDES.includes(v.side) || !isOwnedRenderPath(v.path, user.userId))
  ) {
    return { ok: false, message: "Please generate your design again after signing in, then send it." }
  }

  // The driver view is canonical; fall back to whatever we have if it's absent.
  const renderPath = renderViews.find((v) => v.side === "driver")?.path ?? renderViews[0]?.path ?? null

  let spec
  try {
    spec = resolveWrapSpec(brief)
  } catch {
    return { ok: false, message: "That wrap configuration is invalid." }
  }

  // Backfill any camera angles the client didn't open so the design team always
  // gets the full walk-around. Each missing angle derives from the finished
  // driver render (which already has the wrap applied), rendered in parallel and
  // best-effort — a failed angle is simply omitted rather than blocking submit.
  const storedViews: { side: WrapView; path: string }[] = renderViews.map((v) => ({ side: v.side, path: v.path }))
  if (renderPath) {
    try {
      const base = await downloadWrapRender(renderPath)
      if (base) {
        const have = new Set(storedViews.map((v) => v.side))
        const missing = (["passenger", "front", "rear", "hood"] as const).filter((s) => !have.has(s))
        const results = await Promise.allSettled(
          missing.map(async (side) => {
            // Each backfilled angle is a real AI render, so it uses a try or credit like any other.
            const charged = await chargeGeneration(user)
            if (!charged.ok) throw new Error("no credit for backfill")
            try {
              const img = await generateWrapAngle(spec, side, base)
              const path = await uploadWrapRender(user.userId, img.bytes, img.mimeType)
              return { side, path }
            } catch (err) {
              await refundGeneration(charged.charge)
              throw err
            }
          }),
        )
        for (const r of results) {
          if (r.status === "fulfilled") storedViews.push(r.value)
        }
      }
    } catch (err) {
      console.log("[v0] angle backfill on submit failed:", err instanceof Error ? err.message : err)
    }
  }

  try {
    const submission = await createWrapSubmission({
      submitter_clerk_id: user.userId,
      submitter_name: user.fullName,
      submitter_email: user.email,
      vehicle_id: spec.vehicle.id,
      vehicle_name: spec.vehicle.name,
      color_id: spec.color.id,
      color_name: spec.color.name,
      color_hex: spec.color.hex,
      finish_id: spec.finish.id,
      finish_name: spec.finish.name,
      style_id: spec.style.id,
      style_name: spec.style.name,
      accent_id: null,
      accent_name: null,
      accent_hex: null,
      coverage_sqft: spec.coverageSqft,
      summary: spec.summary,
      vehicle_make: clean(brief.make),
      vehicle_model: clean(brief.model),
      vehicle_year: brief.year ?? null,
      brand_name: clean(brief.brandName, 120),
      wrap_message: clean(brief.message, 300),
      logo_notes: clean(brief.logoNotes, 600),
      theme_vibe: clean(brief.themeVibe, 120),
      coverage_level: clean(brief.coverageLevel, 40),
      contact_phone: clean(contactPhone, 40),
      render_path: renderPath,
      render_paths: storedViews.map((v) => ({ side: v.side, path: v.path })),
      render_prompt: renderPrompt ?? spec.driverPrompt,
    })

    revalidatePath("/dashboard")
    revalidatePath("/design")
    return {
      ok: true,
      submissionId: submission.id,
      message: "Your wrap design was sent to the Design & Wrap team.",
    }
  } catch (err) {
    console.log("[v0] wrap submission insert failed:", err instanceof Error ? err.message : err)
    return { ok: false, message: "Something went wrong submitting your design. Please try again." }
  }
}

/* -------------------------- Design/wrap dept actions ---------------------- */

export type WrapDeptState = { ok: boolean; message: string }

export async function updateWrapStatusAction(
  id: string,
  status: WrapSubmissionStatus,
): Promise<WrapDeptState> {
  const authResult = await authorize(["design", "hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }
  if (!canManageWrapSubmissions(authResult.user.role)) {
    return { ok: false, message: "You do not have permission to manage submissions." }
  }
  if (!WRAP_SUBMISSION_STATUSES.includes(status)) {
    return { ok: false, message: "Invalid status." }
  }

  try {
    await updateWrapSubmission(id, { status })
    revalidatePath("/design")
    return { ok: true, message: "Status updated." }
  } catch {
    return { ok: false, message: "Could not update status." }
  }
}

export async function updateWrapNotesAction(id: string, notes: string): Promise<WrapDeptState> {
  const authResult = await authorize(["design", "hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  try {
    await updateWrapSubmission(id, { design_notes: notes.slice(0, 2000) })
    revalidatePath("/design")
    return { ok: true, message: "Notes saved." }
  } catch {
    return { ok: false, message: "Could not save notes." }
  }
}
