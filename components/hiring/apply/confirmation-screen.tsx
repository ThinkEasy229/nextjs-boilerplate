"use client"

import { useEffect, useRef, useState } from "react"
import { CheckCircle2, Camera } from "lucide-react"
import { NEXT_STEP_PROMISE, roleLabel } from "@/lib/hiring/config"

export const KIOSK_RESET_SECONDS = 30

export function ConfirmationScreen({
  confirmationNumber,
  roles,
  updatedExisting,
  kiosk,
  onReset,
}: {
  confirmationNumber: string
  roles: string[]
  updatedExisting: boolean
  kiosk: boolean
  onReset: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [secondsLeft, setSecondsLeft] = useState(KIOSK_RESET_SECONDS)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!kiosk) return
    const started = Date.now()
    const timer = setInterval(() => {
      const left = KIOSK_RESET_SECONDS - Math.floor((Date.now() - started) / 1000)
      if (left <= 0) {
        clearInterval(timer)
        onReset()
      } else setSecondsLeft(left)
    }, 1000)
    return () => clearInterval(timer)
  }, [kiosk, onReset])

  return (
    <section className="flex flex-col gap-6" aria-labelledby="confirm-heading">
      <CheckCircle2 className="size-14 text-accent" aria-hidden="true" />
      <h1 id="confirm-heading" ref={headingRef} tabIndex={-1} className="text-balance text-3xl font-black leading-tight text-foreground focus:outline-none sm:text-5xl">
        {updatedExisting ? "You're already in our system — we've updated your application." : "You're in. Application received."}
      </h1>

      {confirmationNumber ? (
        <div className="flex flex-col gap-1 rounded-lg border-2 border-accent bg-card p-5">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Confirmation number</p>
          <p className="font-mono text-4xl font-bold tracking-wide text-accent sm:text-5xl">{confirmationNumber}</p>
          {roles.length ? (
            <p className="pt-2 text-base leading-relaxed text-foreground">
              <span className="text-muted-foreground">Role(s): </span>
              {roles.map(roleLabel).join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}

      <p className="text-lg font-semibold leading-relaxed text-foreground">{NEXT_STEP_PROMISE}</p>

      <p className="flex items-center gap-3 rounded-md bg-accent/10 p-4 text-base font-semibold text-foreground">
        <Camera className="size-6 shrink-0 text-accent" aria-hidden="true" />
        Screenshot this screen to keep your confirmation number.
      </p>

      <p className="text-sm leading-relaxed text-muted-foreground">
        Applying does not guarantee a role, campaign, start date, or pay rate. Any offer will be in writing.
      </p>

      {kiosk ? (
        <div className="flex flex-col gap-3 border-t border-border pt-6">
          <p className="text-base text-muted-foreground" aria-live="polite">
            This screen clears in {secondsLeft} seconds for the next person.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-14 items-center justify-center rounded-md bg-accent px-6 text-lg font-bold text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Done — start a new application
          </button>
        </div>
      ) : null}
    </section>
  )
}
