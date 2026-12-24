"use client"

import { Copy, Download, Loader2, Share2 } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { getShareRenderDataUrlAction, type ShareKind } from "@/app/share-actions"
import { Button } from "@/components/ui/button"
import { BUSINESS } from "@/lib/business"

const FORMATS = [
  { id: "square", label: "Post · 1:1", w: 1080, h: 1080 },
  { id: "story", label: "Story · 9:16", w: 1080, h: 1920 },
  { id: "wide", label: "Landscape", w: 1200, h: 630 },
] as const

type FormatId = (typeof FORMATS)[number]["id"]

const SITE_LABEL = BUSINESS.url.replace(/^https?:\/\//, "").replace(/\/$/, "")

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Image failed to load"))
    img.src = src
  })
}

/** Cover-fit draw: fills the whole canvas, cropping overflow (like object-cover). */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function composeCard(
  base: HTMLImageElement,
  mark: HTMLImageElement | null,
  w: number,
  h: number,
  title: string,
  subtitle: string,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!

  // 1. Base render, cover-fit.
  drawCover(ctx, base, w, h)

  const pad = Math.round(w * 0.055)

  // 2. Bottom scrim for legibility.
  const scrimTop = h * 0.5
  const grad = ctx.createLinearGradient(0, scrimTop, 0, h)
  grad.addColorStop(0, "rgba(10,15,30,0)")
  grad.addColorStop(1, "rgba(8,12,24,0.92)")
  ctx.fillStyle = grad
  ctx.fillRect(0, scrimTop, w, h - scrimTop)

  // 3. Top-right CTA pill: "FREE MOCKUP".
  ctx.font = `700 ${Math.round(w * 0.026)}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
  const pillText = "FREE MOCKUP"
  const pillTextW = ctx.measureText(pillText).width
  const pillPadX = Math.round(w * 0.028)
  const pillH = Math.round(w * 0.066)
  const pillW = pillTextW + pillPadX * 2
  const pillX = w - pad - pillW
  const pillY = pad
  ctx.fillStyle = "#f97316" // brand accent (orange)
  roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2)
  ctx.fill()
  ctx.fillStyle = "#0b1020"
  ctx.textBaseline = "middle"
  ctx.textAlign = "center"
  ctx.fillText(pillText, pillX + pillW / 2, pillY + pillH / 2 + 1)

  // 4. Branding row (bottom-left): white chip w/ mark + business name + tagline.
  ctx.textAlign = "left"
  const chip = Math.round(w * 0.14)
  const chipY = h - pad - chip
  if (mark) {
    ctx.fillStyle = "#ffffff"
    roundRect(ctx, pad, chipY, chip, chip, Math.round(chip * 0.24))
    ctx.fill()
    const inset = Math.round(chip * 0.16)
    const mScale = Math.min((chip - inset * 2) / mark.width, (chip - inset * 2) / mark.height)
    const mw = mark.width * mScale
    const mh = mark.height * mScale
    ctx.drawImage(mark, pad + (chip - mw) / 2, chipY + (chip - mh) / 2, mw, mh)
  }

  const textX = mark ? pad + chip + Math.round(w * 0.035) : pad
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = "#ffffff"
  ctx.font = `800 ${Math.round(w * 0.05)}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
  ctx.fillText(BUSINESS.name, textX, chipY + chip * 0.44)
  ctx.fillStyle = "rgba(255,255,255,0.72)"
  ctx.font = `500 ${Math.round(w * 0.03)}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
  const contactLine = BUSINESS.phoneDisplay ? BUSINESS.phoneDisplay + "  ·  " + SITE_LABEL : SITE_LABEL
  ctx.fillText(contactLine, textX, chipY + chip * 0.78)

  // 5. Headline above the branding row.
  const headlineY = chipY - Math.round(w * 0.04)
  ctx.fillStyle = "#ffffff"
  ctx.font = `800 ${Math.round(w * 0.058)}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
  const line = title.length > 34 ? title.slice(0, 33).trimEnd() + "…" : title
  ctx.fillText(line, pad, headlineY)
  if (subtitle) {
    ctx.fillStyle = "#f97316"
    ctx.font = `700 ${Math.round(w * 0.03)}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
    ctx.fillText(subtitle.toUpperCase(), pad, headlineY + Math.round(w * 0.048))
  }

  return canvas
}

export function SocialShareCard({
  kind,
  renderPath,
  title,
  subtitle = "",
  className = "",
}: {
  kind: ShareKind
  renderPath: string | null
  title: string
  subtitle?: string
  className?: string
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState<FormatId | null>(null)
  const [pending, startTransition] = useTransition()

  // Fetches (once) a CORS-safe data URL of the render, cached in state.
  async function ensureDataUrl(): Promise<string | null> {
    if (dataUrl) return dataUrl
    return new Promise((resolve) => {
      startTransition(async () => {
        const res = await getShareRenderDataUrlAction(kind, renderPath)
        if (!res.ok || !res.dataUrl) {
          toast.error(res.message)
          resolve(null)
          return
        }
        setDataUrl(res.dataUrl)
        resolve(res.dataUrl)
      })
    })
  }

  async function handleDownload(format: (typeof FORMATS)[number]) {
    setBusy(format.id)
    try {
      const url = await ensureDataUrl()
      if (!url) return
      const [base, mark] = await Promise.all([
        loadImage(url),
        loadImage("/images/think-easy-official.png").catch(() => null),
      ])
      const canvas = composeCard(base, mark, format.w, format.h, title, subtitle)
      const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/png", 0.95))
      if (!blob) throw new Error("Export failed")
      const link = document.createElement("a")
      const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "mockup"
      link.href = URL.createObjectURL(blob)
      link.download = `think-easy-${safeName}-${format.id}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(link.href)
      toast.success(`${format.label} image downloaded.`)
    } catch (err) {
      console.log("[v0] share export failed:", err instanceof Error ? err.message : String(err))
      toast.error("Could not create the share image. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  function handleCopyCaption() {
    const caption =
      `${title} — designed with ${BUSINESS.name}. ` +
      `Want to see YOUR idea like this, free? ${SITE_LABEL}\n\n` +
      `#${kind === "billboard" ? "billboardadvertising" : "vehiclewraps"} #${BUSINESS.address.city.toLowerCase()}ga ` +
      `#smallbusiness #advertising #thinkeasyagency`
    navigator.clipboard?.writeText(caption).then(
      () => toast.success("Caption copied — paste it with your image."),
      () => toast.error("Couldn't copy the caption."),
    )
  }

  return (
    <div className={`rounded-2xl border border-white/10 bg-black/30 p-4 ${className}`}>
      <div className="mb-3 flex items-center gap-2">
        <Share2 className="size-4 text-accent" aria-hidden="true" />
        <p className="font-sans text-sm font-bold text-white">Share this mockup</p>
      </div>
      <p className="mb-3 text-xs text-white/60 text-pretty">
        Download a branded, social-ready image with your logo and details baked in — post it to Instagram, Facebook, or
        anywhere to promote your brand.
      </p>
      <div className="flex flex-wrap gap-2">
        {FORMATS.map((f) => (
          <Button
            key={f.id}
            size="sm"
            variant="outline"
            onClick={() => handleDownload(f)}
            disabled={busy !== null || pending}
            className="border-white/15 bg-white/5 text-white hover:bg-white/10"
          >
            {busy === f.id ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-4" aria-hidden="true" />
            )}
            {f.label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          onClick={handleCopyCaption}
          className="text-white/70 hover:bg-white/10 hover:text-white"
        >
          <Copy className="size-4" aria-hidden="true" />
          Copy caption
        </Button>
      </div>
    </div>
  )
}
