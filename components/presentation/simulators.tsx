"use client"

import { useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { CAMPAIGN_ADDONS, CAMPAIGN_PACKAGES, WRAP_BILLBOARD_BASE_FEE } from "@/lib/packages"
import {
  BILLBOARD_EST_RATE_PER_BOARD,
  BILLBOARD_FLIGHTS,
  CAMPAIGN_LENGTHS,
  compactNumber,
  estimateBillboardImpressions,
  estimateCpm,
  estimateImpressions,
  IMPRESSIONS_PER_MILE,
  JOBS_PER_VEHICLE,
  SUPPORT_JOBS_PER_MARKET,
} from "@/lib/presentation-data"
import { ProjectionTag } from "@/components/presentation/primitives"

const ACCENT = "var(--color-chart-1)"
const GRID = "var(--color-border)"
const MUTED = "var(--color-muted-foreground)"

/* Guaranteed-mile baseline per package (from lib/packages feature copy). */
const PACKAGE_MILES: Record<string, number> = {
  "local-spark": 1500,
  "city-buzz": 5000,
  "metro-takeover": 12000,
}
const PACKAGE_VEHICLES: Record<string, number> = {
  "local-spark": 1,
  "city-buzz": 3,
  "metro-takeover": 6,
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function Range({
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  value: number
  min: number
  max: number
  step?: number
  onChange: (n: number) => void
}) {
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-accent"
    />
  )
}

/* ========================================================================== */
/* 1. ROI / impressions calculator                                            */
/* ========================================================================== */

export function RoiCalculator() {
  const [packageId, setPackageId] = useState("city-buzz")
  const [vehicles, setVehicles] = useState(PACKAGE_VEHICLES["city-buzz"])

  const pkg = CAMPAIGN_PACKAGES.find((p) => p.id === packageId)!
  const baseVehicles = PACKAGE_VEHICLES[packageId] ?? 1
  const milesPerVehicle = (PACKAGE_MILES[packageId] ?? 1500) / baseVehicles
  const totalMiles = Math.round(milesPerVehicle * vehicles)
  const impressions = estimateImpressions(totalMiles)

  // Cost model: fixed package price, plus $900/extra vehicle beyond baseline.
  const basePrice = pkg.priceMonthly ?? 8500 // Metro Takeover baseline for the model
  const cost = basePrice + Math.max(0, vehicles - baseVehicles) * 900
  const cpm = estimateCpm(cost, impressions)

  const data = [
    { name: "Monthly", impressions },
    { name: "Quarter", impressions: impressions * 3 },
    { name: "Annual", impressions: impressions * 12 },
  ]

  return (
    <div className="hud-panel rounded-2xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-black">Campaign ROI calculator</h3>
        <ProjectionTag />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-5">
          <Field label="Package">
            <select
              value={packageId}
              onChange={(e) => {
                setPackageId(e.target.value)
                setVehicles(PACKAGE_VEHICLES[e.target.value] ?? 1)
              }}
              className="rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground"
            >
              {CAMPAIGN_PACKAGES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.priceLabel} {p.priceUnit}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Wrapped vehicles: ${vehicles}`}>
            <Range value={vehicles} min={1} max={20} onChange={setVehicles} />
          </Field>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <MiniStat value={compactNumber(totalMiles)} label="Guaranteed mi/mo" />
            <MiniStat value={`$${cost.toLocaleString()}`} label="Monthly invest" />
            <MiniStat value={`$${cpm.toFixed(2)}`} label="Cost per 1K views" highlight />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Modeled at ~{IMPRESSIONS_PER_MILE} impressions per mile (conservative OOH benchmark). Vehicle wraps
            routinely deliver a fraction of the CPM of digital or TV advertising.
          </p>
        </div>
        <div>
          <p className="mb-2 text-center font-serif text-5xl font-black text-accent">
            {compactNumber(impressions)}
          </p>
          <p className="mb-4 text-center text-sm font-semibold text-muted-foreground">
            projected impressions / month
          </p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => compactNumber(v as number)} tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  formatter={(v) => [compactNumber(v as number), "Impressions"]}
                  contentStyle={{ background: "var(--color-popover)", border: `1px solid ${GRID}`, borderRadius: 8, color: "var(--color-popover-foreground)" }}
                />
                <Bar dataKey="impressions" radius={[6, 6, 0, 0]} fill={ACCENT} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================================================================== */
/* 1b. Billboard reach simulator                                              */
/* ========================================================================== */

export function BillboardReachSimulator() {
  const [boards, setBoards] = useState(6)
  const [markets, setMarkets] = useState(3)
  const [flightIdx, setFlightIdx] = useState(2) // default 12 weeks

  const flight = BILLBOARD_FLIGHTS[flightIdx]
  const totalBoards = boards * markets
  const impressions = estimateBillboardImpressions(totalBoards, flight.weeks)

  // Investment: one-time production/setup base fee + illustrative media by flight.
  const media = totalBoards * BILLBOARD_EST_RATE_PER_BOARD * (flight.weeks / 4)
  const investment = WRAP_BILLBOARD_BASE_FEE + media
  const cpm = estimateCpm(investment, impressions)

  // Cumulative reach build across the flight, in 4-week steps.
  const data = useMemo(() => {
    const steps = Math.max(1, Math.round(flight.weeks / 4))
    return Array.from({ length: steps }, (_, i) => {
      const wk = (i + 1) * 4
      return { label: `Wk ${wk}`, reach: estimateBillboardImpressions(totalBoards, wk) }
    })
  }, [totalBoards, flight.weeks])

  return (
    <div className="hud-panel rounded-2xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-black">Billboard reach simulator</h3>
        <ProjectionTag />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col gap-5">
          <Field label={`Boards per market: ${boards}`}>
            <Range value={boards} min={1} max={20} onChange={setBoards} />
          </Field>
          <Field label={`Markets: ${markets}`}>
            <Range value={markets} min={1} max={12} onChange={setMarkets} />
          </Field>
          <Field label="Flight length">
            <div className="grid grid-cols-5 gap-1.5">
              {BILLBOARD_FLIGHTS.map((f, i) => (
                <button
                  key={f.weeks}
                  onClick={() => setFlightIdx(i)}
                  className={`rounded-lg border px-1 py-2 text-xs font-bold transition-colors ${
                    i === flightIdx
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f.weeks}w
                </button>
              ))}
            </div>
          </Field>
          <div className="grid grid-cols-3 gap-3 pt-1">
            <MiniStat value={String(totalBoards)} label="Total boards" />
            <MiniStat value={`$${investment.toLocaleString()}`} label="Est. investment" />
            <MiniStat value={`$${cpm.toFixed(2)}`} label="Cost per 1K views" highlight />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Includes a one-time <span className="font-semibold text-foreground">${WRAP_BILLBOARD_BASE_FEE.toLocaleString()}</span>{" "}
            production &amp; setup base fee (design, print, install). Media modeled at ~
            {compactNumber(900_000)} impressions per board per 4-week flight — an illustrative high-traffic estimate.
          </p>
        </div>
        <div>
          <p className="mb-2 text-center font-serif text-5xl font-black text-accent">{compactNumber(impressions)}</p>
          <p className="mb-4 text-center text-sm font-semibold text-muted-foreground">
            projected impressions over {flight.label}
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                <defs>
                  <linearGradient id="billboardFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ACCENT} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={ACCENT} stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => compactNumber(v as number)} tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  formatter={(v) => [compactNumber(v as number), "Cumulative reach"]}
                  contentStyle={{ background: "var(--color-popover)", border: `1px solid ${GRID}`, borderRadius: 8, color: "var(--color-popover-foreground)" }}
                />
                <Area type="monotone" dataKey="reach" stroke={ACCENT} strokeWidth={2} fill="url(#billboardFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================================================================== */
/* 2. Scaling timeline                                                        */
/* ========================================================================== */

export function ScalingTimeline() {
  const [monthsIdx, setMonthsIdx] = useState(2) // default 6 months
  const chosen = CAMPAIGN_LENGTHS[monthsIdx]
  const monthlyImpr = estimateImpressions(5000) // City Buzz baseline

  const data = useMemo(() => {
    const rows: { month: string; reach: number }[] = []
    for (let m = 1; m <= chosen.months; m++) {
      // Reach compounds with a gentle frequency multiplier as the flight runs.
      const mult = 1 + (chosen.recallMultiplier - 1) * (m / chosen.months)
      rows.push({ month: `M${m}`, reach: Math.round(monthlyImpr * m * mult) })
    }
    return rows
  }, [chosen, monthlyImpr])

  const cumulative = data[data.length - 1]?.reach ?? 0

  return (
    <div className="hud-panel rounded-2xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-black">Campaign length &amp; scaling</h3>
        <ProjectionTag />
      </div>
      <div className="mb-6 grid grid-cols-4 gap-2">
        {CAMPAIGN_LENGTHS.map((c, i) => (
          <button
            key={c.months}
            onClick={() => setMonthsIdx(i)}
            className={`rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
              i === monthsIdx
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
              <defs>
                <linearGradient id="reachFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENT} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={ACCENT} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => compactNumber(v as number)} tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                formatter={(v) => [compactNumber(v as number), "Cumulative reach"]}
                contentStyle={{ background: "var(--color-popover)", border: `1px solid ${GRID}`, borderRadius: 8, color: "var(--color-popover-foreground)" }}
              />
              <Area type="monotone" dataKey="reach" stroke={ACCENT} strokeWidth={2} fill="url(#reachFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col justify-center gap-4">
          <div>
            <p className="font-serif text-5xl font-black text-accent">{compactNumber(cumulative)}</p>
            <p className="text-sm font-semibold text-muted-foreground">cumulative impressions over {chosen.label}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm font-bold text-foreground">{chosen.recallMultiplier}× brand recall lift</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{chosen.note}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================================================================== */
/* 3. Jobs created across surrounding cities                                  */
/* ========================================================================== */

export function JobsSimulator() {
  const [markets, setMarkets] = useState(4)
  const [vehiclesPerMarket, setVehiclesPerMarket] = useState(3)

  const driverJobs = markets * vehiclesPerMarket * JOBS_PER_VEHICLE
  const supportJobs = markets * SUPPORT_JOBS_PER_MARKET
  const totalJobs = driverJobs + supportJobs

  const data = Array.from({ length: markets }, (_, i) => ({
    city: `City ${i + 1}`,
    Drivers: vehiclesPerMarket * JOBS_PER_VEHICLE,
    Support: SUPPORT_JOBS_PER_MARKET,
  }))

  return (
    <div className="hud-panel rounded-2xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-black">Jobs created in surrounding cities</h3>
        <ProjectionTag />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col gap-5">
          <Field label={`Markets / cities: ${markets}`}>
            <Range value={markets} min={1} max={10} onChange={setMarkets} />
          </Field>
          <Field label={`Rideshare drivers per city: ${vehiclesPerMarket}`}>
            <Range value={vehiclesPerMarket} min={1} max={8} onChange={setVehiclesPerMarket} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <MiniStat value={String(driverJobs)} label="Driver roles" highlight />
            <MiniStat value={String(supportJobs)} label="Local support" />
            <MiniStat value={String(totalJobs)} label="Total jobs" />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Every wrapped vehicle is a paid earning opportunity for a local rideshare driver. As a campaign scales into
            surrounding cities, each new market also creates install, event, and content-capture work.
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="city" tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
              <Tooltip
                contentStyle={{ background: "var(--color-popover)", border: `1px solid ${GRID}`, borderRadius: 8, color: "var(--color-popover-foreground)" }}
              />
              <Bar dataKey="Drivers" stackId="a" fill={ACCENT} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Support" stackId="a" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

/* ========================================================================== */
/* 4. Package builder                                                         */
/* ========================================================================== */

export function PackageBuilder() {
  const [packageId, setPackageId] = useState("city-buzz")
  const [selectedAddons, setSelectedAddons] = useState<Set<string>>(new Set())

  const pkg = CAMPAIGN_PACKAGES.find((p) => p.id === packageId)!
  const addonPrice = (name: string): number => {
    const raw = CAMPAIGN_ADDONS.find((a) => a.name === name)?.priceLabel ?? ""
    const n = Number(raw.replace(/[^0-9]/g, ""))
    return Number.isFinite(n) ? n : 0
  }
  const addonsTotal = [...selectedAddons].reduce((sum, name) => sum + addonPrice(name), 0)
  const base = pkg.priceMonthly ?? 0
  const total = base + addonsTotal

  const toggle = (name: string) => {
    setSelectedAddons((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  return (
    <div className="hud-panel rounded-2xl p-6">
      <h3 className="mb-6 font-serif text-2xl font-black">Build your campaign</h3>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            {CAMPAIGN_PACKAGES.map((p) => (
              <button
                key={p.id}
                onClick={() => setPackageId(p.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  p.id === packageId ? "border-accent bg-accent/10" : "border-border bg-card hover:border-accent/50"
                }`}
              >
                <p className="font-serif text-lg font-black">{p.name}</p>
                <p className="mt-1 text-sm font-bold text-accent">{p.priceLabel}</p>
                <p className="mt-1 text-xs text-muted-foreground">{p.priceUnit}</p>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {CAMPAIGN_ADDONS.map((a) => {
              const on = selectedAddons.has(a.name)
              return (
                <button
                  key={a.name}
                  onClick={() => toggle(a.name)}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors ${
                    on ? "border-accent bg-accent/10" : "border-border bg-card hover:border-accent/50"
                  }`}
                >
                  <span>
                    <span className="text-sm font-semibold text-foreground">{a.name}</span>
                    <span className="block text-xs text-muted-foreground">{a.description}</span>
                  </span>
                  <span className="whitespace-nowrap text-sm font-bold text-accent">{a.priceLabel}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-accent/40 bg-card p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Estimated monthly</p>
            <p className="mt-2 font-serif text-5xl font-black text-accent">
              {pkg.priceMonthly ? `$${total.toLocaleString()}` : "Custom"}
            </p>
            {pkg.priceMonthly ? (
              <p className="mt-1 text-xs text-muted-foreground">
                {pkg.name} base ${base.toLocaleString()}
                {addonsTotal > 0 ? ` + $${addonsTotal.toLocaleString()} add-ons` : ""}
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">Multi-market — quote-based. Contact us for scope.</p>
            )}
          </div>
          <ul className="mt-4 flex flex-col gap-1.5">
            {pkg.features.slice(0, 5).map((f) => (
              <li key={f} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function MiniStat({ value, label, highlight = false }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-3 ${highlight ? "border-accent/50 bg-accent/10" : "border-border bg-card"}`}>
      <p className={`font-serif text-xl font-black ${highlight ? "text-accent" : "text-foreground"}`}>{value}</p>
      <p className="text-[11px] leading-tight text-muted-foreground">{label}</p>
    </div>
  )
}
