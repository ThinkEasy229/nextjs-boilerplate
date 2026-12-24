"use server"

import { revalidatePath } from "next/cache"

import { requireRole } from "@/lib/auth"
import { BUSINESS } from "@/lib/business"
import { createLead, updateLeadStatus, type NewLead } from "@/lib/leads-data"
import { sendEmail } from "@/lib/notify"
import { clientIp, rateLimitAll } from "@/lib/rate-limit"
import { LEAD_STATUSES, type LeadInterest, type LeadStatus } from "@/lib/types"

export interface LeadFormState {
  ok: boolean
  message: string
}

const INTERESTS: LeadInterest[] = ["wrap", "billboard", "both"]

function clean(v: FormDataEntryValue | null, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : ""
}

const RATE_LIMIT_MESSAGE = "Too many requests from this device. Please wait a bit and try again, or call us."

/** Each saved lead sends an email, so cap submissions per IP: 5 per 10 minutes and 20 per day. */
async function leadRateLimitOk(kind: "lead" | "referral"): Promise<boolean> {
  const ip = await clientIp()
  return rateLimitAll([
    [`${kind}-10m:${ip}`, 600, 5],
    [`${kind}-day:${ip}`, 86_400, 20],
  ])
}

export async function submitLeadAction(formData: FormData): Promise<LeadFormState> {
  const name = clean(formData.get("name"), 120)
  const businessName = clean(formData.get("business_name"), 160)
  const email = clean(formData.get("email"), 160)
  const phone = clean(formData.get("phone"), 40)
  const message = clean(formData.get("message"), 1000)
  const city = clean(formData.get("city"), 120)
  const vehicleCount = clean(formData.get("vehicle_count"), 60)
  const campaignBudget = clean(formData.get("campaign_budget"), 60)
  const rawInterest = clean(formData.get("interest"), 20)
  const interest: LeadInterest = (INTERESTS as string[]).includes(rawInterest)
    ? (rawInterest as LeadInterest)
    : "wrap"

  // Honeypot: bots fill hidden fields; humans leave them empty.
  if (clean(formData.get("company_website"))) {
    return { ok: true, message: "Thanks! We'll be in touch." }
  }

  if (!name) return { ok: false, message: "Please enter your name." }
  if (!email && !phone) {
    return { ok: false, message: "Please add an email or phone so we can send your mockup." }
  }
  if (!(await leadRateLimitOk("lead"))) return { ok: false, message: RATE_LIMIT_MESSAGE }

  const lead: NewLead = {
    name,
    business_name: businessName || null,
    email: email || null,
    phone: phone || null,
    interest,
    message: message || null,
    city: city || null,
    vehicle_count: vehicleCount || null,
    campaign_budget: campaignBudget || null,
    source: clean(formData.get("source"), 60) || "free-mockup",
  }

  try {
    await createLead(lead)
  } catch (err) {
    console.log("[v0] createLead failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, message: "Something went wrong saving your request. Please try again." }
  }

  // Fire-and-forget email alert. Never block the visitor's success on it — the
  // lead is already saved and visible in the /leads dashboard. No-ops safely
  // until RESEND_API_KEY is set.
  const interestLabel = { wrap: "Vehicle wrap", billboard: "Billboard", both: "Wrap + Billboard" }[interest]
  const lines = [
    `New ${interestLabel} lead from ${BUSINESS.name}`,
    "",
    `Name: ${name}`,
    businessName ? `Business: ${businessName}` : null,
    email ? `Email: ${email}` : null,
    phone ? `Phone: ${phone}` : null,
    city ? `City: ${city}` : null,
    vehicleCount ? `Fleet size: ${vehicleCount}` : null,
    campaignBudget ? `Budget: ${campaignBudget}` : null,
    `Source: ${lead.source}`,
    message ? `\nMessage:\n${message}` : null,
    "",
    "Follow up in the Leads dashboard.",
  ].filter((l) => l !== null)

  try {
    await sendEmail({
      to: BUSINESS.email,
      subject: `New lead: ${name}${businessName ? ` (${businessName})` : ""} — ${interestLabel}`,
      text: lines.join("\n"),
      replyTo: email || undefined,
    })
  } catch (err) {
    console.log("[v0] lead alert email failed:", err instanceof Error ? err.message : String(err))
  }

  return { ok: true, message: "Got it! Redirecting you to the Wrap Lab to design your free mockup." }
}

export async function submitReferralAction(formData: FormData): Promise<LeadFormState> {
  // The person being referred (the potential client).
  const name = clean(formData.get("name"), 120)
  const businessName = clean(formData.get("business_name"), 160)
  const email = clean(formData.get("email"), 160)
  const phone = clean(formData.get("phone"), 40)
  const city = clean(formData.get("city"), 120)
  const message = clean(formData.get("message"), 1000)
  const rawInterest = clean(formData.get("interest"), 20)
  const interest: LeadInterest = (INTERESTS as string[]).includes(rawInterest)
    ? (rawInterest as LeadInterest)
    : "wrap"

  // The referrer (who gets rewarded).
  const referrerName = clean(formData.get("referrer_name"), 120)
  const referrerEmail = clean(formData.get("referrer_email"), 160)
  const referrerPhone = clean(formData.get("referrer_phone"), 40)

  // Honeypot.
  if (clean(formData.get("company_website"))) {
    return { ok: true, message: "Thanks! We'll be in touch." }
  }

  if (!referrerName || (!referrerEmail && !referrerPhone)) {
    return { ok: false, message: "Please add your name and an email or phone so we can send your reward." }
  }
  if (!name) return { ok: false, message: "Please enter the name of the business or person you're referring." }
  if (!email && !phone) {
    return { ok: false, message: "Please add a way for us to reach the business you're referring." }
  }
  if (!(await leadRateLimitOk("referral"))) return { ok: false, message: RATE_LIMIT_MESSAGE }

  const lead: NewLead = {
    name,
    business_name: businessName || null,
    email: email || null,
    phone: phone || null,
    interest,
    message: message || null,
    city: city || null,
    source: "referral",
    referrer_name: referrerName,
    referrer_email: referrerEmail || null,
    referrer_phone: referrerPhone || null,
  }

  try {
    await createLead(lead)
  } catch (err) {
    console.log("[v0] createLead (referral) failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, message: "Something went wrong saving your referral. Please try again." }
  }

  const interestLabel = { wrap: "Vehicle wrap", billboard: "Billboard", both: "Wrap + Billboard" }[interest]
  const lines = [
    `New REFERRAL for ${BUSINESS.name}`,
    "",
    `Referred business/person: ${name}`,
    businessName ? `Business: ${businessName}` : null,
    email ? `Email: ${email}` : null,
    phone ? `Phone: ${phone}` : null,
    city ? `City: ${city}` : null,
    `Interest: ${interestLabel}`,
    message ? `\nNote:\n${message}` : null,
    "",
    "Referred by (reward this person if they convert):",
    `  Name: ${referrerName}`,
    referrerEmail ? `  Email: ${referrerEmail}` : null,
    referrerPhone ? `  Phone: ${referrerPhone}` : null,
    "",
    "Follow up in the Leads dashboard.",
  ].filter((l) => l !== null)

  try {
    await sendEmail({
      to: BUSINESS.email,
      subject: `New referral: ${name}${businessName ? ` (${businessName})` : ""} — via ${referrerName}`,
      text: lines.join("\n"),
      replyTo: referrerEmail || email || undefined,
    })
  } catch (err) {
    console.log("[v0] referral alert email failed:", err instanceof Error ? err.message : String(err))
  }

  return { ok: true, message: "Thank you! We got your referral and will reach out to them. You'll be rewarded when they launch." }
}

export async function updateLeadStatusAction(id: string, status: string): Promise<LeadFormState> {
  await requireRole(["hr_admin"], "/leads")

  if (!(LEAD_STATUSES as string[]).includes(status)) {
    return { ok: false, message: "Invalid status." }
  }

  try {
    await updateLeadStatus(id, status as LeadStatus)
    revalidatePath("/leads")
    return { ok: true, message: "Lead updated." }
  } catch (err) {
    console.log("[v0] updateLeadStatus failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, message: "Could not update lead." }
  }
}
