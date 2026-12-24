import { DriverCampaignPhotos } from "@/components/driver/campaign-photos"
import { SignatureWorkspace } from "@/components/documents/signature-workspace"
import { TripLogger } from "@/components/driver/trip-logger"
import { PolicyAcceptance } from "@/components/portal/policy-acceptance"
import { SparkWorkspace } from "@/components/spark/spark-workspace"
import { SupportCenter } from "@/components/portal/support-center"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { getDriverTrips, getTrackableCampaigns } from "@/lib/campaign-tracking"
import { getCampaignPhotos, getDriverCampaigns, type CampaignPhoto } from "@/lib/campaigns"
import { getPolicyStatus, getTicketsForReporter, getTicketMessages, type TicketMessage } from "@/lib/compliance-data"
import { TICKET_CATEGORIES } from "@/lib/policies"
import { listRecipientEnvelopes } from "@/lib/signature-documents"
import { getMemberSparkSummary } from "@/lib/spark"

export const dynamic = "force-dynamic"

export default async function DriverPage() {
  const user = await requireRole(["driver"], "/driver")
  const [envelopes, campaigns, trips, myCampaigns, policyStatus, tickets, spark] = await Promise.all([
    listRecipientEnvelopes(user.userId, user.email),
    getTrackableCampaigns(),
    getDriverTrips(user.userId),
    getDriverCampaigns(user.userId),
    getPolicyStatus(user.userId, "driver"),
    getTicketsForReporter(user.userId),
    getMemberSparkSummary(user),
  ])

  // Load the message thread for each of the driver's tickets.
  const messagesByTicket: Record<string, TicketMessage[]> = {}
  await Promise.all(
    tickets.map(async (t) => {
      messagesByTicket[t.id] = await getTicketMessages(t.id)
    }),
  )

  // Load photos for each assigned campaign so the driver sees their own gallery.
  const photosByProject: Record<string, CampaignPhoto[]> = {}
  await Promise.all(
    myCampaigns.map(async (c) => {
      photosByProject[c.id] = await getCampaignPhotos(c.id)
    }),
  )
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Private driver workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Driver workspace</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Log your campaign miles, review agreements, and track signature status. Client pricing, company margins, and
            internal legal notes are not available here.
          </p>
        </header>

        {!policyStatus.allAccepted && (
          <section className="mb-14">
            <h2 className="sr-only">Required agreements</h2>
            <PolicyAcceptance audience="driver" items={policyStatus.items} allAccepted={policyStatus.allAccepted} />
          </section>
        )}

        <section className="mb-14">
          <h2 className="mb-6 font-serif text-2xl font-black">Rewards &amp; goals</h2>
          <SparkWorkspace summary={spark} />
        </section>

        <section className="mb-14 border-t border-border pt-10">
          <h2 className="sr-only">Campaign trip tracking</h2>
          <TripLogger campaigns={campaigns} trips={trips} />
        </section>

        <section className="mb-14 border-t border-border pt-10">
          <h2 className="mb-2 font-serif text-2xl font-black">Campaign photos</h2>
          <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">
            Upload photos of your wrapped vehicle for the campaigns you&apos;re assigned to. These go straight to the
            client&apos;s dashboard as proof the campaign is live.
          </p>
          <DriverCampaignPhotos campaigns={myCampaigns} photosByProject={photosByProject} />
        </section>

        <section className="mb-14 border-t border-border pt-10">
          <h2 className="mb-6 font-serif text-2xl font-black">Your driver documents</h2>
          <SignatureWorkspace envelopes={envelopes} audience="driver" />
        </section>

        {policyStatus.allAccepted && (
          <section className="mb-14">
            <h2 className="sr-only">Your agreements</h2>
            <PolicyAcceptance audience="driver" items={policyStatus.items} allAccepted />
          </section>
        )}

        <section className="border-t border-border pt-10">
          <h2 className="sr-only">Support and issues</h2>
          <SupportCenter
            audience="driver"
            categories={TICKET_CATEGORIES.driver}
            tickets={tickets}
            messagesByTicket={messagesByTicket}
          />
        </section>
      </main>
    </div>
  )
}
