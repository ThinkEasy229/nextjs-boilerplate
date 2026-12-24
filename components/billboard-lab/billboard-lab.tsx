"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState, useTransition } from "react"
import {
  Building2,
  Eye,
  ImageIcon,
  MapPin,
  Monitor,
  Ruler,
  Send,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react"

import { ImageUpload } from "@/components/lab/image-upload"
import { MockupPaywall } from "@/components/lab/mockup-paywall"
import { SocialShareCard } from "@/components/marketing/social-share-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  generateBillboardPreviewAction,
  submitBillboardAction,
  type BillboardGenerateState,
} from "@/app/billboard-actions"
import {
  BILLBOARD_FORMATS,
  BILLBOARD_STATES,
  THEME_VIBES,
  formatImpressions,
  type Billboard,
  type BillboardConfig,
} from "@/lib/billboards"

type Phase = "idle" | "generating" | "ready" | "submitting" | "submitted"

export function BillboardLab({ isSignedIn }: { isSignedIn: boolean }) {
  const [stateCode, setStateCode] = useState(BILLBOARD_STATES[0].code)
  const [billboardId, setBillboardId] = useState(BILLBOARD_STATES[0].billboards[0].id)

  const [brandName, setBrandName] = useState("")
  const [headline, setHeadline] = useState("")
  const [message, setMessage] = useState("")
  const [logoNotes, setLogoNotes] = useState("")
  const [themeVibe, setThemeVibe] = useState("")
  const [phone, setPhone] = useState("")
  const [artworkDataUrl, setArtworkDataUrl] = useState<string | null>(null)

  const [phase, setPhase] = useState<Phase>("idle")
  const [renderUrl, setRenderUrl] = useState<string | null>(null)
  const [renderPath, setRenderPath] = useState<string | null>(null)
  // The first render of a placement becomes the fixed "base plate" so that
  // regenerating only changes the ad, not the billboard or its location.
  const [basePlatePath, setBasePlatePath] = useState<string | null>(null)
  const [renderPrompt, setRenderPrompt] = useState<string | null>(null)
  const [usedReference, setUsedReference] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const activeState = useMemo(
    () => BILLBOARD_STATES.find((s) => s.code === stateCode) ?? BILLBOARD_STATES[0],
    [stateCode],
  )
  const billboard = useMemo(
    () => activeState.billboards.find((b) => b.id === billboardId) ?? activeState.billboards[0],
    [activeState, billboardId],
  )
  const format = BILLBOARD_FORMATS[billboard.formatId]

  const config: BillboardConfig = {
    billboardId: billboard.id,
    brandName,
    headline,
    message,
    logoNotes,
    themeVibe,
    phone,
  }

  // Brief / artwork tweak: drop the shown render so the user regenerates, but
  // KEEP the base plate so the scene stays locked to the same billboard.
  function invalidateRender() {
    if (phase === "ready") {
      setPhase("idle")
      setRenderUrl(null)
      setRenderPath(null)
    }
  }

  // Placement change (different state or billboard): the scene must change, so
  // clear the base plate and start fresh.
  function resetPlacement() {
    setPhase("idle")
    setRenderUrl(null)
    setRenderPath(null)
    setBasePlatePath(null)
  }

  function selectState(code: string) {
    const next = BILLBOARD_STATES.find((s) => s.code === code)
    if (!next) return
    setStateCode(code)
    setBillboardId(next.billboards[0].id)
    resetPlacement()
  }

  function handleGenerate() {
    setError(null)
    setNotice(null)
    setPhase("generating")
    startTransition(async () => {
      let res: BillboardGenerateState
      try {
        res = await generateBillboardPreviewAction(config, artworkDataUrl, basePlatePath)
      } catch {
        setPhase("idle")
        setError("The render engine hit a snag. Please try again.")
        return
      }
      if (!res.ok || !res.renderUrl) {
        setPhase("idle")
        if (res.paywall) setPaywallOpen(true)
        else setError(res.message)
        return
      }
      setRenderUrl(res.renderUrl)
      setRenderPath(res.renderPath ?? null)
      // Lock the first render of this placement as the base plate so every
      // later regeneration keeps the same billboard + location.
      if (!basePlatePath && res.renderPath) setBasePlatePath(res.renderPath)
      setRenderPrompt(res.renderPrompt ?? null)
      setUsedReference(Boolean(res.usedReference))
      if (res.sceneLocked) {
        setNotice(
          "Only the ad on the billboard changed — the same location, angle, and lighting are kept from your first render.",
        )
      }
      setPhase("ready")
    })
  }

  function handleSubmit() {
    setError(null)
    setNotice(null)
    setPhase("submitting")
    startTransition(async () => {
      const res = await submitBillboardAction(config, renderPath, renderPrompt, usedReference)
      if (!res.ok) {
        setPhase("ready")
        setError(res.message)
        return
      }
      setPhase("submitted")
      setNotice(res.message)
    })
  }

  return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">

      {/* ===== Stage ===== */}
        <div className="flex min-w-0 flex-col gap-4">

        <BillboardStage
          phase={phase}
          renderUrl={renderUrl}
          billboard={billboard}
          stateName={activeState.name}
          formatName={format.name}
          billboardType={format.type}
        />

        {/* Action bar */}
        <div className="hud-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/40">Selected placement</p>
            <p className="truncate font-sans text-sm font-bold text-white">
              {billboard.name} · {activeState.code}
            </p>
          </div>

          {phase === "ready" || phase === "submitting" || phase === "submitted" ? (
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleGenerate} disabled={isPending}>
                <Wand2 className="size-4" aria-hidden="true" />
                Regenerate
              </Button>
              {isSignedIn ? (
                <Button
                  onClick={handleSubmit}
                  disabled={isPending || phase === "submitted"}
                  className="font-semibold shadow-lg shadow-accent/20"
                >
                  <Send className="size-4" aria-hidden="true" />
                  {phase === "submitted" ? "Sent to design team" : "Send to design team"}
                </Button>
              ) : (
                <Button
                  render={<Link href={`/sign-in?redirect_url=${encodeURIComponent("/billboards")}`} />}
                  nativeButton={false}
                  className="font-semibold shadow-lg shadow-accent/20"
                >
                  <Send className="size-4" aria-hidden="true" />
                  Sign in to send
                </Button>
              )}
            </div>
          ) : (
            <Button
              onClick={handleGenerate}
              disabled={isPending || phase === "generating"}
              className="neon-glow font-semibold"
            >
              <Wand2 className="size-5" aria-hidden="true" />
              {artworkDataUrl ? "Generate from my artwork" : "Generate mockup"}
            </Button>
          )}
        </div>

        <p className="px-1 text-xs leading-relaxed text-muted-foreground text-pretty">
          {basePlatePath
            ? "Regenerating keeps this exact billboard and location — only the ad on the board changes. These AI mockups are a close approximation to help you visualize your placement; final artwork is perfected by our design team."
            : "Generate a mockup, then use Regenerate to try new ad ideas on the same billboard and location. Changing the state or billboard starts a new scene."}
        </p>

        {phase === "ready" && !isSignedIn && (
          <p className="rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-foreground text-pretty">
            Like what you see? Create a free account to send this mockup to our design team and book your space.
          </p>
        )}

        {error && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-foreground">
            {notice}
          </p>
        )}

        {isSignedIn && (phase === "ready" || phase === "submitted") && renderPath && (
          <SocialShareCard
            kind="billboard"
            renderPath={renderPath}
            title={brandName || billboard.name}
            subtitle={`${billboard.city}, ${activeState.code}`}
          />
        )}
      </div>

      {/* ===== Config panel ===== */}
      <div className="hud-panel flex flex-col gap-6 rounded-xl p-5">
        {/* State selector */}
        <Section title="1 · Choose your state" icon={MapPin}>
          <select
            value={stateCode}
            onChange={(e) => selectState(e.target.value)}
            aria-label="Select state"
            className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm font-medium text-white outline-none focus:border-accent"
          >
            {BILLBOARD_STATES.map((s) => (
              <option key={s.code} value={s.code} className="bg-neutral-900">
                {s.name} ({s.billboards.length})
              </option>
            ))}
          </select>
        </Section>

        {/* Billboard picker */}
        <Section title="2 · Pick a billboard" icon={Building2}>
          <div className="flex flex-col gap-2">
            {activeState.billboards.map((b) => {
              const f = BILLBOARD_FORMATS[b.formatId]
              const active = b.id === billboard.id
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBillboardId(b.id)
                    resetPlacement()
                  }}
                  aria-pressed={active}
                  className={`rounded-lg border p-3 text-left transition ${
                    active
                      ? "border-accent bg-accent/10 neon-glow"
                      : "border-white/10 bg-black/20 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-sans text-sm font-bold text-white">{b.name}</span>
                    <TypeBadge type={f.type} />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-white/50">{b.location}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-wide text-white/60">
                    <span className="inline-flex items-center gap-1">
                      <Ruler className="size-3 text-accent" aria-hidden="true" />
                      {f.widthFt}×{f.heightFt} ft
                    </span>
                    {f.resolution && (
                      <span className="inline-flex items-center gap-1">
                        <Monitor className="size-3 text-accent" aria-hidden="true" />
                        {f.resolution}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3 text-accent" aria-hidden="true" />
                      {formatImpressions(b.dailyImpressions)}/day
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </Section>

        {/* Artwork upload */}
        <Section title="Upload your artwork (optional)" icon={ImageIcon}>
          <p className="-mt-1 mb-2 text-xs text-white/50 text-pretty">
            Have a design already? Upload it and we&apos;ll place it on the selected billboard. Otherwise, describe it
            below and we&apos;ll design one for you.
          </p>
          <ImageUpload
            value={artworkDataUrl}
            onChange={(url) => {
              setArtworkDataUrl(url)
              invalidateRender()
            }}
            label="Drop your ad artwork or click to upload"
          />
        </Section>

        {/* Creative brief */}
        <Section title="3 · Creative brief" icon={Sparkles}>
          <div className="flex flex-col gap-3">
            <Field label="Brand / business name">
              <Input
                value={brandName}
                onChange={(e) => {
                  setBrandName(e.target.value)
                  invalidateRender()
                }}
                placeholder="Think Easy Agency"
                className="border-white/10 bg-black/30 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Headline">
              <Input
                value={headline}
                onChange={(e) => {
                  setHeadline(e.target.value)
                  invalidateRender()
                }}
                placeholder="Drive Your Brand Further"
                className="border-white/10 bg-black/30 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Supporting message / call to action">
              <Textarea
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  invalidateRender()
                }}
                placeholder="Book your fleet wrap today · thinkeasy.com"
                rows={2}
                className="border-white/10 bg-black/30 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Logo & graphics notes">
              <Textarea
                value={logoNotes}
                onChange={(e) => {
                  setLogoNotes(e.target.value)
                  invalidateRender()
                }}
                placeholder="Bold logo top-left, phone number bottom-right"
                rows={2}
                className="border-white/10 bg-black/30 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Vibe">
              <div className="flex flex-wrap gap-2">
                {THEME_VIBES.map((v) => {
                  const active = themeVibe === v
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setThemeVibe(active ? "" : v)
                        invalidateRender()
                      }}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        active
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-white/15 bg-black/20 text-white/70 hover:border-white/40"
                      }`}
                    >
                      {v}
                    </button>
                  )
                })}
              </div>
            </Field>
            <Field label="Contact phone (for the design team)">
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
                className="border-white/10 bg-black/30 text-white placeholder:text-white/30"
              />
            </Field>
          </div>
        </Section>

        {/* Duplicate generate button: lets users generate right after filling
            out the brief without scrolling back up to the top action bar. */}
        <Button
          onClick={handleGenerate}
          disabled={isPending || phase === "generating"}
          className="neon-glow w-full font-semibold"
        >
          <Wand2 className="size-5" aria-hidden="true" />
          {phase === "ready" || phase === "submitting" || phase === "submitted"
            ? "Regenerate mockup"
            : artworkDataUrl
              ? "Generate from my artwork"
              : "Generate mockup"}
        </Button>
      </div>
      <MockupPaywall open={paywallOpen} onOpenChange={setPaywallOpen} isSignedIn={isSignedIn} />
    </div>
  )
}

/* ------------------------------- Stage ------------------------------------ */

function BillboardStage({
  phase,
  renderUrl,
  billboard,
  stateName,
  formatName,
  billboardType,
}: {
  phase: Phase
  renderUrl: string | null
  billboard: Billboard
  stateName: string
  formatName: string
  billboardType: string
}) {
  return (
    <div className="garage-floor relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10">
      {/* HUD chrome — only shown once there's a render for the current selection */}
      {renderUrl && phase !== "generating" && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-3">
          <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white/80 backdrop-blur-sm">
            {billboardType === "digital" ? (
              <Zap className="size-3 shrink-0 text-accent" aria-hidden="true" />
            ) : (
              <Building2 className="size-3 shrink-0 text-accent" aria-hidden="true" />
            )}
            <span className="truncate">{formatName}</span>
          </div>
          <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white/80 backdrop-blur-sm">
            <MapPin className="size-3 shrink-0 text-accent" aria-hidden="true" />
            <span className="truncate">
              {billboard.city}, {stateName}
            </span>
          </div>
        </div>
      )}

      {/* Render */}
      {renderUrl && phase !== "generating" && (
        <Image
          src={renderUrl || "/placeholder.svg"}
          alt={`Billboard mockup at ${billboard.name}`}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 60vw"
          unoptimized
        />
      )}

      {/* Generating */}
      {phase === "generating" && (
        <div className="absolute inset-0 z-10 grid place-items-center">
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-accent/30 to-transparent animate-scan" />
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="grid size-14 place-items-center rounded-2xl border border-accent/40 bg-accent/10">
              <Wand2 className="size-7 animate-pulse text-accent" aria-hidden="true" />
            </span>
            <p className="font-sans text-base font-bold uppercase tracking-wide text-white text-glow">
              Rendering your billboard…
            </p>
            <p className="max-w-xs text-sm text-white/50">Placing your creative on the {formatName}.</p>
          </div>
        </div>
      )}

      {/* Empty */}
      {phase !== "generating" && !renderUrl && <FeaturedBillboards />}
    </div>
  )
}

const FEATURED_BILLBOARDS = [
  { src: "/billboard-lab/hero-times-square.png", name: "Think Easy in Times Square", spec: "Agency campaign · New York digital" },
  { src: "/billboard-lab/hero-highway-digital.png", name: "Think Easy on the Interstate", spec: "Agency campaign · Highway bulletin" },
  { src: "/billboard-lab/hero-vegas.png", name: "Think Easy on the Strip", spec: "Agency campaign · Las Vegas digital" },
] as const

function FeaturedBillboards() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setActive((p) => (p + 1) % FEATURED_BILLBOARDS.length), 4000)
    return () => clearInterval(t)
  }, [])

  const build = FEATURED_BILLBOARDS[active]

  return (
    <div className="absolute inset-0">
      {FEATURED_BILLBOARDS.map((b, i) => (
        <Image
          key={b.src}
          src={b.src || "/placeholder.svg"}
          alt={`${b.name} — ${b.spec}`}
          fill
          priority={i === 0}
          className={`object-cover transition-opacity duration-1000 ${i === active ? "opacity-100" : "opacity-0"}`}
          sizes="(max-width: 1024px) 100vw, 60vw"
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/50" />
      <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white/80 backdrop-blur-sm">
        <Sparkles className="size-3 text-accent" aria-hidden="true" />
        Think Easy Agency campaigns
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="truncate font-sans text-lg font-black uppercase italic text-white text-glow">{build.name}</p>
          <p className="truncate font-mono text-[11px] uppercase tracking-wide text-white/60">{build.spec}</p>
          <p className="mt-2 max-w-sm text-xs text-white/70 text-pretty">
            Pick a placement, add your creative, then hit{" "}
            <span className="font-semibold text-accent">Generate mockup</span> to see your ad live on a real billboard.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 pb-1">
          {FEATURED_BILLBOARDS.map((b, i) => (
            <button
              key={b.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${b.name}`}
              aria-pressed={i === active}
              className={`h-1.5 rounded-full transition-all ${
                i === active ? "w-6 bg-accent" : "w-1.5 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ Primitives -------------------------------- */

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: typeof MapPin
  children: React.ReactNode
}) {
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-white/70">
        <Icon className="size-3.5 text-accent" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs font-medium text-white/60">{label}</Label>
      {children}
    </div>
  )
}

function TypeBadge({ type }: { type: string }) {
  const digital = type === "digital"
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide ${
        digital ? "bg-accent/20 text-accent" : "bg-white/10 text-white/70"
      }`}
    >
      {digital ? <Zap className="size-2.5" aria-hidden="true" /> : <Building2 className="size-2.5" aria-hidden="true" />}
      {digital ? "Digital" : "Traditional"}
    </span>
  )
}
