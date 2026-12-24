import { ArrowUpRight, CheckCircle2, CreditCard, FileText, FolderKanban, MapPinned, ReceiptText } from "lucide-react"
import Link from "next/link"
import { openBillingPortal } from "@/app/revenue-actions"
import { ClientCampaignDetailPanel } from "@/components/client/campaign-detail-panel"
import { CampaignTrackingPanel } from "@/components/client/campaign-tracking-panel"
import { SignatureWorkspace } from "@/components/documents/signature-workspace"
import { PolicyAcceptance } from "@/components/portal/policy-acceptance"
import { SupportCenter } from "@/components/portal/support-center"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth"
import { getClientCampaignTracking } from "@/lib/campaign-tracking"
import { getCampaign, getCampaignPhotos, type CampaignDetail, type CampaignPhoto } from "@/lib/campaigns"
import { getClientWorkspace } from "@/lib/client-revenue"
import { getPolicyStatus, getTicketsForReporter, getTicketMessages, type TicketMessage } from "@/lib/compliance-data"
import { TICKET_CATEGORIES } from "@/lib/policies"
import { formatMoney } from "@/lib/revenue-offers"
import { listRecipientEnvelopes } from "@/lib/signature-documents"

export const dynamic = "force-dynamic"

export default async function ClientPortalPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const user = await requireRole(["client"], "/client")
  const workspace = await getClientWorkspace(user)
  const [contracts, tracking, policyStatus, tickets] = await Promise.all([
    listRecipientEnvelopes(user.userId, user.email),
    getClientCampaignTracking(workspace.client.id),
    getPolicyStatus(user.userId, "client"),
    getTicketsForReporter(user.userId),
  ])

  // Load the message thread for each of the client's tickets.
  const messagesByTicket: Record<string, TicketMessage[]> = {}
  await Promise.all(
    tickets.map(async (t) => {
      messagesByTicket[t.id] = await getTicketMessages(t.id)
    }),
  )

  // Enrich the client's projects with full campaign detail + completion photos.
  const campaignDetails: CampaignDetail[] = []
  const campaignPhotos: Record<string, CampaignPhoto[]> = {}
  await Promise.all(
    workspace.projects.map(async (project) => {
      const [detail, photos] = await Promise.all([getCampaign(project.id), getCampaignPhotos(project.id)])
      if (detail) {
        campaignDetails.push(detail)
        campaignPhotos[detail.id] = photos
      }
    }),
  )

  const params = await searchParams
  const paidTotal = workspace.payments.filter((payment) => payment.status === "paid").reduce((sum, payment) => sum + payment.amount_cents, 0)
  const activeSubscriptions = workspace.subscriptions.filter((subscription) => ["active", "trialing"].includes(subscription.status))
  const availableCredit = workspace.credits.filter((credit) => credit.status === "available" && new Date(credit.expires_at) > new Date()).reduce((sum, credit) => sum + credit.amount_cents, 0)

  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    {params.checkout === "success" && <div className="mb-6 flex gap-3 border border-accent/40 bg-accent/10 p-4 text-sm"><CheckCircle2 className="size-5 shrink-0 text-accent" /><div><p className="font-semibold">Payment received by Stripe.</p><p className="mt-1 text-muted-foreground">Your receipt and account details will appear after secure payment confirmation.</p></div></div>}
    <div className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Secure client workspace</p><h1 className="mt-2 text-balance font-serif text-4xl font-black">Welcome, {workspace.client.name || user.fullName || "client"}.</h1><p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">Track projects, payments, consultation credit, and ongoing services from one protected portal.</p></div><div className="flex flex-wrap gap-3"><form action={openBillingPortal}><Button type="submit" variant="outline"><CreditCard />Manage billing</Button></form><Button render={<Link href="/consultation" />} nativeButton={false}>Add a service<ArrowUpRight data-icon="inline-end" /></Button></div></div>
    {!policyStatus.allAccepted && <section className="pt-8"><PolicyAcceptance audience="client" items={policyStatus.items} allAccepted={policyStatus.allAccepted} /></section>}
    <div className="grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4"><Stat icon={FolderKanban} label="Active projects" value={String(workspace.projects.filter((p) => !["complete", "paused"].includes(p.status)).length)} /><Stat icon={ReceiptText} label="Payments recorded" value={formatMoney(paidTotal)} /><Stat icon={CreditCard} label="Active retainers" value={String(activeSubscriptions.length)} /><Stat icon={FileText} label="Available project credit" value={formatMoney(availableCredit)} accent /></div>
    {campaignDetails.length > 0 && <section className="pb-8"><div className="mb-4 flex items-center gap-2"><FolderKanban className="size-5 text-accent" /><h2 className="font-serif text-2xl font-black">Your campaigns</h2></div><p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">Package, wrap details, markets, and live status — plus photos of your wrapped vehicles once they hit the road.</p><ClientCampaignDetailPanel campaigns={campaignDetails} photosByProject={campaignPhotos} /></section>}
    <section className="pb-8"><div className="mb-4 flex items-center gap-2"><MapPinned className="size-5 text-accent" /><h2 className="font-serif text-2xl font-black">Campaign tracking</h2></div><p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">Live mileage, road time, and estimated impressions reported by your campaign driver.</p><CampaignTrackingPanel campaigns={tracking} /></section>
    <div className="pb-8"><SignatureWorkspace envelopes={contracts} audience="client" /></div>
    <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]"><section><h2 className="mb-4 font-serif text-2xl font-black">Projects</h2><div className="flex flex-col gap-4">{workspace.projects.length ? workspace.projects.map((project) => <Card key={project.id}><CardHeader className="flex-row items-start justify-between gap-4"><div><CardTitle>{project.name}</CardTitle><p className="mt-2 text-sm text-muted-foreground">{project.description || "Project scope is being prepared."}</p></div><Badge variant="outline" className="capitalize">{project.status.replace("_", " ")}</Badge></CardHeader><CardContent><div className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Investment</p><p className="mt-1 font-semibold">{formatMoney(project.total_cents)}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Target</p><p className="mt-1 font-semibold">{project.target_date ? new Date(project.target_date).toLocaleDateString() : "To be scheduled"}</p></div></div></CardContent></Card>) : <Empty title="No active projects yet" text="Book a consultation or accept a proposal to start your workspace." />}</div></section>
    <aside className="flex flex-col gap-6"><section><h2 className="mb-4 font-serif text-2xl font-black">Recent payments</h2><Card><CardContent className="py-2">{workspace.payments.length ? <ul className="divide-y divide-border">{workspace.payments.slice(0, 6).map((payment) => <li key={payment.id} className="flex items-center justify-between gap-3 py-4"><div><p className="text-sm font-semibold">{payment.description || "Think Easy service"}</p><p className="text-xs text-muted-foreground">{new Date(payment.created_at).toLocaleDateString()}</p></div><div className="text-right"><p className="font-semibold">{formatMoney(payment.amount_cents)}</p><p className="text-xs capitalize text-muted-foreground">{payment.status}</p></div></li>)}</ul> : <p className="py-6 text-sm text-muted-foreground">No payment history yet.</p>}</CardContent></Card></section></aside></div>
    {policyStatus.allAccepted && <section className="pt-10"><PolicyAcceptance audience="client" items={policyStatus.items} allAccepted /></section>}
    <section className="border-t border-border pt-10 mt-10"><SupportCenter audience="client" categories={TICKET_CATEGORIES.client} tickets={tickets} messagesByTicket={messagesByTicket} /></section>
  </main></div>
}

function Stat({ icon: Icon, label, value, accent }: { icon: typeof CreditCard; label: string; value: string; accent?: boolean }) { return <Card className={accent ? "border-accent/50 bg-accent/5" : undefined}><CardContent className="flex items-center gap-4 py-5"><div className="grid size-10 place-items-center bg-secondary"><Icon className="size-5 text-accent" /></div><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 text-xl font-black">{value}</p></div></CardContent></Card> }
function Empty({ title, text }: { title: string; text: string }) { return <Card><CardContent className="py-12 text-center"><p className="font-semibold">{title}</p><p className="mt-2 text-sm text-muted-foreground">{text}</p></CardContent></Card> }
