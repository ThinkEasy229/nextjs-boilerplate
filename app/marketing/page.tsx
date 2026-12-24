import type { Metadata } from "next"
import { CalendarDays, Image as ImageIcon, Lightbulb, Megaphone } from "lucide-react"

import { PostCard } from "@/components/marketing/post-card"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import {
  CONTENT_CALENDAR,
  POSTING_TIPS,
  PROFILE_COPY,
  SOCIAL_POSTS,
  type Audience,
} from "@/lib/marketing-content"

export const metadata: Metadata = {
  title: "Marketing playbook",
  robots: { index: false, follow: false },
}

const MARKETING_IMAGES = [
  { src: "/marketing/wrap-showcase.png", label: "Wrap showcase — fleet of wrapped vehicles" },
  { src: "/marketing/client-results.png", label: "Client results — wrapped van in traffic" },
  { src: "/marketing/billboard-mockup.png", label: "Billboard mockup — blank billboard at dusk" },
  { src: "/marketing/now-hiring.png", label: "Now hiring — recruitment background" },
]

const AUDIENCE_ORDER: Audience[] = ["Clients", "Hiring", "Ambassadors", "Brand"]
const AUDIENCE_HEADING: Record<Audience, string> = {
  Clients: "Win new clients",
  Hiring: "Fill open roles",
  Ambassadors: "Recruit ambassadors",
  Brand: "Build the brand",
}

export default async function MarketingPage() {
  await requireRole(["hr_admin", "manager", "recruiter", "design"], "/marketing")

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-accent">
            <Megaphone className="size-4" aria-hidden="true" />
            Internal · Marketing playbook
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            Copy-paste content to bring in clients, hires &amp; ambassadors
          </h1>
          <p className="mt-3 text-muted-foreground text-pretty">
            Ready-to-post copy, branded images, and a weekly rhythm. Copy any post, drop in the matching image,
            swap the [bracketed] links for your real ones, and publish. Keep it honest — no fake reviews or client
            counts until we&apos;ve earned them.
          </p>
        </div>

        {/* Profile copy */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-foreground">LinkedIn profile &amp; company page</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <ProfileBlock label="Company tagline" text={PROFILE_COPY.companyTagline} />
            <ProfileBlock label="Founder headline" text={PROFILE_COPY.founderHeadline} />
            <ProfileBlock label="Company 'About'" text={PROFILE_COPY.companyAbout} />
          </div>
        </section>

        {/* Posts grouped by audience */}
        {AUDIENCE_ORDER.map((audience) => {
          const posts = SOCIAL_POSTS.filter((p) => p.audience === audience)
          if (posts.length === 0) return null
          return (
            <section key={audience} className="mt-12">
              <h2 className="text-lg font-semibold text-foreground">{AUDIENCE_HEADING[audience]}</h2>
              <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )
        })}

        {/* Content calendar */}
        <section className="mt-12">
          <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
            <CalendarDays className="size-5 text-accent" aria-hidden="true" />
            Weekly content calendar
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Repeat this rhythm every week. Consistency beats volume.</p>
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Day</th>
                  <th className="px-4 py-3 font-medium">Focus</th>
                  <th className="px-4 py-3 font-medium">What to post</th>
                </tr>
              </thead>
              <tbody>
                {CONTENT_CALENDAR.map((d) => (
                  <tr key={d.day} className="border-t border-border">
                    <td className="px-4 py-3 font-medium text-foreground">{d.day}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
                        {d.focus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-pretty">{d.idea}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Posting tips */}
        <section className="mt-12">
          <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
            <Lightbulb className="size-5 text-accent" aria-hidden="true" />
            Posting tips
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {POSTING_TIPS.map((tip) => (
              <li key={tip} className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground text-pretty">
                {tip}
              </li>
            ))}
          </ul>
        </section>

        {/* Image library */}
        <section className="mt-12">
          <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
            <ImageIcon className="size-5 text-accent" aria-hidden="true" />
            Branded image library
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Right-click any image to save it, then attach it to your post. These match the site&apos;s brand colors.
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {MARKETING_IMAGES.map((img) => (
              <figure key={img.src} className="overflow-hidden rounded-xl border border-border bg-card">
                {/* Plain img so right-click "Save image as" gives the raw file */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src || "/placeholder.svg"} alt={img.label} className="aspect-[1200/630] w-full object-cover" />
                <figcaption className="px-4 py-3 text-sm text-muted-foreground">{img.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function ProfileBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground">{label}</h3>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  )
}
