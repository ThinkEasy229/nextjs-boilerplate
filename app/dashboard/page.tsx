import { ArrowRight, CheckCircle2, ClipboardList } from "lucide-react"
import Link from "next/link"
import { DocumentManager } from "@/components/apply/document-manager"
import { ResetApplication } from "@/components/apply/reset-application"
import { SiteHeader } from "@/components/site-header"
import { StatusBadge } from "@/components/status-badge"
import { StatusTimeline } from "@/components/status-timeline"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth"
import { getMyApplication, listDocumentsForApplication, listEvents } from "@/lib/data"
import { STATUS_LABELS } from "@/lib/types"

export default async function DashboardPage() {
  const user = await requireRole(["applicant"], "/dashboard")
  const application = await getMyApplication(user)

  if (!application) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <Card className="text-center">
            <CardContent className="flex flex-col items-center gap-4 py-16">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-accent-foreground">
                <ClipboardList className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">No application yet</h1>
                <p className="mt-1 text-muted-foreground text-pretty">
                  Start your application to join the Think Easy Brand Ambassador Network.
                </p>
              </div>
              <Button render={<Link href="/apply" />} nativeButton={false}>
                Start application <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const [documents, events] = await Promise.all([
    listDocumentsForApplication(application.id),
    listEvents(application.id),
  ])

  const isDraft = application.status === "draft"

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-accent">My application</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
              {application.full_name || "Driver application"}
            </h1>
          </div>
          <StatusBadge status={application.status} className="mt-2" />
        </div>

        {application.status === "approved" && (
          <Card className="mb-6 border-emerald-500/40 bg-emerald-500/10">
            <CardContent className="flex items-center gap-3 py-4">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <p className="text-sm font-medium text-foreground">
                Congratulations! You&apos;re an approved Brand Ambassador. The campaign team will reach out
                with your first assignment and next steps.
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            {isDraft ? (
              <Card className="border-accent/40 bg-accent/5">
                <CardHeader>
                  <CardTitle>Your application is a draft</CardTitle>
                  <CardDescription>Pick up right where you left off and submit when ready.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button render={<Link href="/apply" />} nativeButton={false}>
                    Resume application <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Application summary</CardTitle>
                  <CardDescription>Submitted details on file with the recruiting team.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <Detail label="Full name" value={application.full_name} />
                  <Detail label="Email" value={application.email} />
                  <Detail label="Phone" value={application.phone} />
                  <Detail label="Home market" value={application.home_market} />
                  <Detail
                    label="Vehicle"
                    value={[application.vehicle_year, application.vehicle_color, application.vehicle_type]
                      .filter(Boolean)
                      .join(" ") || null}
                  />
                  <Detail label="Vehicle condition" value={application.vehicle_condition} />
                  <Detail label="Weekly availability" value={application.weekly_availability} />
                  <Detail label="Event availability" value={application.event_availability ? "Yes" : "No"} />
                  <Detail label="Valid license" value={application.has_drivers_license ? "Yes" : "No"} />
                  <Detail label="Auto insurance" value={application.has_auto_insurance ? "Yes" : "No"} />
                  <Detail label="Comfortable on camera" value={application.comfortable_on_camera ? "Yes" : "No"} />
                  <Detail label="Preferred campaigns" value={application.campaign_categories} />
                </CardContent>
              </Card>
            )}

            <DocumentManager documents={documents} editable={isDraft} />
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
                <CardDescription>{STATUS_LABELS[application.status]}</CardDescription>
              </CardHeader>
              <CardContent>
                <StatusTimeline events={events} />
              </CardContent>
            </Card>

            {application.status !== "approved" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Applied for the wrong role?</CardTitle>
                  <CardDescription className="text-pretty">
                    Clear this application and start a new one for the correct position.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResetApplication currentPosition={application.position} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm text-foreground">{value || "—"}</dd>
    </div>
  )
}
