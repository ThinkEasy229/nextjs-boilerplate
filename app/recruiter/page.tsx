import { SiteHeader } from "@/components/site-header"
import { ApplicationsTable } from "@/components/review/applications-table"
import { Card, CardContent } from "@/components/ui/card"
import { requireRole } from "@/lib/auth"
import { canManageHr } from "@/lib/roles"
import { listAllApplications, listAssignedApplications } from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function RecruiterPage() {
  const user = await requireRole(["recruiter", "hr_admin"], "/recruiter")

  // Recruiters see only applications assigned to them. HR admins and the Owner
  // reviewing the queue see every non-draft application.
  const applications =
    canManageHr(user.role)
      ? (await listAllApplications()).filter((a) => a.status !== "draft")
      : await listAssignedApplications(user)

  const active = applications.filter((a) => a.status === "submitted" || a.status === "under_review")
  const decided = applications.filter((a) => a.status === "approved" || a.status === "rejected")

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Recruiter</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Review queue
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            {user.role === "recruiter"
              ? "Applications assigned to you for review."
              : "All submitted applications across the team."}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Awaiting review" value={active.length} accent />
          <StatCard label="Decided" value={decided.length} />
          <StatCard label="Total" value={applications.length} />
        </div>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Needs review</h2>
          <ApplicationsTable
            applications={active}
            emptyMessage={
              user.role === "recruiter"
                ? "No applications are currently assigned to you."
                : "No applications are waiting for review."
            }
          />
        </section>

        {decided.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Decided</h2>
            <ApplicationsTable applications={decided} />
          </section>
        )}
      </main>
    </div>
  )
}

function StatCard({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <Card className={accent ? "border-accent/40 bg-accent/5" : undefined}>
      <CardContent className="py-5">
        <div className="text-2xl font-semibold tabular-nums text-foreground">{value}</div>
        <div className="mt-1 text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  )
}
