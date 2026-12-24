import { notFound } from "next/navigation"
import { getSessionByShareToken, getSessionPings } from "@/lib/driver-tracking-data"

export const dynamic = "force-dynamic"

function firstName(full: string | null): string {
  if (!full) return "Your driver"
  return full.trim().split(/\s+/)[0] || "Your driver"
}

function formatClock(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

function duration(startIso: string, endIso: string | null) {
  const start = new Date(startIso).getTime()
  const end = endIso ? new Date(endIso).getTime() : Date.now()
  const mins = Math.max(0, Math.round((end - start) / 60000))
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default async function ClientTrackPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const session = await getSessionByShareToken(token)
  if (!session) notFound()

  const pings = await getSessionPings(session.id, 200)
  const isLive = session.status === "active"

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <header className="border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">
            ThinkEasy Agency · Campaign tracking
          </p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black">
            {session.campaignLabel ?? "Your campaign route"}
          </h1>
          <div className="mt-4 flex items-center gap-2">
            {isLive ? (
              <span className="relative flex size-3">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex size-3 rounded-full bg-accent" />
              </span>
            ) : (
              <span className="inline-flex size-3 rounded-full bg-muted-foreground/50" />
            )}
            <span className="text-sm font-semibold">
              {isLive ? "On the road now" : "Route complete"} · {firstName(session.driverName)}
            </span>
          </div>
        </header>

        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Started</dt>
            <dd className="mt-1 text-sm font-bold">{formatClock(session.startedAt)}</dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">On road</dt>
            <dd className="mt-1 text-sm font-bold">{duration(session.startedAt, session.endedAt)}</dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Distance</dt>
            <dd className="mt-1 text-sm font-bold tabular-nums">{session.distanceKm.toFixed(1)} km</dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Check-ins</dt>
            <dd className="mt-1 text-sm font-bold tabular-nums">{session.pingCount}</dd>
          </div>
        </dl>

        <section className="mt-8 rounded-xl border border-border bg-card p-6">
          <h2 className="font-serif text-xl font-black">Areas covered</h2>
          {session.areas.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Coverage will appear here as the route progresses.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {session.areas.map((a) => (
                <span
                  key={a}
                  className="rounded-full border border-border bg-background px-3 py-1 font-mono text-xs text-muted-foreground"
                >
                  {a}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-6">
          <h2 className="font-serif text-xl font-black">Recent check-ins</h2>
          {pings.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No check-ins recorded yet.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {pings
                .slice(-12)
                .reverse()
                .map((p) => (
                  <li key={p.id} className="flex items-center justify-between border-b border-border/60 pb-2 text-sm">
                    <span className="font-mono text-xs text-muted-foreground">
                      {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(p.recordedAt).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          This private link shows live coverage for your campaign only. Location is shared solely while your driver is
          on an active route.
        </p>
      </main>
    </div>
  )
}
