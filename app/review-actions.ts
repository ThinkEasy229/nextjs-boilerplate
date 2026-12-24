"use server"

import { revalidatePath } from "next/cache"

import { requireRole } from "@/lib/auth"
import { BUSINESS, googleReviewUrl } from "@/lib/business"
import { sendSms } from "@/lib/notify"
import { createReviewRequest } from "@/lib/review-data"

export interface ReviewFormState {
  ok: boolean
  message: string
}

/** Normalize a US phone into E.164 (+1XXXXXXXXXX). Returns null if unusable. */
function toE164(raw: string): string | null {
  const digits = raw.replace(/\D/g, "")
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`
  if (raw.trim().startsWith("+") && digits.length >= 10) return `+${digits}`
  return null
}

export async function sendReviewRequestAction(formData: FormData): Promise<ReviewFormState> {
  const user = await requireRole(["hr_admin", "recruiter", "design"], "/reviews")

  const customerName = String(formData.get("customer_name") ?? "").trim()
  const rawPhone = String(formData.get("phone") ?? "").trim()
  const leadId = String(formData.get("lead_id") ?? "").trim() || null

  if (!customerName) return { ok: false, message: "Please enter the customer's name." }

  const phone = toE164(rawPhone)
  if (!phone) {
    return { ok: false, message: "Please enter a valid US phone number (e.g. 229-555-0123)." }
  }

  const reviewUrl = googleReviewUrl()
  const body =
    `Hi ${customerName.split(" ")[0]}, thanks for choosing ${BUSINESS.name}! ` +
    `If you were happy with your project, a quick Google review means the world to a local business like ours: ${reviewUrl} ` +
    `— Thank you!`

  const result = await sendSms(phone, body)

  try {
    await createReviewRequest({
      customer_name: customerName,
      phone,
      sent_by_clerk_id: user.userId,
      lead_id: leadId,
      sms_status: result.sent ? "sent" : "failed",
      fail_reason: result.sent ? null : (result.reason ?? "unknown"),
    })
  } catch (err) {
    console.log("[v0] createReviewRequest failed:", err instanceof Error ? err.message : String(err))
  }

  revalidatePath("/reviews")

  if (result.sent) {
    return { ok: true, message: `Review request texted to ${customerName}.` }
  }
  if (result.reason === "sms-not-configured") {
    return {
      ok: true,
      message:
        "Saved to your review log. Texting is paused until a new SMS provider is connected — you can copy the review link and send it manually for now.",
    }
  }
  return { ok: false, message: "Could not send the text. Double-check the number and try again." }
}
