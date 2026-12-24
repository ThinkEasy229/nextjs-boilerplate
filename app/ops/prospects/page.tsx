import type { Metadata } from "next"

import { ProspectConsole } from "@/components/ops/prospect-console"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { listPipelineProspects } from "@/lib/prospect-pipeline-data"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Prospect list | Think Easy Agency",
  robots: { index: false, follow: false },
}

export default async function OpsProspectsPage() {
  await requireRole(["manager", "recruiter", "hr_admin"], "/ops/prospects")

  const prospects = await listPipelineProspects()

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ops workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Prospect list</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            A working cold-outreach list of real businesses that fit Think Easy&apos;s services — from national fleets
            to home-market home-service crews. Sorted by fit score, filterable, and exportable to CSV for your reps.
          </p>
        </header>

        <ProspectConsole prospects={prospects} />
      </main>
    </div>
  )
}
