import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { HIRING_EMAIL_DELIVERY_VERIFIED, HIRING_EMAIL_FROM, NEXT_STEP_PROMISE, roleLabel } from "./config"

function resendKey(): string | null {
  const values = [process.env.RESEND_API_KEY, process.env.ALERTS_FROM_EMAIL].map((v) => v?.trim() ?? "")
  return values.find((v) => v.startsWith("re_")) ?? null
}

export async function sendHiringEmail(to: string, subject: string, text: string): Promise<{ sent: boolean; reason?: string }> {
  if (!HIRING_EMAIL_DELIVERY_VERIFIED) return { sent: false, reason: "email-delivery-not-verified" }
  const key = resendKey()
  if (!key) return { sent: false, reason: "email-not-configured" }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: HIRING_EMAIL_FROM, to: [to], subject, text }),
    })
    return res.ok ? { sent: true } : { sent: false, reason: `email-http-${res.status}` }
  } catch {
    return { sent: false, reason: "email-request-failed" }
  }
}

async function logNotification(applicationId: string, detail: string) {
  await getSupabaseAdmin()
    .from("hiring_application_events")
    .insert({ application_id: applicationId, event_type: "notification_sent", actor: "system", detail })
}

function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://thinkeasyagency.com"
}

/** New submission: pipeline admin + schedule/report staff on instant mode. */
export async function notifyNewSubmission(app: {
  id: string
  confirmation_number: string
  roles: string[]
  source: string
  city: string | null
  updatedExisting: boolean
}) {
  if (!HIRING_EMAIL_DELIVERY_VERIFIED) return
  const { data: staff } = await getSupabaseAdmin()
    .from("hiring_staff_users")
    .select("email")
    .eq("active", true)
    .eq("notify_mode", "instant")
    .in("role", ["pipeline_admin", "schedule_report"])

  const subject = `${app.updatedExisting ? "Updated" : "New"} application ${app.confirmation_number}`
  // No applicant contact details in email: staff open the record in the dashboard.
  const text = [
    `${app.updatedExisting ? "An existing applicant re-applied" : "A new application was submitted"}.`,
    `Confirmation: ${app.confirmation_number}`,
    `Roles: ${app.roles.map(roleLabel).join(", ")}`,
    `City: ${app.city ?? "—"}`,
    `Source: ${app.source}`,
    "",
    `Open the dashboard: ${siteOrigin()}/admin/applications/${app.id}`,
  ].join("\n")

  for (const s of staff ?? []) {
    const r = await sendHiringEmail(s.email, subject, text)
    await logNotification(app.id, `new-submission to ${s.email}: ${r.sent ? "sent" : r.reason}`)
  }
}

export async function notifyAssignment(appId: string, confirmation: string | null, ownerHead: string) {
  if (!HIRING_EMAIL_DELIVERY_VERIFIED) return
  const { data: staff } = await getSupabaseAdmin()
    .from("hiring_staff_users")
    .select("email, notify_mode")
    .eq("active", true)
    .eq("owner_head", ownerHead)
  for (const s of staff ?? []) {
    if (s.notify_mode !== "instant") continue
    const r = await sendHiringEmail(
      s.email,
      `Application ${confirmation ?? ""} assigned to you`,
      `An application was assigned to you.\n\nOpen it: ${siteOrigin()}/admin/applications/${appId}`,
    )
    await logNotification(appId, `assignment to ${s.email}: ${r.sent ? "sent" : r.reason}`)
  }
}

export async function sendApplicantReceipt(email: string, confirmation: string, roles: string[]) {
  if (!HIRING_EMAIL_DELIVERY_VERIFIED) return { sent: false }
  return sendHiringEmail(
    email,
    `Your Think Easy application ${confirmation}`,
    [
      "Thanks for applying to Think Easy Agency.",
      "",
      `Confirmation number: ${confirmation}`,
      `Role(s): ${roles.map(roleLabel).join(", ")}`,
      "",
      NEXT_STEP_PROMISE,
      "Applying does not guarantee a role, campaign, start date, or pay rate. Any offer will be in writing.",
    ].join("\n"),
  )
}

export async function sendResumeLink(email: string, token: string) {
  return sendHiringEmail(
    email,
    "Finish your Think Easy application",
    [
      "Here is your link to finish your Think Easy Agency application.",
      "",
      `${siteOrigin()}/apply?resume=${token}`,
      "",
      "This link works for 7 days. Do not share it: anyone with the link can see and edit your answers.",
    ].join("\n"),
  )
}

/** Daily digest for staff who chose digest mode. */
export async function sendDailyDigest(): Promise<{ recipients: number; skipped?: string }> {
  if (!HIRING_EMAIL_DELIVERY_VERIFIED) return { recipients: 0, skipped: "email-delivery-not-verified" }
  const supabase = getSupabaseAdmin()
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const [{ data: staff }, { data: apps }] = await Promise.all([
    supabase.from("hiring_staff_users").select("email").eq("active", true).eq("notify_mode", "digest"),
    supabase
      .from("hiring_applications")
      .select("confirmation_number, roles, source, city")
      .eq("completed", true)
      .gte("submitted_at", since)
      .order("submitted_at"),
  ])
  if (!staff?.length) return { recipients: 0 }
  const lines = (apps ?? []).map(
    (a) => `${a.confirmation_number}  ${a.roles.map(roleLabel).join(", ")}  ${a.city ?? "—"}  (${a.source})`,
  )
  const text = [
    `${lines.length} application(s) submitted in the last 24 hours.`,
    "",
    ...lines,
    "",
    `Dashboard: ${siteOrigin()}/admin/applications`,
  ].join("\n")
  for (const s of staff) await sendHiringEmail(s.email, `Hiring digest: ${lines.length} new`, text)
  return { recipients: staff.length }
}
