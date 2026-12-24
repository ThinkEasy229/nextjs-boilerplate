"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { ImagePlus, Loader2, X } from "lucide-react"

const DEFAULT_MAX_MB = 12

/**
 * Longest edge we send to the image model. Logos / reference photos do not
 * need more than this to be reproduced faithfully, and it keeps the payload
 * well under the server-action body limit even for huge camera uploads.
 */
const MAX_EDGE_PX = 1024
/** Hard ceiling on the encoded payload we hand to the server action (bytes). */
const MAX_PAYLOAD_BYTES = 900 * 1024

/**
 * Downscales + re-encodes an image file on the client into a compact data URL.
 * PNG (with alpha) is preserved for transparent logos; everything else becomes
 * JPEG. Iteratively lowers quality / size until the payload fits the ceiling.
 */
async function compressImageFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const keepAlpha = file.type === "image/png" || file.type === "image/webp" || file.type === "image/svg+xml"

  let scale = Math.min(1, MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height))
  let quality = 0.88

  for (let attempt = 0; attempt < 6; attempt++) {
    const w = Math.max(1, Math.round(bitmap.width * scale))
    const h = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas unavailable")
    ctx.drawImage(bitmap, 0, 0, w, h)

    // Try to keep transparency for logos first; fall back to JPEG if too large.
    const preferPng = keepAlpha && attempt < 2
    const dataUrl = preferPng ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", quality)

    // base64 length ≈ bytes * 4/3
    const approxBytes = Math.ceil((dataUrl.length - dataUrl.indexOf(",") - 1) * 0.75)
    if (approxBytes <= MAX_PAYLOAD_BYTES) {
      bitmap.close()
      return dataUrl
    }
    // Tighten and retry.
    if (preferPng) continue
    quality = Math.max(0.55, quality - 0.12)
    scale = scale * 0.85
  }
  bitmap.close()
  throw new Error("Image too complex to compress")
}

/**
 * Reusable image upload / preview control for the Labs. Reads the selected
 * image, downsizes/compresses it on the client, and passes a compact base64
 * data URL up via onChange so it can be sent to a server action for
 * reference-image generation without hitting body-size limits.
 */
export function ImageUpload({
  value,
  onChange,
  label = "Upload a photo",
  hint,
  maxMB = DEFAULT_MAX_MB,
}: {
  value: string | null
  onChange: (dataUrl: string | null) => void
  label?: string
  hint?: string
  maxMB?: number
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    setError(null)

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.")
      return
    }
    if (file.size > maxMB * 1024 * 1024) {
      setError(`Image must be under ${maxMB}MB.`)
      return
    }

    setReading(true)
    try {
      // Downscale + compress on the client so even large phone photos fit well
      // under the server-action body limit before we send them to the model.
      const dataUrl = await compressImageFile(file)
      onChange(dataUrl)
    } catch {
      // Fall back to the raw file if the canvas pipeline is unavailable.
      try {
        const raw = await new Promise<string | null>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null)
          reader.onerror = () => reject(reader.error)
          reader.readAsDataURL(file)
        })
        onChange(raw)
      } catch {
        setError("Could not read that image. Try another file.")
      }
    } finally {
      setReading(false)
    }
  }

  if (value) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black/40">
        <div className="relative aspect-video w-full">
          <Image src={value || "/placeholder.svg"} alt="Your uploaded reference" fill className="object-contain" />
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(null)
            if (inputRef.current) inputRef.current.value = ""
          }}
          className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black/90"
          aria-label="Remove uploaded image"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div className="grid gap-1.5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 px-4 py-6 text-center transition hover:border-accent/60 hover:bg-white/10"
      >
        {reading ? (
          <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
        ) : (
          <ImagePlus className="size-6 text-accent" aria-hidden="true" />
        )}
        <span className="text-sm font-semibold text-white">{label}</span>
        {hint && <span className="max-w-[240px] text-[11px] text-white/50 text-pretty">{hint}</span>}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
