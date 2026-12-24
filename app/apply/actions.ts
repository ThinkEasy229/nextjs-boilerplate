"use server"

import { after } from "next/server"
import { headers } from "next/headers"
import { HIRING_EMAIL_DELIVERY_VERIFIED, sanitizeSource } from "@/lib/hiring/config"
import { contactSchema, generalSchema, validateSupplements, zodErrors, type ApplicationForm, type FieldErrors, type GeneralForm } from "@/lib/hiring/schema"
import { notifyNewSubmission, sendApplicantReceipt, sendResumeLink } from "@/lib/hiring/notify"
import { createOrUpdateDraft, draftColumns, draftEmailForToken, rateLimit, submitApplication } from "@/lib/hiring/store"

const GENERIC_ERROR = "Something went wrong on our side. Please try again in a moment."
const BUSY_ERROR = "Too many tries from this device. Please wait a few minutes and try again."

async function clientIp() {
  const h = await headers()
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown"
}

const validToken = (t: unknown): t is string => typeof t === "string" && /^[A-Za-z0-9_-]{43}$/.test(t)

export type DraftResult = { ok: true; token: string } | { ok: false; error: string; fieldErrors?: FieldErrors }

/** Saves Step 1 progress as an "Interest" record so incomplete applications are visible to staff. */
export async function saveDraftAction(input: {
  token: string | null
  general: Partial<GeneralForm>
  source: string
  kiosk: boolean
  website: string
}): Promise<DraftResult> {
  if (input.website) return { ok: true, token: "" }
  if (!(await rateLimit(`draft:${await clientIp()}`, 600, 60))) return { ok: false, error: BUSY_ERROR }

  const contact = contactSchema.safeParse({
    legal_name: input.general.legal_name ?? "",
    preferred_name: input.general.preferred_name ?? "",
    mobile: input.general.mobile ?? "",
    text_ok: input.general.text_ok,
    email: input.general.email ?? "",
  })
  if (!contact.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: zodErrors(contact.error) }

  try {
    const { token } = await createOrUpdateDraft({
      token: validToken(input.token) ? input.token : null,
      columns: draftColumns(contact.data, input.general),
      source: sanitizeSource(input.source),
      kiosk: input.kiosk === true,
    })
    return { ok: true, token }
  } catch {
    return { ok: false, error: GENERIC_ERROR }
  }
}

export async function sendResumeLinkAction(token: string): Promise<{ ok: boolean; error?: string }> {
  if (!HIRING_EMAIL_DELIVERY_VERIFIED) return { ok: false, error: "Saving for later is not available right now." }
  if (!validToken(token)) return { ok: false, error: GENERIC_ERROR }
  const ip = await clientIp()
  if (!(await rateLimit(`resume-ip:${ip}`, 3600, 5)) || !(await rateLimit(`resume-token:${token}`, 3600, 2))) {
    return { ok: false, error: BUSY_ERROR }
  }
  const draft = await draftEmailForToken(token)
  if (!draft?.email) return { ok: false, error: GENERIC_ERROR }
  const r = await sendResumeLink(draft.email, token)
  return r.sent ? { ok: true } : { ok: false, error: "We could not send the email. Please finish now instead." }
}

export type SubmitResult =
  | { ok: true; confirmationNumber: string; roles: string[]; updatedExisting: boolean }
  | { ok: false; error: string; fieldErrors?: FieldErrors }

export async function submitApplicationAction(input: {
  token: string | null
  form: ApplicationForm
  source: string
  kiosk: boolean
  website: string
  startedAt: number
}): Promise<SubmitResult> {
  // Honeypot or impossibly fast fills: accept silently, store nothing.
  if (input.website || Date.now() - Number(input.startedAt) < 4000) {
    return { ok: true, confirmationNumber: "", roles: [], updatedExisting: false }
  }
  if (!(await rateLimit(`submit:${await clientIp()}`, 600, 30))) return { ok: false, error: BUSY_ERROR }

  const general = generalSchema.safeParse(input.form?.general)
  if (!general.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: zodErrors(general.error) }
  const supplements = validateSupplements(general.data.roles, input.form?.supplements ?? {})
  if (Object.keys(supplements.errors).length) {
    return { ok: false, error: "Please answer the highlighted role questions.", fieldErrors: supplements.errors }
  }

  try {
    const source = sanitizeSource(input.source)
    const result = await submitApplication({
      token: validToken(input.token) ? input.token : null,
      general: general.data,
      supplements: supplements.clean,
      source,
      kiosk: input.kiosk === true,
    })
    after(async () => {
      await notifyNewSubmission({
        id: result.id,
        confirmation_number: result.confirmationNumber,
        roles: result.roles,
        source,
        city: general.data.city,
        updatedExisting: result.updatedExisting,
      })
      await sendApplicantReceipt(general.data.email, result.confirmationNumber, result.roles)
    })
    return { ok: true, confirmationNumber: result.confirmationNumber, roles: result.roles, updatedExisting: result.updatedExisting }
  } catch {
    return { ok: false, error: GENERIC_ERROR }
  }
}
