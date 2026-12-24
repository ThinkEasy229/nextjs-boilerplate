import { CheckCircle2, ImageIcon, MapPin, Palette, Route } from "lucide-react"
import type { CampaignDetail, CampaignPhoto } from "@/lib/campaign-types"

const numberFmt = new Intl.NumberFormat("en-US")

function formatDate(value: string | null): string | null {
  if (!value) return null
  return new Date(value + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function DetailItem({ label, value }: { label: string; value: string | null }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  )
}

/**
 * Client-facing view of a campaign's operational file: live status, package,
 * wrap specs, markets/mileage, and the completed-wrap photo gallery.
 */
export function ClientCampaignDetailPanel({
  campaigns,
  photosByProject,
}: {
  campaigns: CampaignDetail[]
  photosByProject: Record<string, CampaignPhoto[]>
}) {
  if (campaigns.length === 0) return null

  return (
    <div className="flex flex-col gap-6">
      {campaigns.map((c) => {
        const photos = photosByProject[c.id] ?? []
        const goLive = formatDate(c.goLiveDate)
        const install = formatDate(c.installDate)
        return (
          <article key={c.id} className="border border-border bg-card">
            <div className="flex flex-col gap-3 border-b border-border p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-serif text-2xl font-black">{c.name}</h3>
                {c.packageTier ? <p className="mt-1 text-sm text-muted-foreground">{c.packageTier}</p> : null}
              </div>
              {c.isLive ? (
                <span className="flex w-fit items-center gap-2 bg-accent/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-accent">
                  <span className="size-2 animate-pulse rounded-full bg-accent" /> Campaign live
                </span>
              ) : (
                <span className="flex w-fit items-center gap-2 bg-muted px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground capitalize">
                  {c.status}
                </span>
              )}
            </div>

            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem label="Package" value={c.packageTier} />
              <DetailItem label="Add-ons" value={c.addOns.length ? c.addOns.join(", ") : null} />
              <DetailItem label="Markets" value={c.markets.length ? c.markets.join(", ") : null} />
              <DetailItem
                label="Monthly mileage goal"
                value={c.monthlyMileageGoal ? `${numberFmt.format(c.monthlyMileageGoal)} mi` : null}
              />
              <DetailItem label="Wrap type" value={c.wrapType} />
              <DetailItem label="Coverage" value={c.wrapCoverage} />
              <DetailItem label="Install date" value={install} />
              <DetailItem label="Go-live date" value={goLive} />
            </div>

            {photos.length > 0 ? (
              <div className="border-t border-border p-6">
                <div className="mb-4 flex items-center gap-2">
                  <ImageIcon className="size-4 text-accent" />
                  <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Completed wrap photos</p>
                </div>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {photos.map((p) => (
                    <li key={p.id} className="overflow-hidden border border-border bg-background">
                      {p.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.url || "/placeholder.svg"}
                          alt={p.caption ?? `${c.name} campaign photo`}
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <div className="flex aspect-square items-center justify-center text-xs text-muted-foreground">
                          Unavailable
                        </div>
                      )}
                      {p.caption ? (
                        <p className="truncate p-2 text-xs text-muted-foreground">{p.caption}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}
