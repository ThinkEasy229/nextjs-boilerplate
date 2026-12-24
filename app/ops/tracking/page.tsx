import { CampaignTrackingConsole } from "@/components/ops/campaign-tracking-console"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { getOpsCampaigns } from "@/lib/campaign-tracking"

export const dynamic = "force-dynamic"

export default async function OpsTrackingPage() {
  await requireRole(["manager", "recruiter", "hr_admin"], "/ops/tracking")
  const campaigns = await getOpsCampaigns()

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ops workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Campaign tracking</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Review every campaign&apos;s logged mileage and road time. Add, correct, or remove driver trips—clients see
            these totals in their dashboard, so keep them accurate.
          </p>
        </header>

        <CampaignTrackingConsole campaigns={campaigns} />
      </main>
    </div>
  )
}
