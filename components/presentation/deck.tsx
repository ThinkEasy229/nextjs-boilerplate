"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Presentation,
  Share2,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react"

import {
  BILLBOARD_FORMATS,
  CAMPAIGN_ADDONS,
  CAMPAIGN_PACKAGES,
  WRAP_BILLBOARD_BASE_FEE_LABEL,
} from "@/lib/packages"
import { BUSINESS } from "@/lib/business"
import { Kicker, Lead, ProjectionTag, Slide, StatCard, Title } from "@/components/presentation/primitives"
import { ProcessDiagram } from "@/components/presentation/process-diagram"
import { ReachMap } from "@/components/presentation/reach-map"
import {
  BillboardReachSimulator,
  JobsSimulator,
  PackageBuilder,
  RoiCalculator,
  ScalingTimeline,
} from "@/components/presentation/simulators"

const PRINT_CSS = `
@media print {
  @page { size: landscape; margin: 0; }
  html, body { background: #0d1526 !important; }
  .deck-chrome { display: none !important; }
  .deck-slide-wrap { display: block !important; }
  .deck-slide { min-height: auto !important; break-after: page; page-break-after: always; }
  .deck-no-print { display: none !important; }
}
`

export function Deck() {
  const [index, setIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)

  const slides = buildSlides()
  const count = slides.length

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => Math.min(count - 1, Math.max(0, i + dir))),
    [count],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") go(1)
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1)
      else if (e.key === " ") {
        e.preventDefault()
        go(1)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go])

  const present = () => rootRef.current?.requestFullscreen?.().catch(() => {})
  const download = () => window.print()
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Think Easy Agency", url: window.location.href })
      else await navigator.clipboard.writeText(window.location.href)
    } catch {
      /* user dismissed */
    }
  }

  return (
    <div ref={rootRef} className="relative bg-[#0d1526]">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />

      {/* Top chrome */}
      <header className="deck-chrome sticky top-0 z-30 flex items-center justify-between border-b border-border bg-[#0d1526]/90 px-4 py-3 backdrop-blur sm:px-6">
        <div className="flex items-center gap-2 text-foreground">
          <Presentation className="size-5 text-accent" aria-hidden="true" />
          <span className="font-serif text-lg font-black">Think Easy</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">— Client Presentation</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={share}
            className="hidden items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:flex"
          >
            <Share2 className="size-4" aria-hidden="true" />
            Share
          </button>
          <button
            onClick={present}
            className="hidden items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:flex"
          >
            <Maximize2 className="size-4" aria-hidden="true" />
            Present
          </button>
          <button
            onClick={download}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent/90"
          >
            <Download className="size-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      </header>

      {/* Slides */}
      <main>
        {slides.map((node, i) => (
          <div key={i} className="deck-slide-wrap" style={{ display: i === index ? "block" : "none" }}>
            {node}
          </div>
        ))}
      </main>

      {/* Bottom nav */}
      <nav className="deck-chrome sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-[#0d1526]/90 px-4 py-3 backdrop-blur sm:px-6">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-foreground transition-colors enabled:hover:bg-muted disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Prev
        </button>

        <div className="flex flex-1 items-center gap-1.5 overflow-hidden">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i === index ? "bg-accent" : "bg-muted"}`}
            />
          ))}
        </div>

        <span className="hidden text-sm font-semibold text-muted-foreground tabular-nums sm:inline">
          {index + 1} / {count}
        </span>
        <button
          onClick={() => go(1)}
          disabled={index === count - 1}
          className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-foreground transition-colors enabled:hover:bg-muted disabled:opacity-40"
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Slide content                                                              */
/* -------------------------------------------------------------------------- */

function buildSlides() {
  return [
    // 0 — Cover
    <Slide key="cover" variant="navy" className="justify-center">
      <div className="absolute inset-0 opacity-20">
        <Image src="/marketing/billboard-mockup.png" alt="" fill className="object-cover" priority />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d1526] via-[#0d1526]/80 to-[#0d1526]/40" />
      <div className="relative">
        <div className="mb-8 inline-flex items-center gap-3 rounded-xl bg-background px-4 py-3">
          <Image
            src="/images/think-easy-official.png"
            alt="Think Easy Agency"
            width={180}
            height={48}
            className="h-10 w-auto object-contain"
          />
        </div>
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-accent">
          Marketing and Advertising Agency
        </p>
        <h1 className="max-w-4xl text-balance font-serif text-5xl font-black leading-[1.02] sm:text-6xl lg:text-7xl">
          Turn every mile into a moment your brand is seen.
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
          Vehicle wraps that own your streets. Billboards that reach nationwide. A brand-ambassador network that puts
          your message in motion — and creates local jobs while it scales.
        </p>
        <p className="deck-no-print mt-10 text-sm text-muted-foreground">
          Use the arrow keys to navigate · Press{" "}
          <span className="rounded border border-border px-1.5 py-0.5 font-mono text-xs">Present</span> for full screen ·{" "}
          <span className="rounded border border-border px-1.5 py-0.5 font-mono text-xs">Download PDF</span> to save
        </p>
      </div>
    </Slide>,

    // 1 — The opportunity
    <Slide key="opportunity">
      <Kicker>The opportunity</Kicker>
      <Title>Attention has left the screen. Your brand should follow.</Title>
      <Lead>
        Digital ad costs keep climbing while people scroll past. Out-of-home advertising — wraps and billboards — can’t
        be skipped, blocked, or muted. It reaches real people in the real world, all day, every day.
      </Lead>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <StatCard value="24/7" label="Always-on exposure" sub="A wrapped vehicle works every hour it’s on the road." />
        <StatCard value="Sub-$1" label="Cost per 1,000 views" sub="A fraction of digital or TV CPMs (illustrative)." />
        <StatCard value="100%" label="Unskippable" sub="No ad-blockers, no scroll-past, no skip button." />
      </div>
    </Slide>,

    // 2 — How it works
    <Slide key="how" variant="navy">
      <Kicker>How Think Easy works</Kicker>
      <Title className="mb-10">From idea to impressions in three moves.</Title>
      <ProcessDiagram />
    </Slide>,

    // 3 — Nationwide reach map
    <Slide key="reach">
      <Kicker>Nationwide billboard reach</Kicker>
      <Title className="mb-8">High-traffic markets, coast to coast.</Title>
      <ReachMap />
    </Slide>,

    // 3b — Billboard campaigns (formats + base fee)
    <Slide key="billboards" variant="navy">
      <Kicker>Billboard campaigns</Kicker>
      <Title className="mb-3">Command the skyline in the busiest places in America.</Title>
      <Lead className="mb-8">
        We secure premium out-of-home placements in the highest-traffic corridors nationwide — from interstate
        bulletins to landmark digital spectaculars — and handle creative, production, and installation end to end.
      </Lead>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BILLBOARD_FORMATS.map((f) => (
          <div key={f.name} className="hud-panel flex flex-col rounded-2xl p-5">
            <h3 className="font-serif text-lg font-black text-foreground">{f.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            <p className="mt-3 text-xs font-semibold text-accent">{f.bestFor}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-accent/40 bg-accent/10 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Production &amp; setup base fee
          </p>
          <p className="font-serif text-3xl font-black text-accent">{WRAP_BILLBOARD_BASE_FEE_LABEL}</p>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          A one-time base covers creative design, high-resolution print/production, and professional installation for
          your wrap or billboard launch. Monthly media placement is quoted by market and flight length.
        </p>
      </div>
    </Slide>,

    // 3c — Billboard reach simulator
    <Slide key="billboard-sim">
      <Kicker>Interactive · Billboard planner</Kicker>
      <Title className="mb-8">Model a nationwide billboard flight.</Title>
      <BillboardReachSimulator />
    </Slide>,

    // 4 — The wrap network
    <Slide key="wraps" variant="navy">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <Kicker>The ambassador network</Kicker>
          <Title>Your brand, wrapped and always moving.</Title>
          <Lead>
            We turn everyday rideshare and local drivers into brand ambassadors. Professionally wrapped vehicles cover
            the neighborhoods, corridors, and events where your customers already are.
          </Lead>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <StatCard value="600/mi" label="Impressions per mile" sub="Conservative OOH model." />
            <StatCard value="Live" label="Mileage & photo proof" sub="Tracked in your dashboard." />
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border">
          <Image
            src="/marketing/wrap-showcase.png"
            alt="Fleet of vehicles wrapped in Think Easy Agency branding"
            width={900}
            height={600}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </Slide>,

    // 5 — Packages
    <Slide key="packages">
      <Kicker>Campaign packages</Kicker>
      <Title className="mb-8">Start local. Scale to a managed, multi-market fleet.</Title>
      <div className="grid gap-4 lg:grid-cols-3">
        {CAMPAIGN_PACKAGES.map((p) => (
          <div
            key={p.id}
            className={`flex flex-col rounded-2xl border p-6 ${p.featured ? "border-accent bg-accent/10" : "border-border bg-card"}`}
          >
            {p.featured && (
              <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Most popular
              </span>
            )}
            <h3 className="font-serif text-2xl font-black">{p.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
            <p className="mt-4 font-serif text-3xl font-black text-accent">{p.priceLabel}</p>
            <p className="text-xs text-muted-foreground">{p.priceUnit}</p>
            <ul className="mt-4 flex flex-col gap-2">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Add-ons:{" "}
        {CAMPAIGN_ADDONS.map((a, i) => (
          <span key={a.name}>
            {i > 0 && " · "}
            <span className="font-semibold text-foreground">{a.name}</span> ({a.priceLabel})
          </span>
        ))}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        All campaigns begin with a one-time{" "}
        <span className="font-semibold text-accent">{WRAP_BILLBOARD_BASE_FEE_LABEL}</span> production &amp; setup base
        fee (design, print, and professional installation).
      </p>
    </Slide>,

    // 6 — ROI calculator
    <Slide key="roi" variant="navy">
      <Kicker>Interactive · ROI calculator</Kicker>
      <Title className="mb-8">See the reach your budget buys.</Title>
      <RoiCalculator />
    </Slide>,

    // 7 — Scaling timeline
    <Slide key="scaling">
      <Kicker>Interactive · Campaign length</Kicker>
      <Title className="mb-8">Reach compounds the longer you run.</Title>
      <ScalingTimeline />
    </Slide>,

    // 8 — Jobs created
    <Slide key="jobs" variant="navy">
      <Kicker>Community impact</Kicker>
      <Title className="mb-3">Every campaign puts people to work.</Title>
      <Lead className="mb-8">
        Think Easy hires local rideshare drivers as brand ambassadors. As your campaign expands into surrounding
        cities, it creates real earning opportunities in each new market.
      </Lead>
      <JobsSimulator />
    </Slide>,

    // 9 — Creators & social
    <Slide key="creators">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-border">
          <Image
            src="/marketing/creator-content.png"
            alt="Content creators capturing branded photo and video"
            width={900}
            height={600}
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <Kicker>Creators &amp; social reach</Kicker>
          <Title>Your campaign becomes shareable content.</Title>
          <Lead>
            Our verified content-creator ambassadors capture photo and short-form video from every activation — content
            you can reshare across Instagram, TikTok, and more. The street campaign fuels your social presence, and your
            social presence amplifies the street campaign.
          </Lead>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <StatCard value="Verified" label="Creator content" sub="Real photo & video proof." />
            <StatCard value="Omni" label="Cross-channel" sub="Street + social, working together." />
          </div>
        </div>
      </div>
    </Slide>,

    // 10 — Corporate-grade systems
    <Slide key="systems" variant="navy">
      <Kicker>Built like enterprise software</Kicker>
      <Title className="mb-3">A transparent system, not a leap of faith.</Title>
      <Lead className="mb-10">
        Where legacy agencies hand you a vague invoice, Think Easy gives you live dashboards, verified proof, and
        reporting on every campaign.
      </Lead>
      <div className="grid gap-4 sm:grid-cols-3">
        <FeatureCard icon={TrendingUp} title="Live performance dashboard" body="Mileage, impressions, and route data updated as your campaign runs." />
        <FeatureCard icon={Truck} title="Proof of performance" body="Photos of every wrapped vehicle and billboard, straight to your client portal." />
        <FeatureCard icon={Users} title="Managed ambassadors" body="Vetted drivers and creators, matched to your market and scheduled for you." />
      </div>
    </Slide>,

    // 11 — Close
    <Slide key="close" variant="accent" className="justify-center">
      <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-accent-foreground/70">Let’s build it</p>
      <h2 className="max-w-4xl text-balance font-serif text-5xl font-black leading-[1.05] sm:text-6xl">
        Ready to put your brand in motion?
      </h2>
      <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-accent-foreground/80">
        Let’s design a campaign that fits your market, your budget, and your goals.
      </p>
      <div className="mt-10 flex flex-col gap-2 text-lg font-bold text-accent-foreground">
        <span className="flex items-center gap-2">
          <ArrowRight className="size-5" aria-hidden="true" />
          {BUSINESS.email}
        </span>
        <span className="flex items-center gap-2">
          <ArrowLeft className="size-5 rotate-180" aria-hidden="true" />
          {BUSINESS.url.replace("https://", "")}
        </span>
      </div>
    </Slide>,

    // 12 — Package builder (bonus interactive close tool)
    <Slide key="builder">
      <Kicker>Interactive · Build your campaign</Kicker>
      <Title className="mb-8">Configure a package live.</Title>
      <PackageBuilder />
      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <ProjectionTag />
        Final multi-market pricing is quote-based.
      </p>
    </Slide>,
  ]
}

function FeatureCard({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  body: string
}) {
  return (
    <div className="hud-panel rounded-2xl p-6">
      <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="font-serif text-lg font-black">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
