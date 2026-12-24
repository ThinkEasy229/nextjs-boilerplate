import Image from "next/image"
import Link from "next/link"
import { Gem, Users } from "lucide-react"

import { Button } from "@/components/ui/button"

/**
 * Two premium fleet offerings — Swarm saturation campaigns and Luxury/Premium
 * vehicle wraps — presented for both the client (what they get) and the driver/
 * staff (how it runs). Content-only; reuses existing fleet imagery.
 */

const TIERS = [
  {
    icon: Users,
    eyebrow: "Swarm campaign",
    title: "Saturate a whole city at once.",
    image: "/fleet-hero.png",
    imageAlt: "A coordinated fleet of wrapped vehicles staged and ready to deploy",
    clientPoints: [
      "A coordinated fleet of wrapped vehicles floods one area or event during peak-traffic windows.",
      "Perfect for launches, grand openings, game days, conferences, and elections.",
      "GPS-verified routes and impression estimates by area, shareable with your team.",
      "Scale from 5 vehicles to 50+ and scope it to a zip code or a whole metro.",
    ],
    staffPoints: [
      "Each driver gets an assigned zone and time window, not random driving.",
      "Routes are spread so the fleet never clusters — maximum unique impressions.",
      "Start time, zones, and route are logged for records and client reporting.",
    ],
  },
  {
    icon: Gem,
    eyebrow: "Luxury & premium",
    title: "Turn heads with premium vehicles.",
    image: "/portfolio/case-realtor-car.png",
    imageAlt: "A premium vehicle with a clean, high-end brand wrap",
    clientPoints: [
      "High-end and exotic vehicles wrapped for brand activations, launches, and PR moments.",
      "Prestige association that commands attention at venues, valets, and red-carpet arrivals.",
      "Typical 4–6 week production: design, vehicle sourcing, install, and reporting.",
      "Priced by vehicle prestige, market, and campaign duration.",
    ],
    staffPoints: [
      "Premium jobs are assigned to vetted, carefully-screened drivers.",
      "Event-specific staging — arrive, park, and circle a venue on schedule.",
      "Extra care handling requirements are documented per assignment.",
    ],
  },
]

export function FleetCampaignTiers() {
  return (
    <section aria-labelledby="fleet-tiers-heading" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Premium fleet offerings</p>
          <h2
            id="fleet-tiers-heading"
            className="mt-1 text-balance font-serif text-3xl font-black tracking-tight text-foreground sm:text-4xl"
          >
            Two ways to dominate the road.
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            Beyond a single wrapped vehicle, we run saturation swarms and premium-vehicle campaigns — here&apos;s what
            each looks like for you and for the team on the ground.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {TIERS.map((tier) => (
            <article key={tier.eyebrow} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
              <div className="relative aspect-[16/9]">
                <Image src={tier.image || "/placeholder.svg"} alt={tier.imageAlt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,hsl(var(--card))_100%)]" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-accent">
                  <tier.icon className="size-4" aria-hidden="true" />
                  {tier.eyebrow}
                </div>
                <h3 className="mt-2 font-serif text-2xl font-black tracking-tight text-foreground">{tier.title}</h3>

                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-foreground/70">For clients</p>
                  <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                    {tier.clientPoints.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                        <span className="text-pretty">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-foreground/70">For our team</p>
                  <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                    {tier.staffPoints.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-border" />
                        <span className="text-pretty">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex-1" />
                <Button render={<Link href="/consultation" />} nativeButton={false} className="mt-2 w-full font-bold sm:w-auto">
                  Plan a {tier.eyebrow.toLowerCase()} campaign
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
