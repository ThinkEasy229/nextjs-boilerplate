import type { Metadata } from "next"
import { Gift, HandCoins, Send, UserCheck } from "lucide-react"

import { ReferralForm } from "@/components/marketing/referral-form"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { BUSINESS } from "@/lib/business"

export const metadata: Metadata = {
  title: "Refer a Business & Get Rewarded",
  description: `Know a business that needs to be seen? Refer them to ${BUSINESS.name}. When they launch their first vehicle wrap or billboard campaign, you earn a referral reward.`,
  alternates: { canonical: "/refer" },
}

const STEPS = [
  {
    icon: Send,
    title: "Send us their info",
    body: "Tell us who to reach out to and how. Takes about a minute.",
  },
  {
    icon: UserCheck,
    title: "We do the work",
    body: "Our team contacts them, shows a free mockup, and handles the campaign.",
  },
  {
    icon: HandCoins,
    title: "You get rewarded",
    body: "When they launch their first campaign, we reach out to arrange your reward.",
  },
]

export default function ReferPage() {
  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
        {/* Hero */}
        <header className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            <Gift className="size-3.5" aria-hidden="true" />
            Referral rewards
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-balance sm:text-5xl">
            Know a business that needs to be seen?
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Refer a local business or brand to {BUSINESS.name}. When they launch their first vehicle wrap or
            billboard campaign with us, you earn a referral reward. No limit on how many you can refer.
          </p>
        </header>

        {/* How it works */}
        <section className="mt-12 grid gap-5 sm:grid-cols-3" aria-label="How referrals work">
          {STEPS.map((step, i) => (
            <div key={step.title} className="rounded-xl border border-border bg-card p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <step.icon className="size-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-mono font-semibold text-muted-foreground">STEP {i + 1}</p>
              <h2 className="mt-1 font-semibold text-foreground">{step.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">{step.body}</p>
            </div>
          ))}
        </section>

        {/* Form */}
        <section className="mx-auto mt-12 max-w-2xl rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            Submit your referral
          </h2>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Fill in who you&apos;re referring and your details so we can reward you.
          </p>
          <div className="mt-6">
            <ReferralForm />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
