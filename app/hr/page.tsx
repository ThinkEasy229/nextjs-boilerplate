import { HrPortal, type HrDashboardStats } from "@/components/hr/hr-portal"
import { RoleManager } from "@/components/hr/role-manager"
import { ApplicationsTable } from "@/components/review/applications-table"
import { SiteHeader } from "@/components/site-header"
import { requireRole } from "@/lib/auth"
import { listAllApplications } from "@/lib/data"
import { type Employee, type TimeOffRequest, listEmployees, listTimeOffRequests } from "@/lib/employees-data"
import { listCompanyDocuments, listOnboardingTasks } from "@/lib/hr-data"
import { type LoginKey, listLoginKeys } from "@/lib/login-keys"
import { listDocumentTemplates, listManagedEnvelopes } from "@/lib/signature-documents"
import { listDirectoryUsers, resolveUserNames } from "@/lib/staff"

export const dynamic = "force-dynamic"

async function safeEmployees(): Promise<{ data: Employee[]; error: string | null }> {
  try {
    return { data: await listEmployees(), error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : "Could not load employees." }
  }
}

async function safeTimeOff(): Promise<{ data: TimeOffRequest[]; error: string | null }> {
  try {
    return { data: await listTimeOffRequests(), error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : "Could not load time-off requests." }
  }
}

async function safeLoginKeys(): Promise<LoginKey[]> {
  try {
    return await listLoginKeys()
  } catch {
    return []
  }
}

export default async function HrAdminPage() {
  const admin = await requireRole(["hr_admin"], "/hr")

  const [directoryUsers, applications, employees, timeOff, documents, tasks, loginKeys, signatures, templates] = await Promise.all([
    listDirectoryUsers(),
    listAllApplications(),
    safeEmployees(),
    safeTimeOff(),
    listCompanyDocuments(),
    listOnboardingTasks(),
    safeLoginKeys(),
    listManagedEnvelopes("driver"),
    listDocumentTemplates("driver"),
  ])

  const recruiterIds = applications
    .map((a) => a.assigned_recruiter_id)
    .filter((id): id is string => Boolean(id))
  const recruiterNames = await resolveUserNames(recruiterIds)

  const visible = applications.filter((a) => a.status !== "draft")
  const openApplications = applications.filter(
    (a) => a.status === "submitted" || a.status === "under_review",
  ).length

  const pendingTimeOff = timeOff.data.filter((r) => {
    const s = r.status.toLowerCase()
    return s === "requested" || s === "pending"
  }).length

  const onboardingIncomplete = tasks.filter((t) => !t.is_complete).length

  const stats: HrDashboardStats = {
    headcount: employees.data.length,
    pendingTimeOff,
    openApplications,
    documents: documents.length,
    onboardingIncomplete,
    onboardingTotal: tasks.length,
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">HR portal</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            People operations
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            Your team directory, time-off approvals, hiring pipeline, company documents, and onboarding — all in one
            place, running securely in your own database.
          </p>
        </div>

        <HrPortal
          stats={stats}
          employees={employees.data}
          employeesError={employees.error}
          timeOff={timeOff.data}
          timeOffError={timeOff.error}
          documents={documents}
          signatures={signatures}
          templates={templates}
          tasks={tasks}
          loginKeys={loginKeys}
          isOwner={admin.role === "owner"}
          applicantsSlot={
            <ApplicationsTable
              applications={visible}
              recruiterNames={recruiterNames}
              showRecruiter
              emptyMessage="No applications have been submitted yet."
            />
          }
          roleSlot={<RoleManager users={directoryUsers} currentUserId={admin.userId} />}
        />
      </main>
    </div>
  )
}
