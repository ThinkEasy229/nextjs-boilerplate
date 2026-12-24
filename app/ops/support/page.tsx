import { SupportConsole } from "@/components/ops/support-console"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { getAllTickets, getTicketMessages, type TicketMessage } from "@/lib/compliance-data"

export const dynamic = "force-dynamic"

export default async function OpsSupportPage() {
  await requireRole(["manager", "recruiter", "hr_admin"], "/ops/support")
  const tickets = await getAllTickets()

  const messagesByTicket: Record<string, TicketMessage[]> = {}
  await Promise.all(
    tickets.map(async (t) => {
      messagesByTicket[t.id] = await getTicketMessages(t.id)
    }),
  )

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="mb-8 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ops workspace</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">Support &amp; disputes</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Every issue raised by drivers and clients lands here with a full message history. Reply, update status, and
            resolve concerns early — this is your paper trail for preventing disputes.
          </p>
        </header>

        <SupportConsole tickets={tickets} messagesByTicket={messagesByTicket} />
      </main>
    </div>
  )
}
