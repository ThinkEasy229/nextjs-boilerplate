import { ArrowUpRight, Sparkles } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { GROWTH_HUB } from "@/lib/growth-hub"

/**
 * Owner-only Growth Hub. Renders curated incentive vendors and business-growth
 * resources. Server component — pure static reference content, no client state.
 * This is only ever rendered inside the owner console tab.
 */
export function GrowthHub() {
  return (
    <div className="flex flex-col gap-6">
      <Card className="border-accent/40 bg-accent/5">
        <CardContent className="flex items-start gap-3 py-5">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Your private growth toolkit</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
              Hand-picked partners and resources to fulfill Spark Points rewards, run sales contests, find capital,
              generate leads, and level up as an owner. Visible to you only — never to employees, drivers, or clients.
            </p>
          </div>
        </CardContent>
      </Card>

      {GROWTH_HUB.map((category) => (
        <Card key={category.id}>
          <CardHeader>
            <CardTitle className="text-base">{category.title}</CardTitle>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{category.blurb}</p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {category.resources.map((r) => (
                <a
                  key={r.name}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-colors hover:border-accent/50 hover:bg-accent/5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">{r.name}</span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{r.description}</p>
                  <p className="mt-1 text-xs font-medium text-accent text-pretty">{r.useFor}</p>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      <p className="text-xs leading-relaxed text-muted-foreground/70">
        These are independent third-party resources shared for convenience. Think Easy Agency isn&apos;t affiliated
        with and doesn&apos;t endorse any listed vendor; evaluate terms and pricing yourself.
      </p>
    </div>
  )
}
