import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Camera,
  Car,
  Check,
  MapPin,
  Megaphone,
  PenTool,
  Phone,
  ShieldCheck,
  Smartphone,
  Users,
  WalletCards,
  Wrench,
} from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { SocialLinks } from "@/components/social-links"
import { Button } from "@/components/ui/button"
import { applyHref, type JobOpening } from "@/lib/openings"

const steps = [
  ["Apply", "Tell us about your experience, availability, and market."],
  ["Qualify", "We review each application against active role and campaign requirements."],
  ["Match", "Approved applicants are contacted when a suitable opportunity opens."],
  ["Activate", "Follow the brief, complete required check-ins, and get paid."],
]

const standards = [
  [ShieldCheck, "Professional standards", "Clear requirements, documented expectations, and review before activation."],
  [CalendarCheck, "Flexible opportunities", "Roles and campaigns designed to fit around existing schedules when possible."],
  [Smartphone, "Simple check-ins", "Mobile-friendly instructions and verification keep participation straightforward."],
]

/** Pick a role-appropriate icon by slug. */
function iconFor(slug: string) {
  if (slug.includes("installer")) return Wrench
  if (slug.includes("sales") || slug.includes("cold-call") || slug.includes("development-rep")) return Phone
  if (slug.includes("designer")) return PenTool
  if (slug.includes("video") || slug.includes("photo")) return Camera
  if (slug.includes("content")) return Megaphone
  return Users
}

const FIELD_ROLE_SLUGS = new Set(["premium-vehicle-ambassador", "premium-fleet-driver"])
const isFieldRole = (opening: JobOpening) => FIELD_ROLE_SLUGS.has(opening.slug)

export function AmbassadorHome({ openings }: { openings: JobOpening[] }) {
  return (
    <main className="min-h-screen overflow-hidden bg-background font-sans text-foreground">
      <SiteHeader />

      <section className="relative isolate min-h-[560px] border-b border-border lg:min-h-[620px]">
        <Image
          src="/marketing/now-hiring-camilla.png"
          alt="A Think Easy Agency 'Now Hiring' billboard mockup and a wrapped vehicle on a downtown street in Camilla, Georgia"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-background/30" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,hsl(var(--background))_0%,hsl(var(--background)/.95)_38%,hsl(var(--background)/.54)_66%,transparent_100%)]" />
        <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-end px-4 py-14 sm:px-6 md:items-center lg:min-h-[620px] lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-3 border-l-2 border-accent pl-4 text-xs font-bold uppercase tracking-[0.22em] text-accent">
              Now hiring · Nationwide · South GA + North FL focus
            </div>
            <h1 className="max-w-3xl text-balance font-serif text-5xl font-black leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              Build your career in mobile advertising.
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-foreground/75 sm:text-xl">
              Think Easy Agency is hiring across sales, install, design, and content — plus Brand Ambassador Drivers in North Florida and South Georgia. Apply online in minutes.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button render={<Link href="#opportunities" />} nativeButton={false} size="lg" className="font-bold">
                View open roles
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button render={<Link href="/apply" />} nativeButton={false} size="lg" variant="outline">
                Apply to drive
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="opportunities" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Open roles</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">Find your place on the team.</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              We hire nationwide — most roles are fully remote — with priority given to our home market of South Georgia and North Florida. Every role applies online in a few minutes.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <h3 id="ambassador-openings" className="scroll-mt-28 font-mono text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Brand Ambassadors (Field)
            </h3>
            <article className="border border-accent bg-accent/5 p-6 md:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center bg-accent text-accent-foreground"><Car className="size-5" aria-hidden="true" /></div>
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent">Actively recruiting · North Florida + South Georgia</p>
                    <h3 className="mt-2 font-serif text-2xl font-black">Brand Ambassador Driver</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">Represent approved campaigns while driving established local routes. Rideshare drivers are a plus, but any qualified, reliable driver with a campaign-ready vehicle may apply.</p>
                    <p className="mt-3 text-sm font-semibold text-foreground">Campaign-based 1099 opportunities · Compensation disclosed before acceptance</p>
                  </div>
                </div>
                <Button render={<Link href="/apply" />} nativeButton={false} className="shrink-0">Apply now<ArrowRight data-icon="inline-end" /></Button>
              </div>
            </article>
            {[...openings.filter(isFieldRole), ...openings.filter((o) => !isFieldRole(o))].map((opening, index, sorted) => {
              const Icon = iconFor(opening.slug)
              const startsInHouse = !isFieldRole(opening) && (index === 0 || isFieldRole(sorted[index - 1]))
              return (
                <div key={opening.slug} className="flex flex-col gap-4">
                {startsInHouse && (
                  <h3 id="in-house-openings" className="mt-6 scroll-mt-28 font-mono text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    In-House Positions (Team)
                  </h3>
                )}
                <article className="group relative border border-border bg-card p-6 transition-colors hover:border-accent focus-within:border-accent md:p-8">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-4">
                      <div className="flex size-11 shrink-0 items-center justify-center border border-border bg-background text-accent"><Icon className="size-5" aria-hidden="true" /></div>
                      <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent">{opening.employmentType} · {opening.location}</p>
                        <h3 className="mt-2 font-serif text-2xl font-black">
                          <Link href={`/careers/${opening.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">
                            {opening.title}
                          </Link>
                        </h3>
                        <p className="mt-2 line-clamp-3 leading-relaxed text-muted-foreground">{opening.summary}</p>
                        <p className="mt-3 font-semibold text-foreground">{opening.payLabel} <span className="font-normal text-muted-foreground">{opening.payCadence}</span></p>
                        <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">View full details<ArrowRight className="size-4" aria-hidden="true" /></p>
                      </div>
                    </div>
                    <Button render={<Link href={applyHref(opening)} />} nativeButton={false} className="relative z-10 shrink-0">Apply now<ArrowRight data-icon="inline-end" /></Button>
                  </div>
                </article>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-px bg-border sm:grid-cols-3">
          {[
            [Car, "Rideshare drivers welcome", "Uber, Lyft, and other frequent local drivers are a plus, but rideshare experience is not required."],
            [Megaphone, "Represent real brands", "Participate in clear, professionally managed campaigns."],
            [WalletCards, "Earn by role or campaign", "Compensation is outlined before you accept an opportunity."],
          ].map(([Icon, title, body]) => {
            const ItemIcon = Icon as typeof Car
            return (
              <div key={title as string} className="bg-card p-7 md:p-9">
                <ItemIcon className="size-5 text-accent" aria-hidden="true" />
                <h2 className="mt-5 font-serif text-xl font-black">{title as string}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body as string}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[.85fr_1.15fr] lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">How it works</p>
          <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">A professional path from application to activation.</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">We are building a dependable team—not an instant gig board. Every match begins with an active role or campaign and a clear brief.</p>
        </div>
        <ol className="flex flex-col border-t border-border">
          {steps.map(([title, description], index) => (
            <li key={title} className="grid gap-4 border-b border-border py-7 sm:grid-cols-[4rem_9rem_1fr] sm:items-start">
              <span className="font-mono text-sm text-accent">0{index + 1}</span>
              <h3 className="font-serif text-xl font-black">{title}</h3>
              <p className="leading-relaxed text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-card py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Why join</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">Opportunity without the guesswork.</h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {standards.map(([Icon, title, description]) => {
              const ItemIcon = Icon as typeof ShieldCheck
              return (
                <article key={title as string} className="border border-border bg-background p-7">
                  <div className="flex size-11 items-center justify-center border border-border bg-card text-accent"><ItemIcon className="size-5" aria-hidden="true" /></div>
                  <h3 className="mt-7 font-serif text-2xl font-black">{title as string}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{description as string}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-px bg-border lg:grid-cols-2">
          <div className="bg-card p-8 md:p-12">
            <BadgeCheck className="size-6 text-accent" aria-hidden="true" />
            <h2 className="mt-6 font-serif text-3xl font-black">What we look for</h2>
            <ul className="mt-6 flex flex-col gap-3 text-muted-foreground">
              {["Reliable communication", "Professional conduct", "Consistent availability", "Role-ready skills, talent, or a campaign-ready vehicle", "Rideshare or high-mileage local driving experience is a plus for drivers", "Respect for brand and community standards"].map((item) => <li key={item} className="flex items-center gap-3"><Check className="size-4 shrink-0 text-accent" aria-hidden="true" />{item}</li>)}
            </ul>
          </div>
          <div className="bg-card p-8 md:p-12">
            <MapPin className="size-6 text-accent" aria-hidden="true" />
            <h2 className="mt-6 font-serif text-3xl font-black">Where we are growing</h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">We hire nationwide for remote and field roles, and we are actively building our driver network across North Florida and South Georgia. Applying now helps us match you to the right role and market as opportunities open.</p>
            <Button render={<Link href="#opportunities" />} nativeButton={false} className="mt-7">See open roles<ArrowRight data-icon="inline-end" /></Button>
          </div>
        </div>
      </section>

      <section className="bg-foreground py-20 text-background md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Ready when the right role opens</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-6xl">Put your skills, reliability, and reach to work.</h2>
          </div>
          <Button render={<Link href="#opportunities" />} nativeButton={false} size="lg" className="shrink-0">Start your application<ArrowRight data-icon="inline-end" /></Button>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex flex-col gap-3">
            <p>© 2026 Think Easy Agency. All rights reserved.</p>
            <SocialLinks />
          </div>
          <div className="flex flex-wrap gap-5"><Link href="/" className="hover:text-foreground">Agency home</Link><Link href="/contact" className="hover:text-foreground">Contact</Link><Link href="/sign-in" className="hover:text-foreground">Ambassador sign in</Link></div>
        </div>
      </footer>
    </main>
  )
}
