import type { Metadata } from "next"
import { Check, Clock, MapPin, Sparkles, Star } from "lucide-react"
import Image from "next/image"

import { LeadForm } from "@/components/marketing/lead-form"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { BUSINESS, formattedAddress } from "@/lib/business"

export const metadata: Metadata = {
  title: "Free Vehicle Wrap & Billboard Mockup",
  description: `See a free, photorealistic mockup of your vehicle wrap or billboard in seconds. ${BUSINESS.name} serves ${formattedAddress()} and brands nationwide. No cost, no obligation.`,
  alternates: { canonical: "/free-mockup" },
  openGraph: {
    title: `Free Vehicle Wrap & Billboard Mockup — ${BUSINESS.name}`,
    description:
      "See a free, photorealistic mockup of your idea in seconds. No cost, no obligation. Local wraps, nationwide billboards.",
    images: [{ url: "/wrap-lab/hero-suv-racing.png", width: 1200, height: 630, alt: "Example vehicle wrap mockup" }],
  },
}

const BENEFITS = [
  {
    icon: Clock,
    title: "See it in seconds",
    body: "Design your wrap or billboard and get a photorealistic AI mockup instantly — before you spend a dime.",
  },
  {
    icon: MapPin,
    title: "Local wraps, nationwide reach",
    body: `Vehicle wraps for businesses around ${BUSINESS.address.city} and beyond, plus billboard placements in all 50 states.`,
  },
  {
    icon: Sparkles,
    title: "Upload your own photo",
    body: "Have a specific vehicle in mind? Upload a photo and we'll show the wrap on your actual truck or car.",
  },
]

const STEPS = [
  { n: "1", title: "Tell us about you", body: "Drop your name and how to reach you — takes 20 seconds." },
  { n: "2", title: "Design your idea", body: "We take you straight into our design lab to build your wrap or billboard." },
  { n: "3", title: "Get your mockup", body: "See a photorealistic preview, then send it to our team to make it real." },
]

export default function FreeMockupPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        {/* Hero + form */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
                Free mockup — no cost, no obligation
              </span>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-foreground text-balance sm:text-5xl">
                See your business <span className="text-accent">wrapped</span> — before you pay a cent
              </h1>
              <p className="mt-4 max-w-prose text-lg text-muted-foreground text-pretty">
                {BUSINESS.name} turns your vehicle or a billboard into eye-catching advertising. Get a free,
                photorealistic mockup of your idea in seconds — then we bring it to life.
              </p>

              <ul className="mt-6 flex flex-col gap-2.5">
                {[
                  "Mobile vehicle advertising campaigns",
                  "Digital & traditional billboards nationwide",
                  "Real photorealistic previews, not sketches",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-foreground">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
                <div>
                  <p className="text-2xl font-semibold text-foreground">50</p>
                  <p className="text-xs text-muted-foreground">States covered</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-foreground">60s</p>
                  <p className="text-xs text-muted-foreground">To your mockup</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-2xl font-semibold text-foreground">
                    $0 <Star className="size-4 text-accent" aria-hidden="true" />
                  </p>
                  <p className="text-xs text-muted-foreground">To get started</p>
                </div>
              </div>
            </div>

            {/* Form card */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="mb-5">
                <h2 className="text-xl font-semibold text-card-foreground">Get your free mockup</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Fill this out and we&apos;ll take you right into the design lab.
                </p>
              </div>
              <LeadForm source="free-mockup-landing" />
            </div>
          </div>

          {/* Example strip */}
          <div className="border-t border-border bg-secondary/40">
            <div className="mx-auto grid max-w-6xl grid-cols-3 gap-3 px-4 py-4 sm:px-6">
              {[
                { src: "/wrap-lab/hero-suv-racing.png", alt: "SUV wrap example in electric blue with racing stripes" },
                { src: "/wrap-lab/hero-van-commercial.png", alt: "Commercial van wrap example" },
                { src: "/billboard-lab/hero-highway-digital.png", alt: "Digital highway billboard example" },
              ].map((img) => (
                <div key={img.src} className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border">
                  <Image
                    src={img.src || "/placeholder.svg"}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 640px) 33vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-3">
            {BENEFITS.map((b) => (
              <div key={b.title} className="rounded-xl border border-border bg-card p-6">
                <span className="grid size-11 place-items-center rounded-lg bg-accent/15 text-accent">
                  <b.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-card-foreground">{b.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground text-pretty">{b.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-border bg-secondary/30">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-center text-3xl font-semibold tracking-tight text-foreground text-balance">
              How it works
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {STEPS.map((s) => (
                <div key={s.n} className="flex flex-col items-center text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-accent text-lg font-semibold text-accent-foreground">
                    {s.n}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-1.5 max-w-xs text-sm text-muted-foreground text-pretty">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <SiteFooter />
    </div>
  )
}
