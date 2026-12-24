import "server-only"

import {
  generateImageFromPrompt,
  generateImageFromReference,
  generateImageFromReferences,
  type GeneratedImage,
} from "@/lib/ai-image"
import { BILLBOARD_FORMATS, BILLBOARD_INDEX, type BillboardConfig } from "@/lib/billboards"

export interface ResolvedBillboardSpec {
  billboardId: string
  billboardName: string
  stateCode: string
  stateName: string
  city: string
  billboardType: string
  formatName: string
  widthFt: number
  heightFt: number
  resolution: string | null
  dailyImpressions: number
  summary: string
  /** Text-to-image prompt (design a fresh creative on the board). */
  prompt: string
  /** Image-to-image prompt (place the client's uploaded artwork on the board). */
  referencePrompt: string
  /** Scene-locked regen from a base plate + brief (keep scene, swap the ad). */
  platePrompt: string
  /** Scene-locked regen from a base plate + uploaded artwork. */
  plateReferencePrompt: string
  config: BillboardConfig
}

/** Resolves a billboard config into a full spec + AI prompts. Throws if invalid. */
export function resolveBillboardSpec(config: BillboardConfig): ResolvedBillboardSpec {
  const entry = BILLBOARD_INDEX[config.billboardId]
  if (!entry) throw new Error("Unknown billboard")
  const { billboard, state } = entry
  const format = BILLBOARD_FORMATS[billboard.formatId]
  if (!format) throw new Error("Unknown billboard format")

  const brand = config.brandName?.trim()
  const headline = config.headline?.trim()
  const message = config.message?.trim()
  const logo = config.logoNotes?.trim()
  const vibe = config.themeVibe?.trim()

  const typeLabel = format.type === "digital" ? "bright full-color LED digital billboard" : "printed vinyl billboard"

  const sceneClause =
    format.type === "digital"
      ? `The billboard is a glowing ${typeLabel} in ${billboard.city}, ${state.name}, at ${billboard.location}, shot at dusk so the LED display is vivid and luminous.`
      : `The billboard is a large ${typeLabel} in ${billboard.city}, ${state.name}, at ${billboard.location}, shot in bright daylight.`

  const brandClause = brand ? `The advertisement is for a brand called "${brand}".` : ""
  const headlineClause = headline ? `The billboard prominently displays the headline text: "${headline}".` : ""
  const messageClause = message ? `Supporting copy / call to action: "${message}".` : ""
  const logoClause = logo ? `Include a logo treatment: ${logo}.` : ""
  const vibeClause = vibe ? `Overall creative style: ${vibe}.` : "Overall creative style: bold and eye-catching."

  // Image models routinely garble billboard copy. Force exact spelling of any
  // supplied text; if none is supplied, forbid invented lettering.
  const bbTextPieces: string[] = []
  if (headline) bbTextPieces.push(`the headline must read exactly "${headline}"`)
  if (brand) bbTextPieces.push(`the brand name must read exactly "${brand}"`)
  if (message) bbTextPieces.push(`the supporting copy must read exactly "${message}"`)
  const spellingClause = bbTextPieces.length
    ? `CRITICAL TEXT RULE: ${bbTextPieces.join(", and ")}. Render every word with clean, professional, perfectly spelled typography — no gibberish, no distorted, duplicated, backwards, or invented letters, and do not add any words that are not specified.`
    : `Do not put any text, words, or letters on the billboard face — keep it a purely graphic ad so no misspelled or gibberish text can appear.`

  // Text-to-image: design a whole billboard creative from scratch.
  const prompt = [
    `Photorealistic wide advertising photograph of an outdoor billboard advertisement.`,
    sceneClause,
    `The billboard has a ${format.widthFt}:${format.heightFt} aspect ratio (${format.name} format).`,
    brandClause,
    headlineClause,
    messageClause,
    logoClause,
    vibeClause,
    spellingClause,
    `Show the billboard in its real environment with surrounding highway, cars, sky and structures for scale.`,
    `Professional out-of-home advertising mockup, crisp, high detail, realistic lighting and perspective. No watermark.`,
  ]
    .filter(Boolean)
    .join(" ")

  // Image-to-image: place the client's supplied artwork onto this billboard.
  const referencePrompt = [
    `Take the artwork/design in the provided image and realistically place it as the advertisement displayed on an outdoor billboard.`,
    sceneClause,
    `Fit the supplied artwork to the billboard's ${format.widthFt}:${format.heightFt} display area (${format.name} format), preserving its colors and content.`,
    `Show the billboard in a realistic environment with correct perspective, lighting, and scale — highway, cars, sky and structures around it.`,
    format.type === "digital"
      ? `Make the artwork look like it is emitting light on the LED screen.`
      : `Make the artwork look printed on vinyl with natural daylight.`,
    `Photorealistic out-of-home mockup, high detail. Output a single image. No watermark.`,
  ]
    .filter(Boolean)
    .join(" ")

  // Scene-lock clause shared by both regeneration prompts: the provided image
  // is the fixed base plate; keep everything except the ad face identical.
  const keepSceneClause = [
    `The provided image is a photo of this exact billboard in its real environment.`,
    `Keep the billboard structure, its physical location and surroundings, the sky, the perspective, the camera angle, and the lighting EXACTLY the same as in the provided image.`,
    `Do NOT move the billboard, change the location, change the time of day, or alter anything around the billboard.`,
  ].join(" ")

  // Scene-locked regen from the base plate + creative brief.
  const platePrompt = [
    keepSceneClause,
    `Only replace the advertisement shown on the billboard's display face with a new creative design.`,
    brandClause,
    headlineClause,
    messageClause,
    logoClause,
    vibeClause,
    spellingClause,
    format.type === "digital"
      ? `Render the new ad as a bright, light-emitting LED display.`
      : `Render the new ad as printed vinyl under the same daylight.`,
    `Output a single photorealistic image. No watermark.`,
  ]
    .filter(Boolean)
    .join(" ")

  // Scene-locked regen from the base plate (image 1) + uploaded artwork (image 2).
  const plateReferencePrompt = [
    `You are given two images. The first image is a billboard in its real environment. The second image is advertising artwork.`,
    keepSceneClause.replace("The provided image is", "The first image is"),
    `Replace ONLY the advertisement on the billboard's display face with the artwork from the second image, fitted to the ${format.widthFt}:${format.heightFt} display area and preserving the artwork's colors and content.`,
    format.type === "digital"
      ? `Make the artwork look like it is emitting light on the LED screen.`
      : `Make the artwork look printed on vinyl under the same daylight.`,
    `Output a single photorealistic image. No watermark.`,
  ]
    .filter(Boolean)
    .join(" ")

  const summary = [
    `${format.name} (${format.type})`,
    `${billboard.name}, ${billboard.city}, ${state.code}`,
    brand ? `for ${brand}` : null,
    headline ? `“${headline}”` : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return {
    billboardId: billboard.id,
    billboardName: billboard.name,
    stateCode: state.code,
    stateName: state.name,
    city: billboard.city,
    billboardType: format.type,
    formatName: format.name,
    widthFt: format.widthFt,
    heightFt: format.heightFt,
    resolution: format.resolution ?? null,
    dailyImpressions: billboard.dailyImpressions,
    summary,
    prompt,
    referencePrompt,
    platePrompt,
    plateReferencePrompt,
    config,
  }
}

export type GeneratedBillboardRender = GeneratedImage

/** Generate a billboard mockup from a text prompt. */
export async function generateBillboardRender(prompt: string): Promise<GeneratedBillboardRender> {
  return generateImageFromPrompt(prompt, "16:9")
}

/** Generate a billboard mockup by placing the client's uploaded artwork. */
export async function generateBillboardRenderFromArtwork(
  referencePrompt: string,
  reference: GeneratedImage,
): Promise<GeneratedBillboardRender> {
  return generateImageFromReference({
    prompt: referencePrompt,
    referenceBytes: reference.bytes,
    referenceMimeType: reference.mimeType,
  })
}

/**
 * Scene-locked regeneration: keep the existing scene (the `plate`) and only
 * refresh the ad on the billboard face from the creative brief.
 */
export async function regenerateBillboardOnPlate(
  platePrompt: string,
  plate: GeneratedImage,
): Promise<GeneratedBillboardRender> {
  return generateImageFromReferences({ prompt: platePrompt, references: [plate] })
}

/**
 * Scene-locked regeneration with uploaded artwork: keep the existing scene
 * (the `plate`, passed first) and place the client's `artwork` (passed second)
 * on the billboard face.
 */
export async function placeArtworkOnPlate(
  plateReferencePrompt: string,
  plate: GeneratedImage,
  artwork: GeneratedImage,
): Promise<GeneratedBillboardRender> {
  return generateImageFromReferences({
    prompt: plateReferencePrompt,
    references: [plate, artwork],
  })
}
