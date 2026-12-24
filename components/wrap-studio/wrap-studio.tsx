"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, useTransition } from "react"
import { toast } from "sonner"
import { ArrowRight, Car, Loader2, Lock, MonitorSmartphone, Send, Sparkles, Truck, Wand2 } from "lucide-react"

import { openAssistant } from "@/components/assistant/open-assistant"
import { ImageUpload } from "@/components/lab/image-upload"
import { MockupPaywall } from "@/components/lab/mockup-paywall"
import { SocialShareCard } from "@/components/marketing/social-share-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  generateWrapAngleAction,
  generateWrapPreviewAction,
  refineWrapAction,
  submitWrapAction,
  type RenderView,
} from "@/app/wrap-actions"
import { COVERAGE_LEVELS, type CoverageLevel } from "@/lib/types"
import type { WrapBrief } from "@/lib/wrap-render"
import { FINISHES, VEHICLES, WRAP_COLORS, WRAP_STYLES, type VehicleId } from "@/lib/wrap-studio"

const VEHICLE_ICON: Record<VehicleId, typeof Car> = {
  sedan: Car,
  suv: Car,
  pickup: Truck,
  van: Truck,
}

const THEME_VIBES = [
  "Bold & Loud",
  "Sleek & Premium",
  "Retro / Vintage",
  "Tactical / Stealth",
  "Neon / Cyber",
  "Corporate Clean",
]

// Quick-pick illustrated graphic elements the render engine paints onto the
// wrap. Multiple can be combined for a richer, more custom design.
const GRAPHIC_MOTIFS = [
  "Flames",
  "Geometric shards",
  "Abstract waves",
  "Carbon fiber",
  "Digital camo",
  "Paint splatter",
  "Circuit lines",
  "City skyline",
  "Mountain range",
  "Halftone dots",
  "Lightning bolts",
  "Floral / botanical",
  "Tribal lines",
  "Star field / galaxy",
]

// Signed-out visitors get a taste, then must create an account or request a quote.
const FREE_REFINES = 2

// The camera angles a client can toggle between to inspect the whole wrap.
// "driver" renders on generate; the rest render on demand the first time they
// are clicked so we never block generation on rendering every angle.
type WrapView = RenderView["side"]
const VIEW_TABS: { id: WrapView; label: string }[] = [
  { id: "driver", label: "Driver" },
  { id: "passenger", label: "Passenger" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "hood", label: "Hood" },
]

// Example renders that fill the empty showroom so the Lab feels alive pre-generation.
const FEATURED_BUILDS = [
  {
    src: "/wrap-lab/hero-suv-racing.png",
    name: "Think Easy Agency SUV",
    spec: "Agency campaign · Gloss full wrap",
  },
  {
    src: "/wrap-lab/hero-van-commercial.png",
    name: "Think Easy Agency Fleet Van",
    spec: "Agency campaign · Commercial full wrap",
  },
  {
    src: "/wrap-lab/hero-pickup-stealth.png",
    name: "Think Easy Agency Pickup",
    spec: "Agency campaign · Satin full wrap",
  },
] as const

type Phase = "idle" | "generating" | "ready"

export function WrapStudio({ isSignedIn }: { isSignedIn: boolean }) {
  // Preview vehicle (a driver fleet body style — clients don't supply a car)
  const [vehicle, setVehicle] = useState<VehicleId>("suv")
  const [coverage, setCoverage] = useState<CoverageLevel>("full")

  // Armory
  const [colorId, setColorId] = useState("electric-blue")
  const [finish, setFinish] = useState("gloss")
  const [style, setStyle] = useState("racing")

  // Optional lit digital rooftop advertising display on the vehicle roof.
  const [rooftop, setRooftop] = useState(false)

  // Brief
  const [brandName, setBrandName] = useState("")
  const [message, setMessage] = useState("")
  const [logoNotes, setLogoNotes] = useState("")
  const [themeVibe, setThemeVibe] = useState("")
  const [graphics, setGraphics] = useState<string[]>([])
  const [phone, setPhone] = useState("")

  // Optional logo / brand image the client uploads (data URL) to be featured
  // in the generated wrap design.
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null)

  // Render state — the driver view renders on generate; other angles render on
  // demand and are cached in `views`. `activeSide` is the angle on screen.
  const [phase, setPhase] = useState<Phase>("idle")
  const [views, setViews] = useState<RenderView[]>([])
  const [activeSide, setActiveSide] = useState<WrapView>("driver")
  const [loadingSide, setLoadingSide] = useState<WrapView | null>(null)
  const [renderPrompt, setRenderPrompt] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [refineText, setRefineText] = useState("")
  // How many fine-tunes an anonymous visitor has used this session.
  const [refineCount, setRefineCount] = useState(0)
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [isGenerating, startGenerate] = useTransition()
  const [isSubmitting, startSubmit] = useTransition()
  const [isRefining, startRefine] = useTransition()

  const vehicleMeta = VEHICLES.find((v) => v.id === vehicle)!
  const color = WRAP_COLORS.find((c) => c.id === colorId)!

  const driverView = views.find((v) => v.side === "driver") ?? null
  const activeView = views.find((v) => v.side === activeSide) ?? driverView
  // The driver-side render is the canonical one we submit / share.
  const primaryPath = driverView?.path ?? null

  // Fine-tune gating: signed-in members refine freely; anonymous visitors get
  // FREE_REFINES tweaks, then must create an account or request a quote.
  const refinesLeft = Math.max(0, FREE_REFINES - refineCount)
  const refineLocked = !isSignedIn && refinesLeft === 0

  const brief: WrapBrief = {
    config: {
      vehicleId: vehicle,
      colorId,
      finishId: finish,
      styleId: style,
      accentId: null,
    },
    make: null,
    model: null,
    year: null,
    brandName: brandName || null,
    message: message || null,
    logoNotes: logoNotes || null,
    themeVibe: themeVibe || null,
    graphics: graphics.length ? graphics : null,
    coverageLevel: coverage,
    rooftopDisplay: rooftop,
  }

  // Any edit invalidates a prior render so users can't submit a stale image.
  function invalidateRender() {
    if (phase === "ready" || views.length) {
      setPhase("idle")
      setViews([])
      setActiveSide("driver")
      setLoadingSide(null)
      setRenderPrompt(null)
      setSubmitted(false)
      setRefineText("")
      setRefineCount(0)
    }
  }

  function handleGenerate() {
    setPhase("generating")
    setSubmitted(false)
    setActiveSide("driver")
    startGenerate(async () => {
      const res = await generateWrapPreviewAction(brief, logoDataUrl)
      if (!res.ok || !res.views?.length) {
        setPhase("idle")
        if (res.paywall) setPaywallOpen(true)
        else toast.error(res.message)
        return
      }
      setViews(res.views)
      setRenderPrompt(res.renderPrompt ?? null)
      setPhase("ready")
      toast.success("Your wrap mockup is ready. Spin through every angle, refine it, then send it to our team.")
    })
  }

  // Switch to an angle — rendering it on demand the first time it is opened.
  function handleSelectSide(side: WrapView) {
    if (side === activeSide || loadingSide) return
    setActiveSide(side)
    // Already rendered and cached — just show it.
    if (views.some((v) => v.side === side)) return
    if (side === "driver" || !primaryPath) return

    setLoadingSide(side)
    startRefine(async () => {
      const res = await generateWrapAngleAction(brief, side, primaryPath)
      setLoadingSide(null)
      if (!res.ok || !res.view) {
        if (res.paywall) setPaywallOpen(true)
        else toast.error(res.message)
        setActiveSide("driver")
        return
      }
      setViews((prev) => [...prev.filter((v) => v.side !== side), res.view!])
    })
  }

  function handleRefine() {
    if (!activeView || !refineText.trim()) return
    if (refineLocked) {
      toast.error("You've used your free fine-tunes. Create a free account to keep refining.")
      return
    }
    const side = activeView.side
    const path = activeView.path
    startRefine(async () => {
      const res = await refineWrapAction(side, path, refineText.trim())
      if (!res.ok || !res.view) {
        if (res.paywall) setPaywallOpen(true)
        else toast.error(res.message)
        return
      }
      const updated = res.view
      setViews((prev) => {
        const next = prev.map((v) => (v.side === side ? updated : v))
        // Refining the canonical driver view invalidates the other angles so
        // they re-derive from the updated base when next opened.
        return side === "driver" ? next.filter((v) => v.side === "driver") : next
      })
      setRefineText("")
      // Only anonymous visitors burn a free credit.
      if (!isSignedIn) setRefineCount((n) => n + 1)
      toast.success(
        side === "driver"
          ? "Adjustment applied. Other angles will re-render to match when you open them."
          : "Adjustment applied to this angle.",
      )
    })
  }

  function handleSubmit() {
    startSubmit(async () => {
      // Send every rendered angle so the design team can inspect the whole car.
      const renderViews = views.map((v) => ({ side: v.side, path: v.path }))
      const res = await submitWrapAction(brief, renderViews, renderPrompt, phone || null)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      setSubmitted(true)
      toast.success(res.message)
    })
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[oklch(0.17_0.015_262)] shadow-2xl">
      {/* ===== Top HUD chrome ===== */}
      <div className="hud-panel flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground shadow-lg">
            <Wand2 className="size-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">Think Easy</p>
            <p className="font-sans text-lg font-black uppercase italic tracking-tight text-white text-glow">
              Wrap Lab
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase sm:gap-5 sm:text-xs">
          <HudStat label="Coverage" value={`${vehicleMeta.coverageSqFt} ft²`} />
          <HudStat label="Bay" value={vehicleMeta.name} />
          <HudStat
            label="Status"
            value={phase === "ready" ? "Locked" : phase === "generating" ? "Rendering" : "Building"}
            live={phase === "generating"}
          />
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
        {/* ===== Showroom stage ===== */}
        <div className="garage-floor relative min-w-0 border-b border-white/10 p-4 sm:p-6 lg:border-b-0 lg:border-r">
          <ShowroomStage
            phase={phase}
            activeView={activeView}
            hasRender={Boolean(driverView)}
            activeSide={activeSide}
            loadingSide={loadingSide}
            onSelectSide={handleSelectSide}
            vehicleName={vehicleMeta.name}
            colorName={color.name}
          />

          {/* Live spec ticker */}
          <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-white/70">
            <SpecChip swatch={color.hex} label={color.name} />
            <SpecChip label={FINISHES.find((f) => f.id === finish)!.name} />
            <SpecChip label={WRAP_STYLES.find((s) => s.id === style)!.name} />
            {rooftop && <SpecChip label="Rooftop display" />}
            <SpecChip label={COVERAGE_LEVELS.find((c) => c.id === coverage)!.name} />
          </div>

          {/* ===== Refine / adjust tool ===== */}
          {phase === "ready" && activeView && !submitted && (
            <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="wrap-refine"
                  className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-accent"
                >
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Fine-tune the {VIEW_TABS.find((t) => t.id === activeSide)?.label.toLowerCase()} view
                </Label>
                {!isSignedIn && !refineLocked && (
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
                    {refinesLeft} free left
                  </span>
                )}
              </div>

              {refineLocked ? (
                // Gate: free fine-tunes spent — convert to an account or a quote.
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-white/80 text-pretty">
                    You&apos;ve used your {FREE_REFINES} free fine-tunes. Create a free account to keep refining this
                    design without limits — or send it to our team for a custom quote.
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      render={<Link href={`/sign-in?redirect_url=${encodeURIComponent("/studio")}`} />}
                      nativeButton={false}
                      className="h-11 flex-1 bg-accent text-sm font-bold uppercase tracking-wide text-accent-foreground hover:bg-accent/90"
                    >
                      <Lock className="size-4" aria-hidden="true" />
                      Create a free account
                    </Button>
                    <Button
                      render={<Link href={`/consultation#strategy-consultation`} />}
                      nativeButton={false}
                      variant="outline"
                      className="h-11 flex-1 border-white/20 bg-white/5 text-sm font-bold uppercase tracking-wide text-white hover:bg-white/10"
                    >
                      <ArrowRight className="size-4" aria-hidden="true" />
                      Request a quote
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs text-white/50 text-pretty">
                    Close but not perfect? Describe one tweak and we&apos;ll adjust this exact render — e.g. &quot;make
                    the logo bigger&quot;, &quot;deeper blue&quot;, or &quot;move the tagline to the door&quot;.
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id="wrap-refine"
                      value={refineText}
                      onChange={(e) => setRefineText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                          e.preventDefault()
                          handleRefine()
                        }
                      }}
                      placeholder="Describe one adjustment…"
                      disabled={isRefining}
                      className="border-white/15 bg-black/40 text-white placeholder:text-white/30"
                    />
                    <Button
                      onClick={handleRefine}
                      disabled={isRefining || !refineText.trim()}
                      variant="outline"
                      className="border-accent/40 bg-accent/10 text-white hover:bg-accent/20 disabled:opacity-60"
                    >
                      {isRefining ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Wand2 className="size-4" aria-hidden="true" />
                      )}
                      Apply tweak
                    </Button>
                  </div>
                  {!isSignedIn && (
                    <p className="text-[11px] text-white/40 text-pretty">
                      Free preview includes {FREE_REFINES} fine-tunes.{" "}
                      <Link
                        href={`/sign-in?redirect_url=${encodeURIComponent("/studio")}`}
                        className="text-accent underline-offset-2 hover:underline"
                      >
                        Create an account
                      </Link>{" "}
                      for unlimited refining.
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {/* ===== Action bar ===== */}
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/30 p-4">
            {submitted ? (
              <div className="flex flex-col items-center gap-2 py-2 text-center">
                <p className="font-sans text-lg font-black uppercase italic text-accent text-glow">Handed off!</p>
                <p className="text-sm text-white/70 text-pretty">
                  Your mockup and full spec are now on your profile and with the Design &amp; Wrap team.
                </p>
                <Button
                  variant="outline"
                  className="mt-1 border-white/20 bg-white/5 text-white hover:bg-white/10"
                  onClick={() => setSubmitted(false)}
                >
                  Design another
                </Button>
              </div>
            ) : (
              <>
                {/* Generate is open to everyone — design & preview freely. */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="h-12 flex-1 text-base font-bold uppercase tracking-wide neon-glow disabled:opacity-70"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                        Rendering…
                      </>
                    ) : (
                      <>
                        <Wand2 className="size-5" aria-hidden="true" />
                        {phase === "ready"
                          ? "Regenerate mockup"
                          : logoDataUrl
                            ? "Generate with my logo"
                            : "Generate mockup"}
                      </>
                    )}
                  </Button>
                  {/* Sending requires an account. */}
                  {phase === "ready" && isSignedIn && (
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      variant="secondary"
                      className="h-12 flex-1 bg-accent text-base font-bold uppercase tracking-wide text-accent-foreground hover:bg-accent/90"
                    >
                      {isSubmitting ? (
                        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="size-5" aria-hidden="true" />
                      )}
                      Send to design team
                    </Button>
                  )}
                </div>
                {phase === "ready" && isSignedIn && (
                  <div className="grid gap-1.5">
                    <Label
                      htmlFor="wrap-phone"
                      className="font-mono text-[10px] uppercase tracking-widest text-white/50"
                    >
                      Best contact number (optional)
                    </Label>
                    <Input
                      id="wrap-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(555) 123-4567"
                      className="border-white/15 bg-black/40 text-white placeholder:text-white/30"
                    />
                  </div>
                )}
                {/* Signed-out users can preview, but must sign in to send. */}
                {phase === "ready" && !isSignedIn && (
                  <div className="flex flex-col gap-2 rounded-xl border border-accent/30 bg-accent/10 p-3">
                    <p className="text-sm text-white/80 text-pretty">
                      Love it? Create a free account to send this mockup to our design &amp; wrap team and track your build.
                    </p>
                    <Button
                      render={<Link href={`/sign-in?redirect_url=${encodeURIComponent("/studio")}`} />}
                      nativeButton={false}
                      variant="secondary"
                      className="h-11 w-full bg-accent text-base font-bold uppercase tracking-wide text-accent-foreground hover:bg-accent/90"
                    >
                      <Send className="size-5" aria-hidden="true" />
                      Sign in to send to design team
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ===== Social share ===== */}
          {isSignedIn && phase === "ready" && primaryPath && (
            <SocialShareCard
              kind="wrap"
              renderPath={primaryPath}
              title={brandName || `${color.name} ${vehicleMeta.name}`}
              subtitle={`${vehicleMeta.name} wrap`}
              className="mt-4"
            />
          )}
        </div>

        {/* ===== Right: questionnaire / armory ===== */}
        <div className="hud-panel flex flex-col gap-6 overflow-y-auto p-4 sm:p-5 lg:max-h-[860px]">
          {/* Preview vehicle — driver fleet body style, not a client's own car */}
          <Section title="1 · Preview body style">
            <p className="-mt-1 mb-2 text-xs text-white/50 text-pretty">
              Pick a body style to preview your design on. Campaigns run on our vetted rideshare drivers&apos; personal
              vehicles — this is just to visualize the wrap.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {VEHICLES.map((v) => {
                const Icon = VEHICLE_ICON[v.id]
                const active = vehicle === v.id
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVehicle(v.id)
                      invalidateRender()
                    }}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-accent bg-accent/10 text-white neon-glow"
                        : "border-white/10 bg-white/5 text-white/70 hover:border-white/25"
                    }`}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold">{v.name}</span>
                  </button>
                )
              })}
            </div>
          </Section>

          {/* Optional client logo / brand image -> image-to-image */}
          <Section title="Upload your logo or brand image (optional)">
            <p className="-mt-1 mb-2 text-xs text-white/50 text-pretty">
              Already have a logo or brand graphic? Upload it and we&apos;ll design the wrap around it — reproducing
              your logo and colors right on the vehicle. Leave blank to generate a fresh design from your selections.
            </p>
            <ImageUpload
              value={logoDataUrl}
              onChange={(url) => {
                setLogoDataUrl(url)
                invalidateRender()
              }}
              label="Drop your logo or brand image, or click to upload"
              hint="PNG, JPG or SVG-exported image. A transparent PNG works best."
            />
          </Section>

          {/* Coverage */}
          <Section title="2 · Wrap coverage">
            <div className="grid grid-cols-2 gap-2">
              {COVERAGE_LEVELS.map((c) => {
                const active = coverage === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCoverage(c.id)
                      invalidateRender()
                    }}
                    aria-pressed={active}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      active ? "border-accent bg-accent/10 neon-glow" : "border-white/10 bg-white/5 hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-white/50">{c.blurb}</p>
                  </button>
                )
              })}
            </div>
          </Section>

          {/* Paint */}
          <Section title="3 · Base paint">
            <div className="flex flex-wrap gap-2">
              {WRAP_COLORS.map((c) => (
                <Swatch
                  key={c.id}
                  hex={c.hex}
                  name={c.name}
                  active={colorId === c.id}
                  onClick={() => {
                    setColorId(c.id)
                    invalidateRender()
                  }}
                />
              ))}
            </div>
          </Section>

          {/* Finish */}
          <Section title="4 · Finish">
            <div className="grid grid-cols-2 gap-2">
              {FINISHES.map((f) => {
                const active = finish === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setFinish(f.id)
                      invalidateRender()
                    }}
                    aria-pressed={active}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      active ? "border-accent bg-accent/10 neon-glow" : "border-white/10 bg-white/5 hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">{f.name}</p>
                    <p className="text-[11px] text-white/50">{f.description}</p>
                  </button>
                )
              })}
            </div>
          </Section>

          {/* Style */}
          <Section title="5 · Graphic style">
            <div className="grid grid-cols-2 gap-2">
              {WRAP_STYLES.map((s) => {
                const active = style === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setStyle(s.id)
                      invalidateRender()
                    }}
                    aria-pressed={active}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      active ? "border-accent bg-accent/10 neon-glow" : "border-white/10 bg-white/5 hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">{s.name}</p>
                    <p className="text-[11px] text-white/50">{s.description}</p>
                  </button>
                )
              })}
            </div>
          </Section>

          {/* Optional digital rooftop display add-on */}
          <Section title="6 · Digital rooftop display">
            <p className="-mt-1 mb-2 text-xs text-white/50 text-pretty">
              Add a lit, double-sided LED rooftop screen on top of the vehicle — the same tech running on rideshare cars
              in major markets. Optional, so it never gets in the way of your wrap.
            </p>
            <button
              type="button"
              onClick={() => {
                setRooftop((prev) => !prev)
                invalidateRender()
              }}
              aria-pressed={rooftop}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                rooftop ? "border-accent bg-accent/10 neon-glow" : "border-white/10 bg-white/5 hover:border-white/25"
              }`}
            >
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                  rooftop ? "bg-accent text-accent-foreground" : "bg-white/10 text-white/70"
                }`}
              >
                <MonitorSmartphone className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white">
                  {rooftop ? "Rooftop display added" : "Add rooftop display"}
                </span>
                <span className="block text-[11px] text-white/50">
                  {rooftop ? "Rendered on the roof of your mockup" : "Wrap-only stays selected"}
                </span>
              </span>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  rooftop ? "bg-accent" : "bg-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-5 rounded-full bg-white transition-transform ${
                    rooftop ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </span>
            </button>
          </Section>

          {/* Branding */}
          <Section title="7 · Branding & message">
            <Field label="Brand / business name">
              <Input
                value={brandName}
                onChange={(e) => {
                  setBrandName(e.target.value)
                  invalidateRender()
                }}
                placeholder="Think Easy Detailing"
                className="border-white/15 bg-black/40 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Tagline / call to action">
              <Input
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  invalidateRender()
                }}
                placeholder="Call 555-EASY · Book online"
                className="border-white/15 bg-black/40 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Logos & graphics direction">
              <Textarea
                value={logoNotes}
                onChange={(e) => {
                  setLogoNotes(e.target.value)
                  invalidateRender()
                }}
                placeholder="Big logo on the doors, social handles on the rear, flames down the sides…"
                rows={3}
                className="resize-none border-white/15 bg-black/40 text-white placeholder:text-white/30"
              />
            </Field>
            <Field label="Overall vibe">
              <div className="flex flex-wrap gap-1.5">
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
                          : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                      }`}
                    >
                      {v}
                    </button>
                  )
                })}
              </div>
            </Field>
            <Field label="Graphic elements & illustrations">
              <p className="-mt-1 mb-1 text-[11px] text-white/40 text-pretty">
                Tap any that fit — we&apos;ll illustrate them into the wrap. Combine a few for a richer, custom design.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {GRAPHIC_MOTIFS.map((g) => {
                  const active = graphics.includes(g)
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGraphics((prev) => (active ? prev.filter((x) => x !== g) : [...prev, g]))
                        invalidateRender()
                      }}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        active
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                      }`}
                    >
                      {g}
                    </button>
                  )
                })}
              </div>
            </Field>
          </Section>

          <Button
            variant="ghost"
            className="justify-start text-white/60 hover:text-white"
            onClick={() =>
              openAssistant({
                prompt: `I'm designing a wrap in the Wrap Lab for ${brandName || "my brand"}. What campaign package fits a ${vehicleMeta.name}?`,
              })
            }
          >
            <ArrowRight className="size-4" aria-hidden="true" />
            Ask about campaign packages
          </Button>

          {/* Duplicate generate button so users can generate right after
              configuring their wrap without scrolling back up to the stage. */}
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="h-12 text-base font-bold uppercase tracking-wide neon-glow disabled:opacity-70"
          >
            {isGenerating ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                Rendering…
              </>
            ) : (
              <>
                <Wand2 className="size-5" aria-hidden="true" />
                {phase === "ready"
                  ? "Regenerate mockup"
                  : logoDataUrl
                    ? "Generate with my logo"
                    : "Generate mockup"}
              </>
            )}
          </Button>
        </div>
      </div>
      <MockupPaywall open={paywallOpen} onOpenChange={setPaywallOpen} isSignedIn={isSignedIn} />
    </div>
  )
}

/* ------------------------------- Sub-parts -------------------------------- */

function ShowroomStage({
  phase,
  activeView,
  hasRender,
  activeSide,
  loadingSide,
  onSelectSide,
  vehicleName,
  colorName,
}: {
  phase: Phase
  activeView: RenderView | null
  hasRender: boolean
  activeSide: WrapView
  loadingSide: WrapView | null
  onSelectSide: (side: WrapView) => void
  vehicleName: string
  colorName: string
}) {
  const activeLabel = VIEW_TABS.find((t) => t.id === activeSide)?.label ?? ""
  // Show the current view unless we're rendering a brand-new angle we don't
  // have a cached image for yet.
  const showImage = activeView && !(loadingSide && loadingSide === activeSide && activeView.side !== activeSide)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        {showImage && (
          <Image
            key={activeView!.path}
            src={activeView!.url || "/placeholder.svg"}
            alt={`Photorealistic ${colorName} wrap mockup on a ${vehicleName}, ${activeLabel.toLowerCase()} view`}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 60vw"
          />
        )}

        {(phase === "generating" || loadingSide) && (
          <div className="absolute inset-0 grid place-items-center overflow-hidden bg-black/70 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-accent/40 to-transparent animate-scan" />
            <div className="flex flex-col items-center gap-3 text-center">
              <Loader2 className="size-9 animate-spin text-accent" aria-hidden="true" />
              <p className="font-sans text-sm font-bold uppercase tracking-widest text-white text-glow">
                {loadingSide
                  ? `Rendering ${VIEW_TABS.find((t) => t.id === loadingSide)?.label.toLowerCase()} view`
                  : "Rendering your wrap"}
              </p>
              <p className="max-w-[240px] text-xs text-white/60">
                {loadingSide
                  ? "Turning the car to your requested angle — same wrap, new view…"
                  : `Spraying pixels onto your ${vehicleName.toLowerCase()}…`}
              </p>
            </div>
          </div>
        )}

        {phase !== "generating" && !hasRender && <FeaturedBuilds />}

        {phase === "ready" && hasRender && (
          <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-accent px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-accent-foreground shadow-lg">
            Mockup ready
          </div>
        )}
      </div>

      {/* Angle toggle — inspect the whole car before accepting the design. */}
      {phase === "ready" && hasRender && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-widest text-white/40">View</span>
          {VIEW_TABS.map((tab) => {
            const active = tab.id === activeSide
            const busy = loadingSide === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSide(tab.id)}
                disabled={Boolean(loadingSide)}
                aria-pressed={active}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wide transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-white/15 bg-white/5 text-white/70 hover:border-white/40 hover:text-white"
                }`}
              >
                {busy && <Loader2 className="size-3 animate-spin" aria-hidden="true" />}
                {tab.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FeaturedBuilds() {
  const [active, setActive] = useState(0)

  // Auto-rotate through the featured builds so the showroom feels alive.
  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % FEATURED_BUILDS.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  const build = FEATURED_BUILDS[active]

  return (
    <div className="absolute inset-0">
      {FEATURED_BUILDS.map((b, i) => (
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

      {/* Darkening gradient so overlay copy stays legible */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/50" />

      {/* Top badge */}
      <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white/80 backdrop-blur-sm">
        <Sparkles className="size-3 text-accent" aria-hidden="true" />
        Think Easy Agency fleet campaigns
      </div>

      {/* Bottom caption + CTA hint */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="truncate font-sans text-lg font-black uppercase italic text-white text-glow">{build.name}</p>
          <p className="truncate font-mono text-[11px] uppercase tracking-wide text-white/60">{build.spec}</p>
          <p className="mt-2 max-w-sm text-xs text-white/70 text-pretty">
            Build your design on the right, then hit{" "}
            <span className="font-semibold text-accent">Generate mockup</span> for a photorealistic render on a fleet
            vehicle.
          </p>
        </div>

        {/* Dots */}
        <div className="flex shrink-0 items-center gap-1.5 pb-1">
          {FEATURED_BUILDS.map((b, i) => (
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

function SpecChip({ label, swatch }: { label: string; swatch?: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1">
      {swatch && (
        <span className="size-2.5 rounded-full border border-white/20" style={{ backgroundColor: swatch }} />
      )}
      {label}
    </span>
  )
}

function HudStat({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div className="flex flex-col items-end leading-none">
      <span className="text-[9px] text-white/40">{label}</span>
      <span className={`font-bold ${live ? "text-accent" : "text-white"}`}>{value}</span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-accent">{title}</h3>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2 grid gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">{label}</span>
      {children}
    </div>
  )
}

function Swatch({ hex, name, active, onClick }: { hex: string; name: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={name}
      aria-label={name}
      aria-pressed={active}
      className={`size-9 rounded-full border-2 transition ${
        active ? "scale-110 border-accent neon-glow" : "border-white/20 hover:scale-105 hover:border-white/50"
      }`}
      style={{ backgroundColor: hex }}
    />
  )
}
