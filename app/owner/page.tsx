import { SignatureWorkspace } from "@/components/documents/signature-workspace"
import { OwnerConsole } from "@/components/owner/owner-console"
import { GrowthHub } from "@/components/owner/growth-hub"
import { SparkAdmin } from "@/components/owner/spark-admin"
import { RoleManager } from "@/components/hr/role-manager"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { getOwnerRevenueSummary } from "@/lib/client-revenue"
import { listEmployees, type Employee } from "@/lib/employees-data"
import { getEnterpriseOutreachData } from "@/lib/enterprise-outreach"
import { listDocumentTemplates, listManagedEnvelopes } from "@/lib/signature-documents"
import { getSparkAdminData } from "@/lib/spark"
import { listDirectoryUsers } from "@/lib/staff"

export const dynamic = "force-dynamic"

export default async function OwnerPage() {
  // Owner ONLY — HR admins are intentionally excluded from this area.
  const owner = await requireRole(["owner"], "/owner")

  let employees: Employee[] = []
  try {
    employees = await listEmployees()
  } catch {
    employees = []
  }

  const [directoryUsers, revenueData, outreach, clientDocuments, driverDocuments, clientTemplates, driverTemplates, sparkAdmin] =
    await Promise.all([
      listDirectoryUsers(),
      getOwnerRevenueSummary(),
      getEnterpriseOutreachData(),
      listManagedEnvelopes("client"),
      listManagedEnvelopes("driver"),
      listDocumentTemplates("client"),
      listDocumentTemplates("driver"),
      getSparkAdminData(),
    ])
  const revenue = {
    paidRevenue: revenueData.payments.filter((payment) => payment.status === "paid").reduce((sum, payment) => sum + payment.amount_cents, 0),
    activeRetainers: revenueData.subscriptions.filter((subscription) => ["active", "trialing"].includes(subscription.status)).length,
    clientCount: revenueData.clients.length,
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Owner console</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Owner control center
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            Owner-only tools that sit above HR: campaign operations, company-wide compensation, and role &amp; access
            management.
          </p>
        </div>

        <OwnerConsole
          employees={employees}
          revenue={revenue}
          outreach={outreach}
          documentsSlot={<div className="flex flex-col gap-10"><SignatureWorkspace manager audience="client" envelopes={clientDocuments} templates={clientTemplates} /><SignatureWorkspace manager audience="driver" envelopes={driverDocuments} templates={driverTemplates} /></div>}
          roleSlot={<RoleManager users={directoryUsers} currentUserId={owner.userId} />}
          sparkSlot={<SparkAdmin data={sparkAdmin} />}
          growthSlot={<GrowthHub />}
        />
      </main>
    </div>
  )
}
