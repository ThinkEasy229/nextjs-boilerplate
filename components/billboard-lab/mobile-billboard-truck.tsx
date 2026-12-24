import Image from "next/image"
import Link from "next/link"
import { MonitorPlay, Tv, Route, CalendarClock } from "lucide-react"

import { Button } from "@/components/ui/button"

/**
 * Mobile LED billboard truck offering. This is a DISTINCT product from vinyl
 * vehicle wraps and from fixed roadside billboards: a box truck carrying a
 * large full-color LED video screen that plays motion ads — and doubles as a
 * big-screen for tailgates, watch parties, and outdoor events.
 *
 * Client-facing copy is intentionally lease-agnostic (booked by the day/event);
 * the truck sourcing and lease economics are handled internally.
 */

const MODES = [
  {
    icon: MonitorPlay,
    label: "Ad mode",
    image: "/mobile-billboard/ad-mode.png",
    imageAlt:
      "A box truck with a large glowing LED billboard screen displaying a colorful ad, parked on a downtown street at dusk",
    title: "A billboard that drives to the crowd.",
    points: [
      "A full-color LED video screen plays motion ads — not a static poster and not a vinyl wrap.",
      "Parks and circles downtown corridors, events, stadiums, and grand openings on demand.",
      "Rotate multiple advertisers or day-part your message (lunch, rush hour, nightlife).",
      "GPS-logged routes and dwell time, so you see exactly where and when it ran.",
    ],
  },
  {
    icon: Tv,
    label: "Tailgate & entertainment mode",
    image: "/mobile-billboard/tailgate-mode.png",
    imageAlt:
      "A mobile LED screen truck at a night stadium tailgate showing a live football game to a crowd of fans in lawn chairs",
    title: "The big screen for game day.",
    points: [
      "Streams the live game or movies for tailgates, watch parties, and outdoor events.",
      "Your brand plays between plays — sponsor the screen the whole crowd is already watching.",
      "Marine-grade audio and day-bright LED means it reads in sunlight and sounds great at night.",
      "Perfect for game days, festivals, block parties, and community events.",
    ],
  },
]

const SPECS = [
  { icon: Route, label: "Goes to the audience", value: "Deploys anywhere a crowd gathers" },
  { icon: CalendarClock, label: "Booked by the day or event", value: "Single day, game day, or a multi-stop run" },
  { icon: MonitorPlay, label: "Motion, not static", value: "Full-color LED video with scheduled playlists" },
]

const PACKAGES = [
  {
    name: "Half-Day Route",
    price: "$1,100",
    unit: "per booking",
    duration: "4 hours, local market",
    includes: ["Planned route through your target area", "Your ad loop on the LED screen", "GPS route report"],
    featured: false,
  },
  {
    name: "Full-Day Route",
    price: "$1,750",
    unit: "per day",
    duration: "8 hours on the road",
    includes: [
      "Rush-hour and lunch day-parting",
      "Multiple ad versions in rotation",
      "GPS route and dwell-time report",
    ],
    featured: true,
  },
  {
    name: "Event & Tailgate",
    price: "$2,900",
    unit: "per event",
    duration: "Full day, staged on site",
    includes: [
      "Parked at your event, stadium, or festival",
      "Live game or movie streaming with audio",
      "Sponsor ads between plays",
    ],
    featured: false,
  },
  {
    name: "Weekly Run",
    price: "$7,500",
    unit: "5 days",
    duration: "About $1,500 per day",
    includes: ["Five full route days", "Mix of routes and event stops", "Weekly performance summary"],
    featured: false,
  },
]

export function MobileBillboardTruck() {
  return (
    <section aria-labelledby="mobile-truck-heading" className="mt-14 border-t border-border pt-12">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-accent">New — Mobile LED billboard truck</p>
        <h2
          id="mobile-truck-heading"
          className="mt-1 text-2xl font-semibold tracking-tight text-foreground text-balance sm:text-3xl"
        >
          A giant digital screen that comes to your audience.
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">
          Different from a vehicle wrap and different from a fixed billboard: this is a truck carrying a bright,
          full-motion LED video screen. It drives into the exact neighborhood, event, or stadium where your customers
          already are &mdash; and on game day it becomes the big screen the whole tailgate watches.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {MODES.map((mode) => (
          <article key={mode.label} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
            <div className="relative aspect-[16/10]">
              <Image
                src={mode.image || "/placeholder.svg"}
                alt={mode.imageAlt}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-foreground backdrop-blur">
                <mode.icon className="size-3.5 text-accent" aria-hidden="true" />
                {mode.label}
              </div>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-serif text-xl font-black tracking-tight text-foreground sm:text-2xl">{mode.title}</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {mode.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="text-pretty">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {SPECS.map((spec) => (
          <li key={spec.label} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <spec.icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">{spec.label}</p>
              <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{spec.value}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        <h3 className="text-lg font-semibold tracking-tight text-foreground">Billboard truck packages</h3>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          Starting prices. Your final quote depends on market, date, and travel distance.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.map((pkg) => (
            <li
              key={pkg.name}
              className={`flex flex-col rounded-xl border bg-card p-5 ${
                pkg.featured ? "border-accent ring-1 ring-accent" : "border-border"
              }`}
            >
              {pkg.featured ? (
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">Most booked</p>
              ) : null}
              <p className="mt-1 font-semibold text-foreground">{pkg.name}</p>
              <p className="mt-2 flex items-baseline gap-1.5">
                <span className="text-xs text-muted-foreground">From</span>
                <span className="text-2xl font-bold tracking-tight text-foreground">{pkg.price}</span>
                <span className="text-xs text-muted-foreground">{pkg.unit}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{pkg.duration}</p>
              <ul className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
                {pkg.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="text-pretty">{item}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button render={<Link href="/consultation" />} nativeButton={false} className="font-bold">
          Book the billboard truck
        </Button>
        <p className="text-sm text-muted-foreground text-pretty">
          Availability is limited. Tell us your date and market and we&apos;ll confirm your quote.
        </p>
      </div>
    </section>
  )
}
