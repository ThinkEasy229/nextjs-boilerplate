import type { Metadata } from "next"
import Link from "next/link"
import { Clock, Mail, MapPin, Star } from "lucide-react"

import { LeadForm } from "@/components/marketing/lead-form"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { BUSINESS, formattedAddress } from "@/lib/business"

export const metadata: Metadata = {
  title: "Contact & Free Quote",
  description: `Get a free vehicle wrap or billboard advertising quote from ${BUSINESS.name}. Serving ${formattedAddress()} and brands nationwide. Request a free mockup online.`,
  alternates: { canonical: "/contact" },
}

const SOCIALS = [
  { key: "instagram", href: BUSINESS.social.instagram, label: "Instagram" },
  { key: "facebook", href: BUSINESS.social.facebook, label: "Facebook" },
  { key: "linkedin", href: BUSINESS.social.linkedin, label: "LinkedIn" },
] as const

function to12h(t: string): string {
  const [h, m] = t.split(":").map(Number)
  const period = h >= 12 ? "PM" : "AM"
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, "0")} ${period}`
}

export default function ContactPage() {
  const activeSocials = SOCIALS.filter((s) => s.href)

  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        {/* Hero */}
        <header className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Get a free quote
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-balance sm:text-5xl">
            Let&apos;s put your brand on the road
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Tell us about your project and we&apos;ll send a free, no-obligation mockup and quote. Vehicle wraps for{" "}
            {BUSINESS.address.city} &amp; {BUSINESS.address.regionName}, billboard campaigns nationwide.
          </p>
        </header>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          {/* Contact info */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-lg font-bold text-card-foreground">Talk to us directly</h2>
              <ul className="mt-4 flex flex-col gap-4">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                    <Mail className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <a
                      href={`mailto:${BUSINESS.email}?subject=${encodeURIComponent("Free mockup & quote request")}`}
                      className="font-semibold text-foreground hover:text-accent"
                    >
                      {BUSINESS.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm text-muted-foreground">Service area</p>
                    <p className="font-semibold text-foreground">{formattedAddress()}</p>
                    <p className="text-sm text-muted-foreground">Wraps local · Billboards nationwide</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                    <Clock className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm text-muted-foreground">Hours</p>
                    {BUSINESS.hours.map((h) => (
                      <p key={h.days} className="font-semibold text-foreground">
                        {h.days}: {to12h(h.open)} – {to12h(h.close)}
                      </p>
                    ))}
                  </div>
                </li>
              </ul>

              {activeSocials.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-6">
                  {activeSocials.map(({ key, href, label }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Quick links to the labs */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-lg font-bold text-card-foreground">Prefer to see it first?</h2>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">
                Design your idea in seconds and get an instant photorealistic mockup.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button render={<Link href="/studio" />} nativeButton={false}>
                  Try the Wrap Lab
                </Button>
                <Button render={<Link href="/billboards" />} nativeButton={false} variant="outline">
                  Try the Billboard Lab
                </Button>
                <Button render={<Link href="/work" />} nativeButton={false} variant="ghost">
                  See our work
                </Button>
              </div>
            </div>
          </div>

          {/* Lead / quote form */}
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-2">
              <Star className="size-5 text-accent" aria-hidden="true" />
              <h2 className="text-xl font-bold text-card-foreground">Request your free mockup &amp; quote</h2>
            </div>
            <LeadForm source="contact-page" />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
