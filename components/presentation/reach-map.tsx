"use client"

import { useState } from "react"
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps"

import { compactNumber, REACH_MARKETS, type ReachMarket } from "@/lib/presentation-data"
import { ProjectionTag } from "@/components/presentation/primitives"

const GEO_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"

const TIER_STYLE: Record<ReachMarket["tier"], { r: number; color: string }> = {
  flagship: { r: 9, color: "var(--color-chart-1)" },
  major: { r: 6.5, color: "var(--color-chart-4)" },
  growth: { r: 4.5, color: "var(--color-chart-3)" },
}

export function ReachMap() {
  const [active, setActive] = useState<ReachMarket | null>(null)
  const totalMonthly = REACH_MARKETS.reduce((s, m) => s + m.monthlyImpressions, 0)

  return (
    <div className="hud-panel rounded-2xl p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-black">Nationwide billboard reach</h3>
        <ProjectionTag />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative rounded-xl border border-border bg-[#0d1526]">
          <ComposableMap projection="geoAlbersUsa" style={{ width: "100%", height: "auto" }}>
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="var(--color-secondary)"
                    stroke="var(--color-border)"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { outline: "none", fill: "var(--color-muted)" },
                      pressed: { outline: "none" },
                    }}
                  />
                ))
              }
            </Geographies>
            {REACH_MARKETS.map((m) => {
              const style = TIER_STYLE[m.tier]
              return (
                <Marker
                  key={`${m.city}-${m.state}`}
                  coordinates={m.coordinates}
                  onMouseEnter={() => setActive(m)}
                  onMouseLeave={() => setActive(null)}
                >
                  <circle r={style.r} fill={style.color} fillOpacity={0.85} stroke="#0d1526" strokeWidth={1} />
                </Marker>
              )
            })}
          </ComposableMap>
          {active && (
            <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-accent/40 bg-popover px-3 py-2 text-popover-foreground shadow-lg">
              <p className="text-sm font-bold">
                {active.city}, {active.state}
              </p>
              <p className="text-xs text-muted-foreground">
                ~{compactNumber(active.monthlyImpressions)} impressions / month
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center gap-5">
          <div>
            <p className="font-serif text-5xl font-black text-accent">{compactNumber(totalMonthly)}</p>
            <p className="text-sm font-semibold text-muted-foreground">
              projected monthly impressions across {REACH_MARKETS.length} high-traffic markets
            </p>
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            <Legend color="var(--color-chart-1)" label="Flagship metros — highest daily traffic" />
            <Legend color="var(--color-chart-4)" label="Major markets" />
            <Legend color="var(--color-chart-3)" label="Growth markets" />
          </ul>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Billboard flights place your brand on high-traffic corridors and interstates nationwide — reaching audiences
            far beyond a single city, while wraps own your local streets.
          </p>
        </div>
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <li className="flex items-center gap-2 text-muted-foreground">
      <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
      {label}
    </li>
  )
}
