import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, Clock, Eye, ShieldCheck, Sparkles } from "lucide-react"

import { LeadForm } from "@/components/marketing/lead-form"
import { SiteLogo } from "@/components/brand"
import { BUSINESS, formattedAddress } from "@/lib/business"

// Paid-traffic landing page: kept out of search so it doesn't compete with the
// homepage, and stripped of site nav to keep visitors on one goal — the form.
export const metadata: Metadata = {
  title: "Get Your Business Seen — Free Mockup",
  description:
    "See a free, photorealistic mockup of your vehicle wrap or billboard before you spend a dollar. No obligation.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/get-seen" },
}

const BENEFITS = [
  {
    icon: Eye,
    title: "See it before you buy it",
    body: "We create a photorealistic mockup of your exact vehicle or billboard — free, no obligation.",
  },
  {
    icon: Sparkles,
    title: "Design + install, handled",
    body: "One team takes it from idea to a professionally installed wrap or booked billboard.",
  },
  {
    icon: BadgeCheck,
    title: "Reach that gets noticed",
    body: "A wrapped vehicle can earn thousands of local impressions a day — advertising that works while you drive.",
  },
]

export default function GetSeenLandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      {/* Minimal bar — logo only, no nav, to keep focus on the offer */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <SiteLogo />
          <a
            href="#get-mockup"
            className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            Get my free mockup
          </a>
        </div>
      </header>

      <main>
        {/* Hero + form above the fold */}
        <section className="mx-auto grid max-w-5xl items-start gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              <Clock className="size-3.5" aria-hidden="true" />
              Free mockup · No obligation
            </span>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-balance sm:text-5xl">
              Turn your vehicle into a <span className="text-accent">24/7 billboard</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground text-pretty">
              See exactly how your business will look wrapped and on the road — a free, photorealistic mockup,
              before you spend a dollar. Serving {BUSINESS.address.city}, {BUSINESS.address.region} and brands nationwide.
            </p>

            <ul className="mt-8 flex flex-col gap-5">
              {BENEFITS.map((b) => (
                <li key={b.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                    <b.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{b.title}</p>
                    <p className="text-sm text-muted-foreground text-pretty">{b.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="relative mt-8 hidden aspect-[16/10] overflow-hidden rounded-xl border border-border lg:block">
              <Image
                src="/marketing/wrap-showcase.png"
                alt="Three commercial vehicles wrapped in bold custom vinyl designs"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Form card */}
          <div id="get-mockup" className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:sticky lg:top-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
              Get your free mockup
            </h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Tell us a little about your business. We&apos;ll show you what&apos;s possible — no cost, no pressure.
            </p>
            <div className="mt-6">
              <LeadForm source="ad-landing" />
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
              We&apos;ll never share your info. Free mockup, zero obligation.
            </div>
          </div>
        </section>

        {/* Risk-reversal / how it works */}
        <section className="border-t border-border bg-secondary/40">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground text-balance">
              How it works
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {[
                { n: "1", t: "Tell us your idea", d: "Share your business and what you'd like to advertise." },
                { n: "2", t: "We send a free mockup", d: "See a photorealistic preview on your vehicle or a billboard." },
                { n: "3", t: "Launch when ready", d: "Love it? We handle design, production, and install." },
              ].map((s) => (
                <div key={s.n} className="rounded-xl border border-border bg-card p-6 text-center">
                  <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground">
                    {s.n}
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">{s.t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground text-pretty">{s.d}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <a
                href="#get-mockup"
                className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                Get my free mockup
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-6 text-center text-xs text-muted-foreground sm:px-6">
          <p>
            &copy; {new Date().getFullYear()} {BUSINESS.legalName} · {formattedAddress()} ·{" "}
            <a href={`mailto:${BUSINESS.email}`} className="hover:text-foreground">
              {BUSINESS.email}
            </a>
          </p>
          <nav aria-label="Legal" className="flex flex-wrap justify-center gap-4">
            <Link href="/legal/privacy-policy" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/legal/terms-of-service" className="hover:text-foreground">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
