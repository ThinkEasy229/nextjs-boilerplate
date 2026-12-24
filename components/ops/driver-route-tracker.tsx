"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { startRoute, endRoute } from "@/app/ops/route/actions"
import type { RouteSession } from "@/lib/driver-tracking-data"
import { Check, Copy, MapPin, Navigation, Radio, Square } from "lucide-react"

type ActiveSession = {
  id: string
  shareToken: string
}

function formatClock(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

function formatDuration(startIso: string, endIso: string | null) {
  const start = new Date(startIso).getTime()
  const end = endIso ? new Date(endIso).getTime() : Date.now()
  const mins = Math.max(0, Math.round((end - start) / 60000))
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function DriverRouteTracker({
  initialActive,
  recentSessions,
  shareBaseUrl,
}: {
  initialActive: RouteSession | null
  recentSessions: RouteSession[]
  shareBaseUrl: string
}) {
  const [active, setActive] = useState<ActiveSession | null>(
    initialActive ? { id: initialActive.id, shareToken: initialActive.shareToken } : null,
  )
  const [consent, setConsent] = useState(false)
  const [campaignLabel, setCampaignLabel] = useState("")
  const [clientOrg, setClientOrg] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>(initialActive ? "Route active — sharing location." : "")
  const [copied, setCopied] = useState(false)
  const [pingCount, setPingCount] = useState(initialActive?.pingCount ?? 0)
  const watchIdRef = useRef<number | null>(null)

  const postPing = useCallback(
    async (sessionId: string, lat: number, lng: number, accuracy?: number) => {
      try {
        const res = await fetch("/api/tracking/ping", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, lat, lng, accuracy }),
        })
        if (res.ok) {
          setPingCount((c) => c + 1)
          setStatus(`Location shared at ${new Date().toLocaleTimeString()}`)
        }
      } catch {
        // Network blips are non-fatal; the next ping will resync.
      }
    },
    [],
  )

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
  }, [])

  const beginWatch = useCallback(
    (sessionId: string) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setStatus("This device does not support location sharing.")
        return
      }
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          void postPing(sessionId, pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy)
        },
        (geoErr) => {
          setStatus(`Location error: ${geoErr.message}`)
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 },
      )
    },
    [postPing],
  )

  // Resume watching if a route was already active on load.
  useEffect(() => {
    if (active) beginWatch(active.id)
    return () => stopWatch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleStart() {
    setError(null)
    if (!consent) {
      setError("Please check the consent box to start sharing your route.")
      return
    }
    setBusy(true)
    const getStart = () =>
      new Promise<GeolocationPosition | null>((resolve) => {
        if (typeof navigator === "undefined" || !navigator.geolocation) return resolve(null)
        navigator.geolocation.getCurrentPosition(
          (p) => resolve(p),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 15000 },
        )
      })
    const pos = await getStart()
    const result = await startRoute({
      consent,
      campaignLabel,
      clientOrg,
      startLat: pos?.coords.latitude,
      startLng: pos?.coords.longitude,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setActive({ id: result.sessionId, shareToken: result.shareToken })
    setPingCount(0)
    setStatus("Route started — sharing location.")
    beginWatch(result.sessionId)
  }

  async function handleEnd() {
    if (!active) return
    setBusy(true)
    stopWatch()
    const result = await endRoute(active.id)
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setActive(null)
    setStatus("Route ended. Thanks — location sharing has stopped.")
  }

  async function copyShareLink() {
    if (!active) return
    const url = `${shareBaseUrl}/track/${active.shareToken}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setStatus("Could not copy — link is shown below.")
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Driver control panel */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <Navigation className="size-5 text-accent" aria-hidden />
          <h2 className="font-serif text-2xl font-black">Your route</h2>
        </div>

        {!active ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Campaign (optional)
                </span>
                <input
                  value={campaignLabel}
                  onChange={(e) => setCampaignLabel(e.target.value)}
                  placeholder="e.g. Aflac Q3 Swarm"
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Client (optional)
                </span>
                <input
                  value={clientOrg}
                  onChange={(e) => setClientOrg(e.target.value)}
                  placeholder="e.g. Phoebe Putney"
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
                />
              </label>
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 size-4 accent-[var(--accent)]"
              />
              <span className="text-sm leading-relaxed text-muted-foreground">
                I understand my location is shared <strong className="text-foreground">only while a route is active</strong>,
                for verifying campaign coverage. It stops the moment I end the route, and is never tracked off-shift.
              </span>
            </label>

            <Button onClick={handleStart} disabled={busy || !consent} className="w-full gap-2">
              <Radio className="size-4" aria-hidden />
              {busy ? "Starting…" : "Start route"}
            </Button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3">
              <span className="relative flex size-3">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex size-3 rounded-full bg-accent" />
              </span>
              <span className="text-sm font-semibold">Route active — location sharing on</span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-border bg-background p-3">
                <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Pings sent</dt>
                <dd className="mt-1 text-2xl font-black tabular-nums">{pingCount}</dd>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Client link</dt>
                <dd className="mt-1">
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={copyShareLink} className="h-8 gap-1.5">
                      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>
                </dd>
              </div>
            </dl>

            <p className="break-all rounded-md border border-dashed border-border bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground">
              {shareBaseUrl}/track/{active.shareToken}
            </p>

            <Button onClick={handleEnd} disabled={busy} variant="destructive" className="w-full gap-2">
              <Square className="size-4" aria-hidden />
              {busy ? "Ending…" : "End route"}
            </Button>
          </div>
        )}

        {error ? <p className="mt-4 text-sm font-medium text-destructive">{error}</p> : null}
        {status ? <p className="mt-3 text-xs text-muted-foreground">{status}</p> : null}
      </section>

      {/* Staff overview of recent routes */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <MapPin className="size-5 text-accent" aria-hidden />
          <h2 className="font-serif text-2xl font-black">Recent routes</h2>
        </div>
        {recentSessions.length === 0 ? (
          <p className="mt-5 text-sm text-muted-foreground">No routes logged yet.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {recentSessions.map((s) => (
              <li key={s.id} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{s.driverName ?? "Driver"}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                      s.status === "active" ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {s.campaignLabel ?? "Unlabeled route"}
                  {s.clientOrg ? ` · ${s.clientOrg}` : ""}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>Started {formatClock(s.startedAt)}</span>
                  <span>Duration {formatDuration(s.startedAt, s.endedAt)}</span>
                  <span>{s.distanceKm.toFixed(1)} km</span>
                  <span>{s.pingCount} pings</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
