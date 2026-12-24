import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

import { SiteHeader } from "@/components/site-header"
import { ApplicationDetail } from "@/components/review/application-detail"
import { AssignForm } from "@/components/review/assign-form"
import { DeleteApplication } from "@/components/review/delete-application"
import { OnboardingSyncPanel } from "@/components/review/onboarding-sync-panel"
import { StatusForm } from "@/components/review/status-form"
import { StatusTimeline } from "@/components/status-timeline"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth"
import { canManageHr } from "@/lib/roles"
import {
  getApplicationForStaff,
  listDocumentsForApplication,
  listEvents,
} from "@/lib/data"
import { listRecruiters } from "@/lib/staff"

export const dynamic = "force-dynamic"

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["recruiter", "hr_admin"], "/recruiter")
  const { id } = await params

  const application = await getApplicationForStaff(user, id)
  if (!application) notFound()

  const [documents, events, recruiters] = await Promise.all([
    listDocumentsForApplication(application.id),
    listEvents(application.id),
    canManageHr(user.role) ? listRecruiters() : Promise.resolve([]),
  ])

  const backHref = canManageHr(user.role) ? "/hr" : "/recruiter"

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          href={backHref}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to queue
        </Link>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="py-6">
                <ApplicationDetail application={application} documents={documents} />
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Record decision</CardTitle>
              </CardHeader>
              <CardContent>
                <StatusForm applicationId={application.id} currentStatus={application.status} />
              </CardContent>
            </Card>

            {canManageHr(user.role) && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Assignment</CardTitle>
                </CardHeader>
                <CardContent>
                  <AssignForm
                    applicationId={application.id}
                    recruiters={recruiters}
                    currentRecruiterId={application.assigned_recruiter_id}
                  />
                </CardContent>
              </Card>
            )}

            {canManageHr(user.role) && application.status === "approved" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Onboarding</CardTitle>
                </CardHeader>
                <CardContent>
                  <OnboardingSyncPanel
                    applicationId={application.id}
                    employeeId={application.bamboohr_employee_id}
                    syncedAt={application.bamboohr_synced_at}
                    syncError={application.bamboohr_sync_error}
                  />
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <StatusTimeline events={events} />
              </CardContent>
            </Card>

            <Card className="border-destructive/30">
              <CardHeader>
                <CardTitle className="text-base">Danger zone</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-start gap-3">
                <p className="text-sm text-muted-foreground text-pretty">
                  Delete this application if it was filed for the wrong position. The applicant can then submit a
                  correct one.
                </p>
                <DeleteApplication
                  applicationId={application.id}
                  applicantName={application.full_name}
                  redirectTo={backHref}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
