import "server-only"

import { generateText } from "ai"
import { after } from "next/server"
import { checkGatewayBalance } from "@/lib/gateway-balance"

function scheduleBalanceCheck(force = false): void {
  try {
    after(() => checkGatewayBalance({ force }))
  } catch {
    // Outside a request scope (e.g. a script); the next in-request generation will check.
  }
}

/**
 * Single image model used for every generation path (fresh text-to-image AND
 * reference / scene-lock compositing).
 *
 * Why one model: the Imagen text-to-image models (e.g. imagen-4.0-generate-001)
 * are NOT accessible via the AI Gateway for this project/region — they return
 * a 404 ("Publisher model ... was not found or your project does not have
 * access to it"), which surfaced to users as the "render engine is busy" error.
 * Gemini 3.1 Flash Image is fast, high-throughput, reliably available here, and
 * can generate from a pure text prompt as well as from reference images, so it
 * powers all paths.
 */
const IMAGE_MODEL = "google/gemini-3.1-flash-image"

export interface GeneratedImage {
  bytes: Uint8Array
  mimeType: string
}

type ImageContent = Array<
  | { type: "text"; text: string }
  | { type: "file"; data: Uint8Array; mediaType: string }
>

const MAX_IMAGE_ATTEMPTS = 2

function imageErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined
  const value = error as { statusCode?: number; cause?: unknown }
  return value.statusCode ?? (value.cause !== error ? imageErrorStatus(value.cause) : undefined)
}

export function imageFailureMessage(error: unknown): string {
  const status = imageErrorStatus(error)
  if (status === 402) return "Image generation is unavailable because the service credit balance needs replenishing. Please contact the team; retrying will not help yet."
  if (status === 401 || status === 403 || status === 404) return "Image generation needs a service configuration update. Please contact the team."
  if (status === 429) return "The image provider is receiving too many requests. Please wait a minute before trying again."
  return "We couldn't finish generating or saving this image. Please try again shortly. If it continues, contact the team."
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Runs the image model on the given multimodal content and returns the first
 * image it produces.
 *
 * Robustness: flash image models occasionally reply with only text (a
 * description or clarifying note) instead of an image, and the gateway can
 * throw transient errors (rate limits, timeouts) — both of which previously
 * surfaced to users as the "render engine is busy" error, especially on a
 * rapid "Regenerate". We retry several times with backoff, treating BOTH a
 * thrown error and an image-less reply as retryable, and on later attempts we
 * append a forceful instruction so the model returns an actual image.
 */
async function runImageModel(content: ImageContent): Promise<GeneratedImage> {
  let lastError: unknown = null

  for (let attempt = 0; attempt < MAX_IMAGE_ATTEMPTS; attempt++) {
    // After the first miss, harden the instruction to force image output.
    const attemptContent: ImageContent =
      attempt === 0
        ? content
        : [
            ...content,
            {
              type: "text",
              text: "Return the final rendered IMAGE only. Do not reply with text, questions, or an explanation — output the generated image.",
            },
          ]

    try {
      const result = await generateText({
        model: IMAGE_MODEL,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(55_000),
        messages: [{ role: "user", content: attemptContent }],
      })
      const imageFile = result.files.find((f) => f.mediaType?.startsWith("image/"))
      if (imageFile) {
        scheduleBalanceCheck()
        return { bytes: imageFile.uint8Array, mimeType: imageFile.mediaType }
      }
      lastError = new Error("The image model returned no image.")
    } catch (err) {
      lastError = err
      const status = imageErrorStatus(err)
      if (status === 402) scheduleBalanceCheck(true)
      if (status && status < 500 && status !== 408 && status !== 429) throw err
    }

    // Backoff before the next try (skip the wait after the final attempt).
    if (attempt < MAX_IMAGE_ATTEMPTS - 1) {
      await sleep(1500 * (attempt + 1) + Math.floor(Math.random() * 1000))
    }
  }

  throw lastError instanceof Error ? lastError : new Error("The image model returned no image.")
}

/**
 * Generates an image purely from a text prompt (no reference photo). The aspect
 * ratio is passed as a prompt instruction, since Gemini image generation does
 * not take a dedicated aspectRatio parameter the way the Imagen models did.
 */
export async function generateImageFromPrompt(
  prompt: string,
  aspectRatio: `${number}:${number}` = "16:9",
): Promise<GeneratedImage> {
  const text = `${prompt}\n\nComposition: output a single image with a ${aspectRatio} landscape aspect ratio.`
  return runImageModel([{ type: "text", text }])
}

/**
 * Generates an image using an uploaded reference photo plus a text prompt,
 * via a multimodal image model. Use this when the client uploads their own
 * vehicle photo or ad artwork and we need to transform / composite it.
 * Throws if the model returns no image.
 */
export async function generateImageFromReference(params: {
  prompt: string
  referenceBytes: Uint8Array
  referenceMimeType: string
}): Promise<GeneratedImage> {
  return generateImageFromReferences({
    prompt: params.prompt,
    references: [{ bytes: params.referenceBytes, mimeType: params.referenceMimeType }],
  })
}

/**
 * Like `generateImageFromReference`, but accepts multiple reference images in
 * order. Used for compositing edits where the scene must stay fixed — e.g.
 * "keep this billboard base plate, place this artwork on its face" passes the
 * base plate first and the artwork second. Throws if the model returns no image.
 */
export async function generateImageFromReferences(params: {
  prompt: string
  references: GeneratedImage[]
}): Promise<GeneratedImage> {
  const { prompt, references } = params

  // Reference image(s) first, then the instruction — leading with the artwork
  // helps the model anchor on the client's real logo before reading the prompt.
  const content: ImageContent = [
    ...references.map((ref) => ({
      type: "file" as const,
      data: ref.bytes,
      mediaType: ref.mimeType,
    })),
    { type: "text", text: prompt },
  ]

  return runImageModel(content)
}

/**
 * Decodes a base64 data URL (e.g. "data:image/png;base64,....") into raw bytes
 * plus its mime type. Returns null when the input is not a usable image data URL.
 */
export function decodeDataUrl(dataUrl: string | null | undefined): GeneratedImage | null {
  if (!dataUrl) return null
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl.trim())
  if (!match) return null
  const mimeType = match[1]
  try {
    const bytes = Uint8Array.from(Buffer.from(match[2], "base64"))
    if (bytes.byteLength === 0) return null
    return { bytes, mimeType }
  } catch {
    return null
  }
}
