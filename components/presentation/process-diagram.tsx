"use client"

import { motion } from "motion/react"
import { Palette, Megaphone, LineChart, ArrowRight } from "lucide-react"

const STEPS = [
  {
    icon: Palette,
    step: "01",
    title: "Build the campaign",
    body: "We design your vehicle wrap and billboard creative, then produce it — see a photorealistic mockup in seconds before we print.",
  },
  {
    icon: Megaphone,
    step: "02",
    title: "Put it in motion",
    body: "Wrapped ambassador vehicles hit the streets and billboards go live in high-traffic markets. Your brand starts earning impressions day one.",
  },
  {
    icon: LineChart,
    step: "03",
    title: "Turn miles into action",
    body: "Track mileage, impressions, and photo proof live in your dashboard. We optimize routes and creative to compound your reach.",
  },
]

export function ProcessDiagram() {
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
      {STEPS.map((s, i) => (
        <div key={s.step} className="contents">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.15 }}
            className="hud-panel flex flex-col rounded-2xl p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <s.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-mono text-sm font-bold text-muted-foreground">{s.step}</span>
            </div>
            <h3 className="font-serif text-xl font-black">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </motion.div>
          {i < STEPS.length - 1 && (
            <div className="hidden items-center justify-center md:flex">
              <ArrowRight className="size-6 text-accent" aria-hidden="true" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
