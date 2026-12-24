'use server'

import { createHash } from "node:crypto"
import { generateText, Output } from "ai"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import { authorize } from "@/lib/auth"
import { sendEmail } from "@/lib/notify"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

const prospectSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  segment: z.enum(["regional_fleet", "delivery_platform", "national_retailer"]),
  website: z.string().trim().url().optional().or(z.literal("")),
  contactName: z.string().trim().max(100).optional(),
  contactRole: z.string().trim().max(100).optional(),
  contactEmail: z.string().trim().email().optional().or(z.literal("")),
  contactPhone: z.string().trim().max(30).optional(),
  sourceUrl: z.string().trim().url(),
  fitRationale: z.string().trim().min(20).max(1200),
  campaignHypothesis: z.string().trim().min(20).max(1200),
})

const draftOutput = z.object({
  subject: z.string().max(120),
  email: z.string().max(3000),
  callBrief: z.string().max(3000),
  voicemail: z.string().max(1000),
  followUp: z.string().max(2000),
})

function hashContent(subject: string | null, body: string) {
  return createHash("sha256").update(`${subject ?? ""}\n${body}`).digest("hex")
}

async function owner() {
  const result = await authorize(["owner"])
  if (!result.ok) throw new Error(result.error)
  return result.user
}

export async function createProspect(formData: FormData) {
  const user = await owner()
  const parsed = prospectSchema.safeParse({
    companyName: formData.get("companyName"), segment: formData.get("segment"), website: formData.get("website"),
    contactName: formData.get("contactName"), contactRole: formData.get("contactRole"), contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone"), sourceUrl: formData.get("sourceUrl"), fitRationale: formData.get("fitRationale"),
    campaignHypothesis: formData.get("campaignHypothesis"),
  })
  if (!parsed.success) throw new Error("Complete the required prospect fields with a valid public source URL.")
  const value = parsed.data
  const { error } = await getSupabaseAdmin().from("enterprise_prospects").insert({
    company_name: value.companyName, segment: value.segment, website: value.website || null, contact_name: value.contactName || null,
    contact_role: value.contactRole || null, contact_email: value.contactEmail || null, contact_phone: value.contactPhone || null,
    source_url: value.sourceUrl, fit_rationale: value.fitRationale, campaign_hypothesis: value.campaignHypothesis,
    stage: "qualified", created_by_clerk_id: user.userId,
  })
  if (error) throw error
  revalidatePath("/owner")
}

export async function generateOutreachDraft(prospectId: string) {
  const user = await owner()
  const db = getSupabaseAdmin()
  const { data: prospect, error } = await db.from("enterprise_prospects").select("*").eq("id", prospectId).single()
  if (error || !prospect) throw new Error("Prospect not found.")
  if (prospect.do_not_contact) throw new Error("This account is marked do not contact.")

  const { output } = await generateText({
    model: "openai/gpt-5.4-mini",
    output: Output.object({ schema: draftOutput }),
    system: "You draft truthful B2B outreach for Think Easy Agency. Never claim a relationship, private knowledge, guaranteed outcomes, or facts not supplied. Calls are human-led. Keep the email concise, respectful, personalized, and easy to decline. The call brief must include an opener, 4 discovery questions, 3 objections, and a proposed local-market pilot. State that media, printing, vehicles, installation, permits, and production are pass-through costs where applicable.",
    prompt: `Company: ${prospect.company_name}\nSegment: ${prospect.segment}\nContact: ${prospect.contact_name ?? "Unknown"}, ${prospect.contact_role ?? "Unknown role"}\nPublic source supplied by owner: ${prospect.source_url}\nOwner's fit rationale: ${prospect.fit_rationale}\nCampaign hypothesis: ${prospect.campaign_hypothesis}\nApproved starting anchors: strategy $1,500; billboard launch $3,500 plus media; mobile campaign $2,500 plus vehicle/media; wrap management $2,000 plus production/installation; coordination from $750/month. Draft an exploratory pilot outreach package.`,
  })
  if (!output) throw new Error("Could not generate an outreach package.")

  const rows = [
    { channel: "email", subject: output.subject, body: output.email },
    { channel: "call_brief", subject: null, body: output.callBrief },
    { channel: "voicemail", subject: null, body: output.voicemail },
    { channel: "follow_up", subject: `Follow-up: ${output.subject}`, body: output.followUp },
  ].map((item) => ({ ...item, prospect_id: prospectId, source_urls: [prospect.source_url], status: "draft", content_hash: hashContent(item.subject, item.body), created_by_clerk_id: user.userId }))
  const { error: insertError } = await db.from("enterprise_outreach_drafts").insert(rows)
  if (insertError) throw insertError
  await Promise.all([
    db.from("enterprise_prospects").update({ stage: "drafted", updated_at: new Date().toISOString() }).eq("id", prospectId),
    db.from("enterprise_outreach_activities").insert({ prospect_id: prospectId, activity_type: "research", detail: "Owner generated a sourced outreach package.", actor_clerk_id: user.userId }),
  ])
  revalidatePath("/owner")
}

export async function approveDraft(draftId: string) {
  const user = await owner()
  const db = getSupabaseAdmin()
  const { data: draft, error } = await db.from("enterprise_outreach_drafts").select("*").eq("id", draftId).single()
  if (error || !draft) throw new Error("Draft not found.")
  if (draft.channel !== "email") throw new Error("Only email drafts require send approval.")
  const approvedAt = new Date().toISOString()
  const { error: updateError } = await db.from("enterprise_outreach_drafts").update({ status: "approved", approved_by_clerk_id: user.userId, approved_at: approvedAt }).eq("id", draftId).eq("status", "draft")
  if (updateError) throw updateError
  await db.from("enterprise_outreach_activities").insert({ prospect_id: draft.prospect_id, draft_id: draftId, activity_type: "approval", detail: "Owner approved this exact email content.", actor_clerk_id: user.userId })
  revalidatePath("/owner")
}

export async function sendApprovedDraft(draftId: string) {
  const user = await owner()
  const db = getSupabaseAdmin()
  const { data: draft, error } = await db.from("enterprise_outreach_drafts").select("*, enterprise_prospects(*)").eq("id", draftId).single()
  if (error || !draft) throw new Error("Draft not found.")
  const prospect = draft.enterprise_prospects
  if (draft.status !== "approved" || !draft.approved_at || draft.channel !== "email") throw new Error("A fresh owner approval is required before sending.")
  if (!prospect?.contact_email || prospect.do_not_contact) throw new Error("Verified recipient email is missing or this account is suppressed.")
  if (hashContent(draft.subject, draft.body) !== draft.content_hash) throw new Error("Draft changed after approval. Review and approve it again.")
  const domain = prospect.contact_email.split("@")[1]?.toLowerCase()
  const { data: suppressions } = await db.from("enterprise_suppressions").select("email,domain").or(`email.eq.${prospect.contact_email},domain.eq.${domain}`)
  if (suppressions?.length) throw new Error("This recipient or domain is on the suppression list.")

  const claimedAt = new Date().toISOString()
  const { data: claimed } = await db.from("enterprise_outreach_drafts").update({ status: "sent", sent_at: claimedAt }).eq("id", draftId).eq("status", "approved").select("id").maybeSingle()
  if (!claimed) throw new Error("This draft was already sent or its approval is no longer current.")

  const result = await sendEmail({ to: prospect.contact_email, subject: draft.subject || "A local-market campaign idea", text: `${draft.body}\n\nIf you would prefer not to hear from Think Easy Agency again, reply with “opt out.”` })
  const status = result.sent ? "sent" : "failed"
  await Promise.all([
    result.sent ? Promise.resolve() : db.from("enterprise_outreach_drafts").update({ status: "failed", sent_at: null }).eq("id", draftId).eq("status", "sent"),
    db.from("enterprise_prospects").update({ stage: result.sent ? "contacted" : "approved", last_touch_at: result.sent ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", prospect.id),
    db.from("enterprise_outreach_activities").insert({ prospect_id: prospect.id, draft_id: draftId, activity_type: result.sent ? "email_sent" : "email_failed", detail: result.sent ? `Approved email sent to ${prospect.contact_email}.` : `Email failed: ${result.reason ?? "unknown"}.`, actor_clerk_id: user.userId }),
  ])
  if (!result.sent) throw new Error("The approved email could not be sent. Check the sending-domain configuration.")
  revalidatePath("/owner")
}

export async function suppressProspect(prospectId: string) {
  const user = await owner()
  const db = getSupabaseAdmin()
  const { data: prospect, error } = await db.from("enterprise_prospects").select("contact_email,contact_phone").eq("id", prospectId).single()
  if (error || !prospect) throw new Error("Prospect not found.")
  const domain = prospect.contact_email?.split("@")[1]?.toLowerCase() ?? null
  await Promise.all([
    db.from("enterprise_prospects").update({ do_not_contact: true, updated_at: new Date().toISOString() }).eq("id", prospectId),
    db.from("enterprise_suppressions").insert({ email: prospect.contact_email, domain, phone: prospect.contact_phone, reason: "Owner marked account do not contact", created_by_clerk_id: user.userId }),
    db.from("enterprise_outreach_activities").insert({ prospect_id: prospectId, activity_type: "opt_out", detail: "Account added to suppression list.", actor_clerk_id: user.userId }),
  ])
  revalidatePath("/owner")
}
