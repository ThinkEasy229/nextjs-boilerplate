"use server"

import { requireRole } from "@/lib/auth"
import { sendEmail } from "@/lib/notify"

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export type SendResult = { ok: boolean; message: string }

/**
 * Sends a single rendered sequence email through the existing Resend wiring.
 * Restricted to sales/HR staff so the tool can't be abused as an open relay.
 */
export async function sendSequenceEmail(input: {
  to: string
  subject: string
  body: string
  replyTo?: string
}): Promise<SendResult> {
  await requireRole(["manager", "recruiter", "hr_admin"], "/ops/emails")

  const to = input.to?.trim() ?? ""
  const subject = input.subject?.trim() ?? ""
  const body = input.body?.trim() ?? ""

  if (!EMAIL_RE.test(to)) {
    return { ok: false, message: "Enter a valid recipient email address." }
  }
  if (!subject || !body) {
    return { ok: false, message: "Subject and body can't be empty." }
  }

  const res = await sendEmail({
    to,
    subject,
    text: body,
    replyTo: input.replyTo?.trim() || undefined,
  })

  if (!res.sent) {
    if (res.reason === "email-not-configured") {
      return { ok: false, message: "Email sending isn't configured (RESEND_API_KEY missing)." }
    }
    if (res.reason === "email-http-401" || res.reason === "email-http-400") {
      return { ok: false, message: "Email service rejected the API key. The owner needs to update RESEND_API_KEY." }
    }
    if (res.reason === "email-http-403") {
      return {
        ok: false,
        message: "Sending domain isn't verified yet. Verify thinkeasyagency.com in Resend to send from hello@.",
      }
    }
    return { ok: false, message: `Could not send (${res.reason ?? "unknown error"}).` }
  }

  return { ok: true, message: `Sent to ${to}. A copy was also sent to the owner inbox.` }
}
