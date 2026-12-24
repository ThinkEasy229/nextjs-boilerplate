"use client"

import { ArrowRight, CalendarCheck, Check, DollarSign, Megaphone, Paintbrush } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"

import { PackageCTA } from "@/components/assistant/package-cta"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CAMPAIGN_ADDONS, CAMPAIGN_PACKAGES } from "@/lib/packages"

/**
 * Audience tabs for the homepage. This is a client component because the
 * "See campaign packages" CTA links to #packages, and Radix Tabs unmounts the
 * inactive panel — so we listen for the hash and switch to the brands tab (and
 * scroll to it) whenever #packages is requested. This makes that button, and
 * any link to /#packages, reliably land on the pricing.
 */
export function AudienceTabs() {
  const [tab, setTab] = useState<"ambassadors" | "brands">("ambassadors")
  const sectionRef = useRef<HTMLDivElement>(null)

  const showPackages = useCallback(() => {
    setTab("brands")
    // Wait for the panel to mount before scrolling to it.
    window.requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }, [])

  useEffect(() => {
    function handleHash() {
      if (window.location.hash === "#packages") showPackages()
    }
    handleHash()
    window.addEventListener("hashchange", handleHash)
    return () => window.removeEventListener("hashchange", handleHash)
  }, [showPackages])

  return (
    <section ref={sectionRef} id="packages" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <Tabs value={tab} onValueChange={(v) => setTab(v as "ambassadors" | "brands")} className="w-full">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            One network, two ways in
          </h2>
          <p className="max-w-xl text-muted-foreground text-pretty">
            Whether you drive or you market, pick your side to see how it works.
          </p>
          <TabsList className="mt-2 h-auto p-1">
            <TabsTrigger value="ambassadors" className="h-auto px-4 py-2 text-sm">
              For ambassadors
            </TabsTrigger>
            <TabsTrigger value="brands" className="h-auto px-4 py-2 text-sm">
              For brands
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Ambassadors */}
        <TabsContent value="ambassadors" className="mt-10">
          <div className="grid gap-6 md:grid-cols-3">
            <Feature
              icon={<Megaphone className="size-5" aria-hidden="true" />}
              title="Paid local visibility"
              body="Get paid to drive a professionally wrapped vehicle and make brands visible across your everyday routes."
            />
            <Feature
              icon={<CalendarCheck className="size-5" aria-hidden="true" />}
              title="Flexible campaigns & events"
              body="Choose campaign opportunities and local event activations that fit your schedule and your market."
            />
            <Feature
              icon={<DollarSign className="size-5" aria-hidden="true" />}
              title="Performance-based earnings"
              body="Professionally managed campaigns with clear check-ins and verified proof — the more you deliver, the more you earn."
            />
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-foreground">
                <Paintbrush className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Preview your ride in the Wrap Studio</h3>
                <p className="mt-1 text-sm text-muted-foreground text-pretty">
                  Roll a vehicle into our virtual garage and customize colors, finish, and style before you apply.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button render={<Link href="/studio" />} nativeButton={false} variant="outline">
                Design Your Wrap
              </Button>
              <Button render={<Link href="/apply" />} nativeButton={false}>
                Apply now <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Brands */}
        <TabsContent value="brands" className="mt-10">
          <div className="max-w-2xl">
            <h3 className="text-2xl font-semibold tracking-tight text-foreground text-balance">Campaign packages</h3>
            <p className="mt-2 text-muted-foreground text-pretty">
              Put your brand on the road with our ambassador network. Every package includes wrap design and
              production, vetted ambassadors, and campaign reporting. Have questions? Ask our assistant any time
              using the chat button.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {CAMPAIGN_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`relative flex flex-col rounded-xl border bg-card p-6 ${
                  pkg.featured ? "border-accent shadow-sm ring-1 ring-accent/40" : "border-border"
                }`}
              >
                {pkg.featured && (
                  <span className="absolute -top-3 left-6 inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                    Most popular
                  </span>
                )}
                <h4 className="text-lg font-semibold text-foreground">{pkg.name}</h4>
                <p className="mt-1 text-sm text-muted-foreground text-pretty">{pkg.tagline}</p>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-semibold tracking-tight text-foreground">{pkg.priceLabel}</span>
                  <span className="text-sm text-muted-foreground">{pkg.priceUnit}</span>
                </div>
                <ul className="mt-6 flex flex-1 flex-col gap-3">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                      <span className="text-pretty">{feature}</span>
                    </li>
                  ))}
                </ul>
                <PackageCTA packageName={pkg.name} isQuote={pkg.priceMonthly === null} featured={pkg.featured} />
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border bg-card p-6">
            <h4 className="text-sm font-semibold text-foreground">Add-ons</h4>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {CAMPAIGN_ADDONS.map((addon) => (
                <div key={addon.name} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{addon.name}</span>
                    <span className="text-sm font-semibold text-accent">{addon.priceLabel}</span>
                  </div>
                  <p className="text-sm text-muted-foreground text-pretty">{addon.description}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  )
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex size-10 items-center justify-center rounded-lg bg-accent/15 text-accent-foreground">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">{body}</p>
    </div>
  )
}
