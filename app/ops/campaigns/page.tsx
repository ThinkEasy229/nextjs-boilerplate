import { MapPinned } from "lucide-react"
import { CampaignConsole } from "@/components/ops/campaign-console"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import {
  getCampaignAssignments,
  getCampaignPhotos,
  listAllCampaigns,
  listClientsForOps,
  type CampaignAssignment,
  type CampaignPhoto,
} from "@/lib/campaigns"
import { listDrivers } from "@/lib/staff"

export const dynamic = "force-dynamic"

export default async function OpsCampaignsPage() {
  await requireRole(["manager", "recruiter", "hr_admin"], "/ops/campaigns")

  const [campaigns, clients, drivers] = await Promise.all([
    listAllCampaigns(),
    listClientsForOps(),
    listDrivers(),
  ])

  // Load assignments + photos for every campaign in parallel so the console can
  // render each campaign's full operational file without further round-trips.
  const assignmentsByProject: Record<string, CampaignAssignment[]> = {}
  const photosByProject: Record<string, CampaignPhoto[]> = {}
  await Promise.all(
    campaigns.map(async (c) => {
      const [assignments, photos] = await Promise.all([getCampaignAssignments(c.id), getCampaignPhotos(c.id)])
      assignmentsByProject[c.id] = assignments
      photosByProject[c.id] = photos
    }),
  )

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Campaign operations</p>
          <h1 className="mt-2 flex items-center gap-2 text-balance font-serif text-4xl font-black">
            <MapPinned className="size-8 text-accent" aria-hidden="true" />
            Campaign console
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Set up every campaign end to end: package and wrap details, market and mileage targets, driver and vehicle
            assignments, go-live status, and completed-wrap photos your clients see.
          </p>
        </header>

        <CampaignConsole
          campaigns={campaigns}
          clients={clients}
          drivers={drivers}
          assignmentsByProject={assignmentsByProject}
          photosByProject={photosByProject}
        />
      </main>
    </div>
  )
}
