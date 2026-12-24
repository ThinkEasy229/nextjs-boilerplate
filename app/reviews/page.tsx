import { CheckCircle2, Clock, Star, XCircle } from "lucide-react"

import { ReviewRequestForm } from "@/components/reviews/review-request-form"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent } from "@/components/ui/card"
import { requireRole } from "@/lib/auth"
import { BUSINESS, googleReviewUrl } from "@/lib/business"
import { countReviewsSentSince, listReviewRequests } from "@/lib/review-data"

export const dynamic = "force-dynamic"

function statusMeta(status: string) {
  if (status === "sent") return { label: "Sent", Icon: CheckCircle2, cls: "text-emerald-600 dark:text-emerald-400" }
  if (status === "failed") return { label: "Failed", Icon: XCircle, cls: "text-destructive" }
  return { label: "Queued", Icon: Clock, cls: "text-muted-foreground" }
}

export default async function ReviewsPage() {
  await requireRole(["hr_admin", "manager", "recruiter", "design"], "/reviews")

  const [requests, sent30] = await Promise.all([listReviewRequests(100), countReviewsSentSince(30)])
  const reviewUrl = googleReviewUrl()
  const hasPlaceId = Boolean(BUSINESS.googlePlaceId)

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Reputation</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Request Google reviews
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            After a finished job, text the customer a one-tap link to leave a Google review. Reviews are the
            single biggest driver of local search ranking and new-customer trust.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-3 py-5">
              <div className="grid size-11 place-items-center rounded-full bg-accent/15 text-accent-foreground">
                <Star className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-foreground">{sent30}</p>
                <p className="text-sm text-muted-foreground">Requests sent (30 days)</p>
              </div>
            </CardContent>
          </Card>
          <Card className="sm:col-span-2">
            <CardContent className="py-5">
              <p className="text-sm font-medium text-foreground">Your review link</p>
              <a
                href={reviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block truncate text-sm text-primary underline underline-offset-2"
              >
                {reviewUrl}
              </a>
              {!hasPlaceId ? (
                <p className="mt-2 text-xs text-muted-foreground text-pretty">
                  Tip: add your Google Place ID in <code className="font-mono">lib/business.ts</code> for a
                  direct-to-star-rating link. Until then, this opens a Google Maps search for your business.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <Card>
            <CardContent className="py-6">
              <h2 className="text-lg font-semibold text-foreground">Send a review request</h2>
              <p className="mb-4 mt-1 text-sm text-muted-foreground text-pretty">
                Enter the customer&apos;s name and mobile number. We&apos;ll text them a friendly message with your
                review link.
              </p>
              <ReviewRequestForm />
            </CardContent>
          </Card>
        </div>

        <div className="mt-10">
          <h2 className="mb-3 text-lg font-semibold text-foreground">Recent requests</h2>
          {requests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No review requests sent yet. Send your first one above.
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Customer</th>
                    <th className="px-4 py-2.5 font-medium">Phone</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Sent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {requests.map((r) => {
                    const { label, Icon, cls } = statusMeta(r.sms_status)
                    return (
                      <tr key={r.id}>
                        <td className="px-4 py-2.5 font-medium text-foreground">{r.customer_name}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{r.phone}</td>
                        <td className="px-4 py-2.5">
                          <span className={`inline-flex items-center gap-1.5 ${cls}`}>
                            <Icon className="size-4" aria-hidden="true" />
                            {label}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
