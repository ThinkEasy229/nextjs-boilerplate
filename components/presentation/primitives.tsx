"use client"

import type { ReactNode } from "react"

/**
 * Shared slide building blocks for the client pitch deck. Every slide is a
 * full-height panel; on screen only the active slide is shown, but all slides
 * carry the `deck-slide` class so the print stylesheet can reveal them all for
 * the downloadable PDF.
 */

export function Slide({
  children,
  variant = "light",
  className = "",
}: {
  children: ReactNode
  variant?: "light" | "navy" | "accent"
  className?: string
}) {
  const bg =
    variant === "navy"
      ? "bg-[#111a2e] text-foreground"
      : variant === "accent"
        ? "bg-accent text-accent-foreground"
        : "bg-background text-foreground"
  return (
    <section
      className={`deck-slide relative min-h-[100dvh] w-full flex-col justify-center overflow-hidden px-6 py-16 sm:px-12 lg:px-20 ${bg} ${className}`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">{children}</div>
    </section>
  )
}

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-accent ${className}`}>
      <span className="inline-block h-px w-8 bg-accent" aria-hidden="true" />
      {children}
    </p>
  )
}

export function Title({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`text-balance font-serif text-4xl font-black leading-[1.05] sm:text-5xl lg:text-6xl ${className}`}>
      {children}
    </h2>
  )
}

export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground ${className}`}>{children}</p>
}

export function ProjectionTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground ${className}`}
    >
      <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
      Illustrative projection
    </span>
  )
}

export function StatCard({
  value,
  label,
  sub,
}: {
  value: string
  label: string
  sub?: string
}) {
  return (
    <div className="hud-panel rounded-xl p-5">
      <p className="font-serif text-4xl font-black text-accent">{value}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{label}</p>
      {sub && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{sub}</p>}
    </div>
  )
}
