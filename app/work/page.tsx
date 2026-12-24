import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Quote } from "lucide-react"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BUSINESS } from "@/lib/business"
import { CASE_STUDIES, type CaseStudy } from "@/lib/portfolio"

export const metadata: Metadata = {
  title: "Our Work — Vehicle Wrap Ad Campaigns & Billboard Case Studies",
  description: `See vehicle wrap advertising campaigns and billboard placements from ${BUSINESS.name}. Your ad on our Brand Ambassador driver network and billboards nationwide.`,
  alternates: { canonical: "/work" },
  openGraph: {
    title: `Our Work — ${BUSINESS.name}`,
    description:
      "Vehicle wrap ad campaigns on our driver network, plus billboard placements — measurable advertising for local businesses and nationwide brands.",
    images: [{ url: "/portfolio/campaign-plumbing-network.png", width: 1200, height: 630, alt: "Vehicle wrap ad campaign case study" }],
  },
}

function CaseCard({ c, priority }: { c: CaseStudy; priority?: boolean }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={c.image || "/placeholder.svg"}
          alt={c.imageAlt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          priority={priority}
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge variant="secondary" className="capitalize backdrop-blur-sm">
            {c.category === "wrap" ? "Wrap ad campaign" : "Billboard"}
          </Badge>
        </div>
      </div>
      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="text-lg font-semibold text-card-foreground">{c.client}</h3>
            <span className="text-sm text-muted-foreground">
              {c.industry} · {c.location}
            </span>
          </div>
          <p className="mt-1 font-medium text-accent text-pretty">{c.headline}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Challenge</p>
            <p className="mt-1 text-sm text-foreground text-pretty">{c.challenge}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">What we did</p>
            <p className="mt-1 text-sm text-foreground text-pretty">{c.solution}</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Results</p>
          <ul className="mt-1.5 flex flex-col gap-1">
            {c.results.map((r) => (
              <li key={r} className="flex items-start gap-2 text-sm text-foreground">
                <ArrowRight className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-pretty">{r}</span>
              </li>
            ))}
          </ul>
        </div>

        {c.quote ? (
          <blockquote className="mt-1 flex gap-2 rounded-lg border border-border bg-muted/40 p-3">
            <Quote className="size-4 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="text-sm italic text-foreground text-pretty">{c.quote.text}</p>
              <footer className="mt-1 text-xs text-muted-foreground">— {c.quote.attribution}</footer>
            </div>
          </blockquote>
        ) : null}
      </div>
    </article>
  )
}

export default function WorkPage() {
  const wraps = CASE_STUDIES.filter((c) => c.category === "wrap")
  const billboards = CASE_STUDIES.filter((c) => c.category === "billboard")

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              Our work
            </span>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-foreground text-balance sm:text-5xl">
              Advertising that turns heads and drives business
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground text-pretty">
              We&apos;re an advertising agency, not a wrap shop. Your ad rides on our network of vetted Brand Ambassador
              drivers and on billboards nationwide, with every mile tracked and reported. Here&apos;s how {BUSINESS.name}{" "}
              helps local businesses and brands get seen. Every campaign starts with a free, photorealistic mockup.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button render={<Link href="/free-mockup" />} nativeButton={false} size="lg">
                Get your free mockup <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button render={<Link href="/studio" />} nativeButton={false} size="lg" variant="outline">
                Open the Wrap Lab
              </Button>
            </div>
          </div>
        </section>

        {/* Wraps */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Vehicle wrap ad campaigns</h2>
            <p className="mt-1 text-muted-foreground text-pretty">
              Your ad on our Brand Ambassador drivers&apos; cars, running on real local routes with GPS-verified mileage. No
              need to wrap your own vehicles.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {wraps.map((c, i) => (
              <CaseCard key={c.slug} c={c} priority={i === 0} />
            ))}
          </div>
        </section>

        {/* Billboards */}
        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">Billboards</h2>
              <p className="mt-1 text-muted-foreground text-pretty">
                High-impression out-of-home placements, from local bulletins to interstate digital boards.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {billboards.map((c) => (
                <CaseCard key={c.slug} c={c} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground text-balance">
              Ready to see your idea come to life?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground text-pretty">
              Get a free, photorealistic mockup of your wrap or billboard in seconds — no cost, no obligation.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button render={<Link href="/free-mockup" />} nativeButton={false} size="lg">
                Get your free mockup <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button render={<Link href="/billboards" />} nativeButton={false} size="lg" variant="outline">
                Browse billboard inventory
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
