import "server-only"

import {
  generateImageFromPrompt,
  generateImageFromReference,
  generateImageFromReferences,
  type GeneratedImage,
} from "@/lib/ai-image"
import type { WrapConfig } from "@/lib/wrap-studio"
import {
  getColorById,
  getFinishById,
  getStyleById,
  getVehicleById,
} from "@/lib/wrap-studio"

/** The full creative brief captured from the Wrap Lab questionnaire. */
export interface WrapBrief {
  config: WrapConfig
  make?: string | null
  model?: string | null
  year?: number | null
  brandName?: string | null
  message?: string | null
  logoNotes?: string | null
  themeVibe?: string | null
  /** Illustrated graphic motifs to paint into the wrap (e.g. "Flames", "City skyline"). */
  graphics?: string[] | null
  coverageLevel?: string | null
  /** Optional lit digital rooftop advertising display mounted on the roof. */
  rooftopDisplay?: boolean | null
}

export interface ResolvedWrapSpec {
  vehicle: { id: string; name: string }
  color: { id: string; name: string; hex: string }
  finish: { id: string; name: string }
  style: { id: string; name: string }
  coverageSqft: number | null
  summary: string
  /** Text-to-image prompt for the driver (left) side. */
  driverPrompt: string
  /**
   * Text-to-image prompt for a CLEAN driver-side base plate — the vehicle in
   * the base color/finish with NO artwork yet. Used as the locked scene onto
   * which uploaded artwork is composited.
   */
  baseDriverPrompt: string
  /**
   * Composite instruction to apply the client's uploaded artwork onto the clean
   * base-plate vehicle's body panels only (discarding the artwork's own
   * background). Reference order: [base plate, artwork].
   */
  artworkApplyPrompt: string
  brief: WrapBrief
}

const COVERAGE_PROMPT: Record<string, string> = {
  accent: "an accent wrap — racing stripes, hood, mirror caps and trim accents only, keeping most of the factory body color",
  partial: "a partial wrap covering roughly half the body — doors and lower panels",
  full: "a full color-change wrap covering the entire body bumper-to-bumper",
  commercial: "a full commercial fleet wrap with bold branding graphics covering the entire vehicle",
}

/**
 * The single most important instruction: the wrap and all artwork must land ON
 * the vehicle's body panels, never on the background. This fixes renders where
 * the graphics/logo appeared floating on the showroom wall behind the car.
 */
const SURFACE_RULE =
  "SURFACE RULE: every wrap color, graphic, logo and letter must be printed directly onto the vehicle's own body panels (hood, doors, fenders, quarter panels, bumpers, roof) and must conform to the panels' curves, seams and reflections. The background is a clean, empty, neutral showroom — do NOT place any graphics, logos, text, artwork or color on the walls, floor, or anywhere in the background."

// Reinforces that the wrap graphics live ONLY on the vehicle and the studio
// stays empty. This is the guard against the recurring bug where uploaded
// artwork (marketing cards, flyers) was rendered onto the showroom floor.
const SCENE_LOCK_RULE =
  "The wrap graphics belong ONLY on the vehicle's bodywork. The showroom floor, walls and background must remain completely EMPTY and clean — absolutely no logos, no text, no marketing cards, no flyers, no posters, no icons, no signage and no floating panels anywhere in the scene. Nothing may be printed, placed, reflected or laid out on the ground in front of, beside or beneath the car."

/**
 * Resolves the questionnaire brief into a fully-labeled spec plus the
 * photorealistic prompts used by the two-sided render pipeline. Throws if any
 * required palette selection is invalid.
 */
export function resolveWrapSpec(brief: WrapBrief): ResolvedWrapSpec {
  const { config } = brief
  const vehicle = getVehicleById(config.vehicleId)
  const color = getColorById(config.colorId)
  const finish = getFinishById(config.finishId)
  const style = getStyleById(config.styleId)

  if (!vehicle || !color || !finish || !style) {
    throw new Error("Invalid wrap configuration")
  }

  const realVehicle = [brief.year, brief.make, brief.model].filter(Boolean).join(" ").trim()
  const vehiclePhrase = realVehicle || vehicle.name

  const coverageClause = brief.coverageLevel
    ? COVERAGE_PROMPT[brief.coverageLevel] ?? "a full color-change wrap"
    : "a full color-change wrap"

  const brandClause = brief.brandName ? `The wrap features bold branding for "${brief.brandName}".` : ""
  const messageClause = brief.message
    ? `Tagline / call-to-action styled into the graphics: "${brief.message}".`
    : ""
  const logoClause = brief.logoNotes ? `Logo & graphic direction: ${brief.logoNotes}.` : ""
  const themeClause = brief.themeVibe ? `Overall theme / vibe: ${brief.themeVibe}.` : ""
  const graphicsClause = brief.graphics?.length
    ? `Incorporate these graphic elements as bold, professionally illustrated, high-detail artwork flowing dynamically across the body panels and conforming to the vehicle's contours: ${brief.graphics.join(", ")}. Integrate them tastefully with the base color and branding so the design looks like a premium custom vinyl wrap, not clip-art stickers.`
    : ""
  const rooftopClause = brief.rooftopDisplay
    ? "Mount a slim, illuminated double-sided digital LED rooftop advertising display securely on the roof (like a modern lit rideshare-top screen), glowing brightly and clearly showing the brand's ad creative."
    : ""

  // Force exact spelling for real copy; forbid invented lettering otherwise
  // (that is where most gibberish text comes from).
  const wrapTextPieces: string[] = []
  if (brief.brandName) wrapTextPieces.push(`the brand name must read exactly "${brief.brandName}"`)
  if (brief.message) wrapTextPieces.push(`the tagline must read exactly "${brief.message}"`)
  const spellingClause = wrapTextPieces.length
    ? `CRITICAL TEXT RULE: ${wrapTextPieces.join(", and ")}. Render all lettering with clean, professional, perfectly spelled typography — no gibberish, distorted, duplicated, backwards, or invented letters, and do not add any words that are not specified.`
    : "Do not place any text, words, or letters on the vehicle — keep the wrap purely graphic so no misspelled or gibberish text can appear."

  const logoSpellingClause = wrapTextPieces.length
    ? `CRITICAL TEXT RULE: ${wrapTextPieces.join(", and ")}. Render all lettering with clean, professional, perfectly spelled typography and reproduce the provided logo artwork faithfully.`
    : "Reproduce the provided logo artwork faithfully and legibly; do not add any other invented words or gibberish text beyond what already appears in the logo."

  const summary =
    `${finish.name} ${color.name} ${style.name.toLowerCase()} wrap on a ${vehiclePhrase}` +
    (brief.brandName ? ` for ${brief.brandName}` : "") +
    (brief.rooftopDisplay ? " + digital rooftop display" : "")

  // Shared description of the wrap itself (identical for both sides so the two
  // renders stay visually consistent).
  const wrapDescription = [
    `a real production vehicle wrapped with ${coverageClause}.`,
    `The vinyl wrap is a ${finish.name.toLowerCase()} ${color.name} (${color.hex}) finish. Wrap design style: ${style.name}.`,
    brandClause,
    messageClause,
    logoClause,
    graphicsClause,
    themeClause,
    rooftopClause,
  ]
    .filter(Boolean)
    .join(" ")

  const showroomClause =
    "Parked in a sleek modern car showroom with a glossy reflective polished concrete floor and cinematic spotlighting. Extremely detailed, realistic reflections on the vinyl, crisp focus, 8k commercial car photography. No people, no watermark. Output a single image."

  // DRIVER (left) side — the primary render.
  const driverPrompt = [
    `Ultra photorealistic professional automotive advertising photograph of a ${vehiclePhrase},`,
    wrapDescription,
    SURFACE_RULE,
    spellingClause,
    `Full three-quarter FRONT view of the DRIVER'S side (the left side) of the vehicle, showing the complete side profile from front bumper to rear bumper with both left wheels visible.`,
    showroomClause,
  ]
    .filter(Boolean)
    .join(" ")

  // CLEAN base plate — the vehicle in just the base color/finish, no artwork.
  // This becomes the locked scene onto which uploaded artwork is composited,
  // which is what prevents the artwork's own background from bleeding into the
  // environment.
  const baseDriverPrompt = [
    `Ultra photorealistic professional automotive advertising photograph of a ${vehiclePhrase},`,
    `a real production vehicle wrapped with ${coverageClause}. The vinyl wrap is a plain ${finish.name.toLowerCase()} ${color.name} (${color.hex}) finish with NO logos, NO text and NO graphics — a clean painted body ready to receive artwork.`,
    SURFACE_RULE,
    `Full three-quarter FRONT view of the DRIVER'S side (the left side), complete side profile from front bumper to rear bumper with both left wheels visible.`,
    showroomClause,
  ]
    .filter(Boolean)
    .join(" ")

  // The critical rule for compositing uploaded artwork: transfer only the
  // artwork's GRAPHICAL CONTENT onto the car, and throw away its rectangular
  // poster background so nothing lands in the scene.
  const ARTWORK_ONLY_RULE =
    "CRITICAL: IMAGE 2 is flat client artwork. Transfer ONLY its graphical content onto the vehicle's painted body panels. DISCARD image 2's own rectangular background, borders and edges entirely — no crowd, no photo backdrop, no poster background, no floating panel may appear in the scene. Nothing from image 2 may touch the floor, walls, or environment; those come only from image 1 and must stay completely unchanged."

  // Apply the uploaded artwork onto the clean base plate (image 1) — image 2 is
  // the artwork. Reference order passed as [base plate, artwork].
  const artworkApplyPrompt = [
    `IMAGE 1 is the FINAL photograph of a wrapped vehicle in a studio. IMAGE 2 is the client's brand artwork / logo / flyer.`,
    `Reproduce IMAGE 1 EXACTLY — identical vehicle, identical camera angle, identical studio background, floor, lighting and framing. Change ONLY the vehicle's body panels.`,
    `Apply the artwork from IMAGE 2 onto the vehicle's body panels (doors, fenders, quarter panels, hood) as a professional printed vinyl wrap, wrapping it to the panel contours, seams, curvature and reflections so it looks genuinely printed on the car.`,
    ARTWORK_ONLY_RULE,
    SCENE_LOCK_RULE,
    SURFACE_RULE,
    logoSpellingClause,
    `Output a single edited image. No watermark, no text commentary.`,
  ]
    .filter(Boolean)
    .join(" ")

  return {
    vehicle: { id: vehicle.id, name: vehicle.name },
    color: { id: color.id, name: color.name, hex: color.hex },
    finish: { id: finish.id, name: finish.name },
    style: { id: style.id, name: style.name },
    coverageSqft: vehicle.coverageSqFt ?? null,
    summary,
    driverPrompt,
    baseDriverPrompt,
    artworkApplyPrompt,
    brief,
  }
}

export type GeneratedRender = GeneratedImage

/**
 * Generates a single photorealistic driver-side render of the wrapped vehicle.
 *
 * When the client uploads artwork we run a two-step composite: (1) render a
 * CLEAN base-plate vehicle (no artwork) to lock a neutral studio scene, then
 * (2) apply ONLY the artwork's graphics onto that vehicle's body panels — the
 * base plate anchors the environment so the uploaded flyer's own background
 * can never bleed onto the floor or scene. With no artwork it is a single
 * text-to-image call.
 *
 * We intentionally render only one side. The earlier two-sided pipeline chained
 * up to three dependent model calls (base plate → artwork apply → passenger
 * apply), each with its own retries, which routinely exceeded the request time
 * budget and surfaced to users as the "render engine is busy" error.
 */
export async function generateWrapRender(
  spec: ResolvedWrapSpec,
  logo?: GeneratedImage | null,
): Promise<GeneratedImage> {
  if (logo) {
    const basePlate = await generateImageFromPrompt(spec.baseDriverPrompt, "16:9")
    return generateImageFromReferences({
      prompt: spec.artworkApplyPrompt,
      references: [basePlate, logo],
    })
  }
  return generateImageFromPrompt(spec.driverPrompt, "16:9")
}

/** The camera angles a client can inspect the finished wrap from. */
export type WrapView = "driver" | "passenger" | "front" | "rear" | "hood"

/** Camera-move instructions for every angle other than the primary driver view. */
const ANGLE_INSTRUCTIONS: Record<Exclude<WrapView, "driver">, string> = {
  passenger:
    "the PASSENGER side (right flank): the vehicle now faces the OTHER direction, its front pointing to the RIGHT, showing the complete right-hand side profile with the right-hand doors and both right wheels",
  front:
    "a straight-on FRONT three-quarter view showing the full front of the vehicle — grille, front bumper, headlights, hood and windshield",
  rear:
    "a REAR three-quarter view from behind showing the tailgate/trunk, rear bumper, tail lights and rear window",
  hood:
    "a high front angle looking slightly DOWN over the HOOD, clearly showing the entire hood surface, windshield and roof from above",
}

/**
 * Renders one additional camera angle of an already-generated wrap. The finished
 * primary (driver) render is the ONLY reference — it already has the wrap and
 * any client artwork correctly printed on the bodywork, so the model just moves
 * the camera and extends that same design onto newly visible panels.
 *
 * We deliberately do NOT re-feed the raw uploaded flyer here. Passing the flat
 * rectangular artwork as a second reference is exactly what caused the client's
 * marketing graphics to bleed onto the studio floor on rear/hood angles — the
 * model reproduced the whole flyer instead of only what belongs on the car.
 *
 * This is a SINGLE model call, run on demand when the client clicks an angle,
 * which keeps us clear of the request time budget that broke the old
 * render-everything-up-front pipeline.
 */
export async function generateWrapAngle(
  spec: ResolvedWrapSpec,
  angle: Exclude<WrapView, "driver">,
  baseRender: GeneratedImage,
): Promise<GeneratedImage> {
  const prompt = [
    `IMAGE 1 is a finished photograph of a professionally wrapped vehicle in a studio — the wrap design is already printed on its body.`,
    `Produce a NEW photograph of the SAME vehicle with the IDENTICAL wrap design — same colors, finish, graphics, logos, text and layout as IMAGE 1 — but seen from ${ANGLE_INSTRUCTIONS[angle]}.`,
    `Extend the wrap design already visible in IMAGE 1 onto any body panels newly revealed by this angle, as if the same printed vinyl continues around the vehicle. Do NOT invent new logos or text, and keep all lettering forward-reading and correctly spelled — do NOT mirror or reverse text.`,
    spec.brief.rooftopDisplay ? "Keep the illuminated digital rooftop display on the roof." : "",
    SCENE_LOCK_RULE,
    SURFACE_RULE,
    `Keep the same studio, floor, lighting and photographic style as IMAGE 1. This must be a genuinely different camera angle, NOT a copy of IMAGE 1. Output a single image, no watermark, no text commentary.`,
  ]
    .filter(Boolean)
    .join(" ")

  return generateImageFromReferences({ prompt, references: [baseRender] })
}

/**
 * Applies a single client-requested tweak to an existing render (e.g. "make the
 * logo bigger", "brighter blue") without regenerating from scratch. Keeps the
 * vehicle, angle, background and overall design fixed.
 */
export async function refineWrapRender(
  instruction: string,
  current: GeneratedImage,
): Promise<GeneratedImage> {
  const prompt = [
    `The provided image is a photorealistic wrapped-vehicle mockup.`,
    `Make ONLY this specific adjustment requested by the client: "${instruction}".`,
    `Keep everything else exactly the same — same vehicle, same viewing angle, same background and lighting, same overall wrap design, colors and branding. Apply only the requested change.`,
    SURFACE_RULE,
    `Output a single edited image. No text commentary, no watermark.`,
  ].join(" ")

  return generateImageFromReference({
    prompt,
    referenceBytes: current.bytes,
    referenceMimeType: current.mimeType,
  })
}
