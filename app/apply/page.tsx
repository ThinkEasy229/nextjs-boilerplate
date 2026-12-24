import type { Metadata } from "next"
import { CheckCircle2 } from "lucide-react"
import { redirect } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { ApplicationForm } from "@/components/apply/application-form"
import { ApplyAuthGate } from "@/components/apply/apply-auth-gate"
import { DocumentManager } from "@/components/apply/document-manager"
import { getSessionUser } from "@/lib/auth"
import { getOrCreateMyDraft, listDocumentsForApplication } from "@/lib/data"
import { getOpeningBySlug } from "@/lib/openings"

export const metadata: Metadata = {
  title: "Apply — Now Hiring Veterans",
  description:
    "Apply to Think Easy Agency for Brand Ambassador and in-house roles. Veterans encouraged to apply — priority review for veteran applicants.",
}

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; reset?: string }>
}) {
  const { role, reset } = await searchParams
  const job = getOpeningBySlug(role)
  const returnTo = job ? `/apply?role=${job.slug}` : "/apply"

  const user = await getSessionUser()

  // Signed-in users who aren't applicants can't fill out an application.
  if (user && user.role !== "applicant") {
    redirect("/denied")
  }

  const application = user ? await getOrCreateMyDraft(user) : null

  // Already submitted — send them to the read-only status view.
  if (application && application.status !== "draft") {
    redirect("/dashboard")
  }

  const documents = application ? await listDocumentsForApplication(application.id) : []

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {reset ? (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Your previous application was cleared. Choose the correct position below and start fresh.
          </div>
        ) : null}
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">
            {job ? "Now hiring · nationwide" : "Now recruiting · North Florida + South Georgia"}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            {job
              ? user
                ? `Apply for ${job.title}`
                : `Apply for the ${job.title} role`
              : user
                ? "Tell us about you and your vehicle"
                : "Apply to drive with Think Easy Agency"}
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            {job ? (
              <>
                Complete the sections below and attach your resume. Fields marked with{" "}
                <span className="text-accent">*</span> are required to submit. After you submit, you can
                track your status from your dashboard.
              </>
            ) : user ? (
              <>
                Pick the position you&apos;re applying for, complete the sections below, and attach your
                vehicle photos and verification documents. Fields marked with{" "}
                <span className="text-accent">*</span> are required to submit. After you submit, track your
                approval status and campaign assignments from your dashboard.
              </>
            ) : (
              "Apply for campaign-based Brand Ambassador Driver opportunities across North Florida and South Georgia. Rideshare drivers are a plus, but not required. First, create an account or sign in so we can save your progress securely."
            )}
          </p>
        </div>

        {user && application ? (
          <div className="flex flex-col gap-6">
            <ApplicationForm application={application} job={job} />
            {job ? (
              <DocumentManager
                documents={documents}
                editable
                allowedTypes={["other"]}
                defaultType="other"
                description="Upload your resume (PDF). Add a cover letter, portfolio PDF, or reel link write-up as additional files if you like."
              />
            ) : (
              <DocumentManager documents={documents} editable />
            )}
          </div>
        ) : (
          <ApplyAuthGate returnTo={returnTo} roleLabel={job?.title} />
        )}
      </main>
    </div>
  )
}
