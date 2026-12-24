import { Megaphone, PaintBucket } from "lucide-react"

import { BillboardSubmissionCard } from "@/components/design/billboard-submission-card"
import { WrapSubmissionCard } from "@/components/design/wrap-submission-card"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent } from "@/components/ui/card"
import { requireRole } from "@/lib/auth"
import { getBillboardRenderSignedUrl, listBillboardSubmissions } from "@/lib/billboard-data"
import { WRAP_STATUS_LABELS, type WrapSubmissionStatus } from "@/lib/types"
import { getRenderSignedUrl, listWrapSubmissions } from "@/lib/wrap-data"

export const dynamic = "force-dynamic"

export default async function DesignDashboardPage() {
  await requireRole(["design", "hr_admin"], "/design")

  const [submissions, billboardSubmissions] = await Promise.all([
    listWrapSubmissions(),
    listBillboardSubmissions(),
  ])

  // Sign each render URL server-side so private objects never leak a public URL.
  // Sign every stored camera angle so the team can inspect the whole vehicle;
  // fall back to the single legacy render_path for older submissions.
  const rendered = await Promise.all(
    submissions.map(async (s) => {
      const stored =
        s.render_paths && s.render_paths.length > 0
          ? s.render_paths
          : s.render_path
            ? [{ side: "driver", path: s.render_path }]
            : []
      const views = (
        await Promise.all(
          stored.map(async (v) => {
            const url = await getRenderSignedUrl(v.path)
            return url ? { side: v.side, url } : null
          }),
        )
      ).filter((v): v is { side: string; url: string } => v !== null)
      return {
        submission: s,
        renderUrl: views.find((v) => v.side === "driver")?.url ?? views[0]?.url ?? null,
        renderViews: views,
      }
    }),
  )

  const billboardsRendered = await Promise.all(
    billboardSubmissions.map(async (s) => ({
      submission: s,
      renderUrl: await getBillboardRenderSignedUrl(s.render_path),
    })),
  )

  const counts = submissions.reduce<Record<string, number>>((acc, s) => {
    acc[s.status] = (acc[s.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Design &amp; Wrap</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Production queue
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            Every wrap and billboard designed in the labs, with its photorealistic render and full
            production spec, ready for the design and wrap team to build.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(["submitted", "in_production", "completed", "archived"] as WrapSubmissionStatus[]).map((s) => (
            <StatCard key={s} label={WRAP_STATUS_LABELS[s]} value={counts[s] ?? 0} />
          ))}
          <StatCard label="Total" value={submissions.length} accent />
        </div>

        <section className="mt-8 flex flex-col gap-5">
          {rendered.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-accent-foreground">
                  <PaintBucket className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">No submissions yet</h2>
                  <p className="mt-1 text-muted-foreground text-pretty">
                    Wraps submitted from the studio will appear here for production.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            rendered.map(({ submission, renderUrl, renderViews }) => (
              <WrapSubmissionCard
                key={submission.id}
                submission={submission}
                renderUrl={renderUrl}
                renderViews={renderViews}
              />
            ))
          )}
        </section>

        {/* Billboard queue */}
        <div className="mt-14 mb-6 border-t border-border pt-10">
          <p className="text-sm font-medium text-accent">Billboard Lab</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground text-balance">
            Billboard mockup queue
          </h2>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            Out-of-home placements requested from the Billboard Lab, each with its photorealistic mockup, location
            spec, and creative brief — ready to design, print, and book.
          </p>
        </div>

        <section className="flex flex-col gap-5">
          {billboardsRendered.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-accent-foreground">
                  <Megaphone className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">No billboard requests yet</h3>
                  <p className="mt-1 text-muted-foreground text-pretty">
                    Billboards designed in the Billboard Lab will appear here for production.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            billboardsRendered.map(({ submission, renderUrl }) => (
              <BillboardSubmissionCard key={submission.id} submission={submission} renderUrl={renderUrl} />
            ))
          )}
        </section>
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
