"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { saveDraftAction, sendResumeLinkAction, submitApplicationAction } from "@/app/apply/actions"
import { HIRING_EMAIL_DELIVERY_VERIFIED, tracksForRoles, type Track } from "@/lib/hiring/config"
import {
  EMPTY_GENERAL,
  contactSchema,
  generalSchema,
  validateSupplements,
  zodErrors,
  type ApplicationForm,
  type GeneralForm,
} from "@/lib/hiring/schema"
import { ConfirmationScreen } from "./confirmation-screen"
import { ErrorSummary } from "./fields"
import { GENERAL_LABELS, GeneralStep } from "./general-step"
import { ReviewStep } from "./review-step"
import { SupplementStep, supplementLabels } from "./supplement-step"
import { Welcome } from "./welcome"

type Step = "welcome" | "general" | "roles" | "review" | "done"

const EMPTY_FORM: ApplicationForm = { general: EMPTY_GENERAL, supplements: {} }

export function ApplyWizard({
  source,
  kiosk,
  initialForm,
  initialToken,
  resumeError,
}: {
  source: string
  kiosk: boolean
  initialForm?: ApplicationForm
  initialToken?: string
  resumeError?: boolean
}) {
  const [step, setStep] = useState<Step>(initialForm ? "general" : "welcome")
  const [form, setForm] = useState<ApplicationForm>(initialForm ?? EMPTY_FORM)
  const [token, setToken] = useState<string | null>(initialToken ?? null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(resumeError ? "That link has expired or was already used. Please start a new application." : null)
  const [notice, setNotice] = useState<string | null>(null)
  const [result, setResult] = useState<{ confirmationNumber: string; roles: string[]; updatedExisting: boolean } | null>(null)
  const [website, setWebsite] = useState("")
  const [pending, startTransition] = useTransition()
  const startedAt = useRef<number>(Date.now())
  const submitting = useRef(false)
  const topRef = useRef<HTMLDivElement>(null)

  const tracks: Track[] = tracksForRoles(form.general.roles)

  // Keep resume tokens out of the address bar (shared devices, screenshots).
  useEffect(() => {
    if (initialToken) window.history.replaceState(null, "", kiosk ? "/apply?kiosk=1" : "/apply")
  }, [initialToken, kiosk])

  const goTo = (next: Step) => {
    setErrors({})
    setErrorMessage(null)
    setNotice(null)
    setStep(next)
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ block: "start" })
      topRef.current?.focus()
    })
  }

  const patchGeneral = (patch: Partial<GeneralForm>) => setForm((f) => ({ ...f, general: { ...f.general, ...patch } }))
  const patchSupplement = (track: Track, key: string, v: string | boolean) =>
    setForm((f) => ({ ...f, supplements: { ...f.supplements, [track]: { ...(f.supplements[track] ?? {}), [key]: v } } }))

  const reset = useCallback(() => {
    setForm(EMPTY_FORM)
    setToken(null)
    setResult(null)
    setErrors({})
    setErrorMessage(null)
    setNotice(null)
    setWebsite("")
    submitting.current = false
    startedAt.current = Date.now()
    setStep("welcome")
    window.scrollTo({ top: 0 })
  }, [])

  const saveDraft = async () => {
    const r = await saveDraftAction({ token, general: form.general, source, kiosk, website })
    if (r.ok && r.token) setToken(r.token)
    return r
  }

  const nextFromGeneral = () => {
    const parsed = generalSchema.safeParse(form.general)
    if (!parsed.success) {
      setErrors(zodErrors(parsed.error))
      setErrorMessage("Please fix the items below.")
      return
    }
    startTransition(async () => {
      // A failed draft save never blocks the applicant; submit creates the record anyway.
      await saveDraft().catch(() => null)
      goTo(tracks.length ? "roles" : "review")
    })
  }

  const saveForLater = () => {
    const parsed = contactSchema.safeParse(form.general)
    if (!parsed.success) {
      setErrors(zodErrors(parsed.error))
      setErrorMessage("Please fill in your name, mobile, text answer, and email first.")
      return
    }
    startTransition(async () => {
      const r = await saveDraft()
      if (!r.ok) {
        setErrorMessage(r.error)
        return
      }
      const sent = await sendResumeLinkAction(r.token)
      if (sent.ok) setNotice(`We emailed a link to ${parsed.data.email}. It works for 7 days.`)
      else setErrorMessage(sent.error ?? "We could not send the email. Please finish now instead.")
    })
  }

  const nextFromRoles = () => {
    const { errors: e } = validateSupplements(form.general.roles, form.supplements)
    if (Object.keys(e).length) {
      setErrors(e)
      setErrorMessage("Please answer the items below.")
      return
    }
    goTo("review")
  }

  const submit = () => {
    if (submitting.current) return
    submitting.current = true
    startTransition(async () => {
      try {
        const r = await submitApplicationAction({ token, form, source, kiosk, website, startedAt: startedAt.current })
        if (!r.ok) {
          submitting.current = false
          setErrorMessage(r.error)
          setErrors(r.fieldErrors ?? {})
          return
        }
        setResult({ confirmationNumber: r.confirmationNumber, roles: r.roles, updatedExisting: r.updatedExisting })
        setForm(EMPTY_FORM)
        setToken(null)
        goTo("done")
        if (!kiosk) window.history.replaceState(null, "", "/apply/thanks")
      } catch {
        submitting.current = false
        setErrorMessage("We could not reach our server. Check your signal and tap Submit again.")
      }
    })
  }

  const labels = { ...GENERAL_LABELS, ...supplementLabels(tracks, form.general.roles) }
  const stepNumber = step === "general" ? 1 : step === "roles" ? 2 : step === "review" ? 3 : 0

  return (
    <div className="flex flex-col gap-6">
      <div ref={topRef} tabIndex={-1} className="scroll-mt-4 focus:outline-none" />

      {/* Honeypot: hidden from people and assistive tech, often filled by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {stepNumber > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-muted-foreground">
            Step {stepNumber} of 3 — {step === "general" ? "General application" : step === "roles" ? "Role questions" : "Review and submit"}
          </p>
          <div className="flex gap-1.5" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= stepNumber ? "bg-accent" : "bg-muted"}`} />
            ))}
          </div>
        </div>
      ) : null}

      {errorMessage ? <ErrorSummary message={errorMessage} errors={errors} labels={labels} /> : null}
      {notice ? (
        <p role="status" className="rounded-md border border-accent bg-accent/10 p-4 font-semibold text-foreground">
          {notice}
        </p>
      ) : null}

      {step === "welcome" ? (
        <Welcome
          onStart={() => {
            startedAt.current = Date.now()
            goTo("general")
          }}
        />
      ) : null}

      {step === "general" ? (
        <>
          <GeneralStep value={form.general} onChange={patchGeneral} errors={errors} />
          <div className="flex flex-col gap-3 border-t border-border pt-6">
            <PrimaryButton onClick={nextFromGeneral} pending={pending}>
              Continue
            </PrimaryButton>
            {!kiosk && HIRING_EMAIL_DELIVERY_VERIFIED ? (
              <button
                type="button"
                onClick={saveForLater}
                disabled={pending}
                className="h-12 rounded-md border border-input text-base font-semibold text-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Save and finish later
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      {step === "roles" ? (
        <>
          <SupplementStep tracks={tracks} roles={form.general.roles} value={form.supplements} onChange={patchSupplement} errors={errors} />
          <NavRow onBack={() => goTo("general")}>
            <PrimaryButton onClick={nextFromRoles} pending={false}>
              Review my answers
            </PrimaryButton>
          </NavRow>
        </>
      ) : null}

      {step === "review" ? (
        <>
          <ReviewStep form={form} tracks={tracks} onEditGeneral={() => goTo("general")} onEditRoles={() => goTo("roles")} />
          <NavRow onBack={() => goTo(tracks.length ? "roles" : "general")} disabled={pending}>
            <PrimaryButton onClick={submit} pending={pending}>
              {pending ? "Submitting…" : "Submit application"}
            </PrimaryButton>
          </NavRow>
        </>
      ) : null}

      {step === "done" && result ? (
        <ConfirmationScreen
          confirmationNumber={result.confirmationNumber}
          roles={result.roles}
          updatedExisting={result.updatedExisting}
          kiosk={kiosk}
          onReset={reset}
        />
      ) : null}
    </div>
  )
}

function PrimaryButton({ onClick, pending, children }: { onClick: () => void; pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-busy={pending || undefined}
      className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-6 text-lg font-bold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {pending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : null}
      {children}
      {pending ? null : <ArrowRight className="size-5" aria-hidden="true" />}
    </button>
  )
}

function NavRow({ onBack, disabled, children }: { onBack: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row">
      <button
        type="button"
        onClick={onBack}
        disabled={disabled}
        className="inline-flex h-14 items-center justify-center gap-2 rounded-md border border-input px-6 text-base font-semibold text-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        Back
      </button>
      {children}
    </div>
  )
}
