"use client"

import { useEffect, useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import type { TimeClockEntry } from "@/lib/time-clock-data"
import { clockInAction, clockOutAction, type ClockResult } from "@/app/ops/time-clock/actions"

function fmtDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })
}

/** Live-updating elapsed timer for the open shift. */
function LiveElapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])
  const minutes = Math.max(0, Math.round((now - new Date(since).getTime()) / 60000))
  return <span>{fmtDuration(minutes)}</span>
}

interface Props {
  openEntry: TimeClockEntry | null
  myEntries: TimeClockEntry[]
  weekMinutes: number
  isAdmin: boolean
  allEntries: TimeClockEntry[]
}

export function TimeClock({ openEntry, myEntries, weekMinutes, isAdmin, allEntries }: Props) {
  const [note, setNote] = useState("")
  const [result, setResult] = useState<ClockResult | null>(null)
  const [pending, startTransition] = useTransition()
  const clockedIn = Boolean(openEntry)

  function handleClockIn() {
    setResult(null)
    startTransition(async () => {
      const res = await clockInAction(note)
      setResult(res)
      if (res.ok) setNote("")
    })
  }

  function handleClockOut() {
    setResult(null)
    startTransition(async () => {
      const res = await clockOutAction()
      setResult(res)
    })
  }

  return (
    <div className="space-y-8">
      {/* Clock card */}
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Current status
            </p>
            <p className="mt-1 flex items-center gap-2 text-2xl font-black">
              <span
                aria-hidden
                className={`inline-block h-2.5 w-2.5 rounded-full ${clockedIn ? "bg-accent" : "bg-muted-foreground/40"}`}
              />
              {clockedIn ? "On the clock" : "Clocked out"}
            </p>
            {openEntry ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Since {fmtTime(openEntry.clockIn)} · <LiveElapsed since={openEntry.clockIn} /> elapsed
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">This week: {fmtDuration(weekMinutes)}</p>
            )}
          </div>

          <div className="flex flex-col items-stretch gap-2">
            {clockedIn ? (
              <Button onClick={handleClockOut} disabled={pending} size="lg" variant="destructive">
                {pending ? "Working…" : "Clock out"}
              </Button>
            ) : (
              <Button onClick={handleClockIn} disabled={pending} size="lg">
                {pending ? "Working…" : "Clock in"}
              </Button>
            )}
          </div>
        </div>

        {!clockedIn && (
          <div className="mt-4">
            <label htmlFor="clock-note" className="sr-only">
              Optional note for this shift
            </label>
            <input
              id="clock-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note (e.g. route, task, location)"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )}

        {result && (
          <p
            role="status"
            className={`mt-4 rounded-md px-3 py-2 text-sm ${
              result.ok ? "bg-accent/10 text-accent-foreground" : "bg-destructive/10 text-destructive"
            }`}
          >
            {result.message}
          </p>
        )}
      </div>

      {/* My history */}
      <section>
        <h2 className="mb-3 font-serif text-xl font-black">My recent shifts</h2>
        {myEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No shifts logged yet. Clock in to start tracking.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left font-mono text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-semibold">Date</th>
                  <th className="px-4 py-2 font-semibold">In</th>
                  <th className="px-4 py-2 font-semibold">Out</th>
                  <th className="px-4 py-2 font-semibold">Worked</th>
                  <th className="px-4 py-2 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody>
                {myEntries.map((e) => (
                  <tr key={e.id} className="border-t border-border">
                    <td className="px-4 py-2 whitespace-nowrap">{fmtDate(e.clockIn)}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{fmtTime(e.clockIn)}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {e.clockOut ? fmtTime(e.clockOut) : <span className="text-accent">Open</span>}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap tabular-nums">{fmtDuration(e.minutes)}</td>
                    <td className="px-4 py-2 text-muted-foreground">{e.note ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Admin: everyone's entries */}
      {isAdmin && (
        <section>
          <h2 className="mb-3 font-serif text-xl font-black">All staff — recent activity</h2>
          {allEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No time entries recorded yet.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Employee</th>
                    <th className="px-4 py-2 font-semibold">Date</th>
                    <th className="px-4 py-2 font-semibold">In</th>
                    <th className="px-4 py-2 font-semibold">Out</th>
                    <th className="px-4 py-2 font-semibold">Worked</th>
                  </tr>
                </thead>
                <tbody>
                  {allEntries.map((e) => (
                    <tr key={e.id} className="border-t border-border">
                      <td className="px-4 py-2 whitespace-nowrap">
                        {e.employeeName ?? e.employeeEmail ?? "Unknown"}
                        {e.open && <span className="ml-2 text-xs font-semibold text-accent">on clock</span>}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">{fmtDate(e.clockIn)}</td>
                      <td className="px-4 py-2 whitespace-nowrap">{fmtTime(e.clockIn)}</td>
                      <td className="px-4 py-2 whitespace-nowrap">{e.clockOut ? fmtTime(e.clockOut) : "—"}</td>
                      <td className="px-4 py-2 whitespace-nowrap tabular-nums">{fmtDuration(e.minutes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
