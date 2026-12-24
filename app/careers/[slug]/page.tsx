import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, BadgeCheck, Check, ListChecks, MapPin, Sparkles, Users, WalletCards } from "lucide-react"

import { ShareJob } from "@/components/careers/share-job"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { BUSINESS } from "@/lib/business"
import { JOB_OPENINGS, applyHref, getOpeningBySlug, type JobOpening } from "@/lib/openings"

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return JOB_OPENINGS.map((job) => ({ slug: job.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const job = getOpeningBySlug(slug)
  if (!job) return { title: "Role not found" }

  const title = `${job.title} — Careers at ${BUSINESS.name}`
  const description =
    `Now hiring veterans — Brand Ambassador & in-house roles. ${job.payLabel} ${job.payCadence} · ${job.location}. ${job.summary}`.slice(
      0,
      300,
    )

  return {
    title,
    description,
    alternates: { canonical: `/careers/${job.slug}` },
    openGraph: {
      title: `Now hiring: ${job.title}`,
      description,
      url: `/careers/${job.slug}`,
      type: "website",
      images: [{ url: "/marketing/now-hiring-camilla.png", width: 1200, height: 630, alt: `Now hiring: ${job.title}` }],
    },
    twitter: { card: "summary_large_image", title: `Now hiring: ${job.title}`, description },
  }
}

function jobPostingSchema(job: JobOpening) {
  const isRemote = job.employmentType.includes("Remote")
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.summary, ...job.responsibilities, ...job.requirements].join(" "),
    datePosted: "2026-04-01",
    employmentType: job.employmentType.startsWith("1099") ? "CONTRACTOR" : "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: BUSINESS.name, sameAs: BUSINESS.url },
    ...(isRemote
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "USA" } }
      : {
          jobLocation: {
            "@type": "Place",
            address: { "@type": "PostalAddress", addressRegion: "GA", addressCountry: "US" },
          },
        }),
    directApply: true,
  }
}

function DetailList({ icon: Icon, title, items }: { icon: typeof Check; title: string; items: string[] }) {
  return (
    <section className="border border-border bg-card p-6 md:p-8">
      <div className="flex items-center gap-3">
        <Icon className="size-5 text-accent" aria-hidden="true" />
        <h2 className="font-serif text-2xl font-black">{title}</h2>
      </div>
      <ul className="mt-5 flex flex-col gap-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 leading-relaxed text-muted-foreground">
            <Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="text-pretty">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function JobDetailPage({ params }: Params) {
  const { slug } = await params
  const job = getOpeningBySlug(slug)
  if (!job) notFound()

  const otherRoles = JOB_OPENINGS.filter((o) => o.slug !== job.slug).slice(0, 3)

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema(job)).replace(/</g, "\\u003c") }}
      />

      <main>
        <aside aria-label="Veterans hiring" className="border-b border-border bg-secondary text-secondary-foreground">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <Image
              src="/veterans/eagle-emblem.png"
              alt="Bald eagle emblem — Welcoming Veterans"
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-full object-cover"
            />
            <p className="text-pretty text-sm font-semibold leading-relaxed">
              {"🇺🇸 Veterans encouraged to apply — priority review for veteran applicants."}
            </p>
          </div>
        </aside>
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <Link href="/careers#opportunities" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All open roles
            </Link>
            <p className="mt-8 font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent">
              {job.employmentType} · {job.openings} {job.openings === 1 ? "opening" : "openings"}
            </p>
            <h1 className="mt-3 max-w-3xl text-balance font-serif text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              {job.title}
            </h1>
            <div className="mt-6 flex flex-col gap-3 text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-8">
              <span className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {job.location}
              </span>
              <span className="flex items-center gap-2">
                <WalletCards className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-foreground">{job.payLabel}</span> {job.payCadence}
                </span>
              </span>
            </div>
            <p className="mt-8 max-w-3xl text-pretty text-lg leading-relaxed text-foreground/80">{job.summary}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button render={<Link href={applyHref(job)} />} nativeButton={false} size="lg" className="font-bold">
                Apply for this role
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <DetailList icon={ListChecks} title="What you'll do" items={job.responsibilities} />
          <DetailList icon={BadgeCheck} title="What you'll need" items={job.requirements} />
          <DetailList icon={Sparkles} title="Pay, perks & benefits" items={job.perks} />

          <section className="flex flex-col gap-6 border border-accent bg-accent/5 p-6 md:flex-row md:items-end md:justify-between md:p-8">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-black">Ready to apply?</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                The application takes a few minutes. We review every submission and reply by email.
              </p>
            </div>
            <Button render={<Link href={applyHref(job)} />} nativeButton={false} size="lg" className="shrink-0 font-bold">
              Apply now
              <ArrowRight data-icon="inline-end" />
            </Button>
          </section>

          <section className="border border-border bg-card p-6 md:p-8">
            <ShareJob title={job.title} path={`/careers/${job.slug}`} />
          </section>

          {otherRoles.length > 0 && (
            <section className="pt-4">
              <div className="flex items-center gap-3">
                <Users className="size-5 text-accent" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-black">Other open roles</h2>
              </div>
              <ul className="mt-5 grid gap-3 md:grid-cols-3">
                {otherRoles.map((role) => (
                  <li key={role.slug}>
                    <Link
                      href={`/careers/${role.slug}`}
                      className="flex h-full flex-col gap-2 border border-border bg-card p-5 transition-colors hover:border-accent"
                    >
                      <span className="font-mono text-xs uppercase tracking-[0.14em] text-accent">{role.employmentType}</span>
                      <span className="font-serif text-lg font-black leading-snug">{role.title}</span>
                      <span className="text-sm text-muted-foreground">{role.payLabel} {role.payCadence}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
