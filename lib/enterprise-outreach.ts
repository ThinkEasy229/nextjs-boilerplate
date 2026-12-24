import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"

export type ProspectSegment = "regional_fleet" | "delivery_platform" | "national_retailer"
export type ProspectStage = "research" | "qualified" | "drafted" | "approved" | "contacted" | "meeting" | "proposal" | "won" | "lost"

export type EnterpriseProspect = {
  id: string
  company_name: string
  segment: ProspectSegment
  website: string | null
  contact_name: string | null
  contact_role: string | null
  contact_email: string | null
  contact_phone: string | null
  source_url: string | null
  fit_rationale: string | null
  campaign_hypothesis: string | null
  stage: ProspectStage
  next_action: string | null
  next_action_at: string | null
  last_touch_at: string | null
  do_not_contact: boolean
  created_at: string
}

export type OutreachDraft = {
  id: string
  prospect_id: string
  channel: "email" | "call_brief" | "voicemail" | "follow_up"
  subject: string | null
  body: string
  source_urls: string[]
  status: "draft" | "approved" | "rejected" | "sent" | "failed"
  approved_at: string | null
  sent_at: string | null
  created_at: string
}

export async function getEnterpriseOutreachData() {
  const db = getSupabaseAdmin()
  const [{ data: prospects, error: prospectError }, { data: drafts, error: draftError }] = await Promise.all([
    db.from("enterprise_prospects").select("*").order("updated_at", { ascending: false }),
    db.from("enterprise_outreach_drafts").select("*").order("created_at", { ascending: false }),
  ])
  if (prospectError) throw prospectError
  if (draftError) throw draftError
  return { prospects: (prospects ?? []) as EnterpriseProspect[], drafts: (drafts ?? []) as OutreachDraft[] }
}
