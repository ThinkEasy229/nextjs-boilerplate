import "server-only"

import { BUSINESS } from "@/lib/business"

/**
 * Everyone who should receive a copy of every site notification: the owner
 * inbox plus any comma-separated addresses in NOTIFY_EMAILS. Used as CC on all
 * outbound alerts so the owner keeps confirmation and personal records.
 */
function copyRecipients(): string[] {
  const fromEnv = (process.env.NOTIFY_EMAILS || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean)
  const all = [BUSINESS.ownerEmail, ...fromEnv]
  // De-dupe, case-insensitive.
  return Array.from(new Map(all.map((e) => [e.toLowerCase(), e])).values())
}

/**
 * Provider-agnostic SMS sender.
 *
 * Twilio has been removed. This is a no-op stub that preserves the sendSms()
 * interface so lead capture and review requests keep working (they save to the
 * database regardless of whether a text goes out).
 *
 * To enable texting again, pick an SMS/AI-phone provider and implement the
 * send below (e.g. call the provider's REST API with fetch). Return
 * { sent: true } on success, or { sent: false, reason } on failure. Nothing
 * else in the app needs to change.
 */
export async function sendSms(_to: string, _body: string): Promise<{ sent: boolean; reason?: string }> {
  return { sent: false, reason: "sms-not-configured" }
}

/**
 * Provider-agnostic email sender.
 *
 * Sends via Resend's REST API when RESEND_API_KEY is set; otherwise it safely
 * no-ops so lead/application capture never breaks (records always save to the
 * database regardless of whether an alert email goes out).
 *
 * To enable alerts:
 *   1. Create a Resend account and verify your sending domain.
 *   2. Add env vars: RESEND_API_KEY, and optionally ALERTS_FROM_EMAIL
 *      (defaults to onboarding@resend.dev, which only works for testing).
 * No other code needs to change.
 */
export async function sendEmail(opts: {
  to: string
  subject: string
  text: string
  replyTo?: string
  /** Suppress the automatic owner copy (e.g. when the owner IS the recipient). */
  skipOwnerCopy?: boolean
}): Promise<{ sent: boolean; reason?: string }> {
  // The Resend key and sender address were entered into each other's variables,
  // so accept either: the key is the value starting with "re_", the sender is
  // the value containing "@".
  const emailVars = [process.env.RESEND_API_KEY, process.env.ALERTS_FROM_EMAIL].map((v) => v?.trim() ?? "")
  const apiKey = emailVars.find((v) => v.startsWith("re_"))
  if (!apiKey) return { sent: false, reason: "email-not-configured" }

  const from = emailVars.find((v) => v.includes("@")) || "Think Easy Agency <onboarding@resend.dev>"

  // Always copy the owner (unless they're already the primary recipient) so
  // every lead, application, and message is mirrored to their inbox.
  const cc = opts.skipOwnerCopy
    ? []
    : copyRecipients().filter((e) => e.toLowerCase() !== opts.to.toLowerCase())

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [opts.to],
        ...(cc.length ? { cc } : {}),
        subject: opts.subject,
        text: opts.text,
        reply_to: opts.replyTo || process.env.REPLY_TO_EMAIL || "hello@thinkeasyagency.com",
      }),
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => "")
      console.log("[v0] sendEmail failed:", res.status, detail.slice(0, 200))
      return { sent: false, reason: `email-http-${res.status}` }
    }
    return { sent: true }
  } catch (err) {
    console.log("[v0] sendEmail error:", err instanceof Error ? err.message : String(err))
    return { sent: false, reason: "email-request-failed" }
  }
}
