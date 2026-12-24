import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import type { Lead, LeadInterest, LeadStatus } from "@/lib/types"

const TABLE = "leads"

export interface NewLead {
  name: string
  business_name?: string | null
  email?: string | null
  phone?: string | null
  interest: LeadInterest
  message?: string | null
  city?: string | null
  state_code?: string | null
  source?: string
  vehicle_count?: string | null
  campaign_budget?: string | null
  referrer_name?: string | null
  referrer_email?: string | null
  referrer_phone?: string | null
}

export async function createLead(input: NewLead): Promise<Lead> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      name: input.name,
      business_name: input.business_name ?? null,
      email: input.email ?? null,
      phone: input.phone ?? null,
      interest: input.interest,
      message: input.message ?? null,
      city: input.city ?? null,
      state_code: input.state_code ?? null,
      source: input.source ?? "free-mockup",
      vehicle_count: input.vehicle_count ?? null,
      campaign_budget: input.campaign_budget ?? null,
      referrer_name: input.referrer_name ?? null,
      referrer_email: input.referrer_email ?? null,
      referrer_phone: input.referrer_phone ?? null,
    })
    .select("*")
    .single()

  if (error) throw new Error(`Failed to create lead: ${error.message}`)
  return data as Lead
}

export async function markLeadNotified(id: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  await supabase.from(TABLE).update({ notified: true, updated_at: new Date().toISOString() }).eq("id", id)
}

export async function listLeads(): Promise<Lead[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from(TABLE).select("*").order("created_at", { ascending: false })
  if (error) throw new Error(`Failed to list leads: ${error.message}`)
  return (data ?? []) as Lead[]
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from(TABLE)
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw new Error(`Failed to update lead: ${error.message}`)
}
