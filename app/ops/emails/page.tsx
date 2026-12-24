import type { Metadata } from "next"

import { EmailSequences } from "@/components/ops/email-sequences"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { EMAIL_SEQUENCES } from "@/lib/email-sequences"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Email sequences | Think Easy Agency",
  robots: { index: false, follow: false },
}

export default async function OpsEmailsPage() {
  await requireRole(["manager", "recruiter", "hr_admin"], "/ops/emails")

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ops workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Email sequences</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Ready-to-use onboarding and follow-up emails for new hires, new clients, applicants, and sales prospects.
            Fill in the details once, then copy-paste into your own inbox or send directly — every send is copied to the
            owner inbox for records.
          </p>
        </header>

        <EmailSequences sequences={EMAIL_SEQUENCES} />
      </main>
    </div>
  )
}
