import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import type { ReviewRequest, ReviewSmsStatus } from "@/lib/types"

const TABLE = "review_requests"

export interface NewReviewRequest {
  customer_name: string
  phone: string
  sent_by_clerk_id: string
  lead_id?: string | null
  sms_status: ReviewSmsStatus
  fail_reason?: string | null
}

export async function createReviewRequest(input: NewReviewRequest): Promise<ReviewRequest> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      customer_name: input.customer_name,
      phone: input.phone,
      sent_by_clerk_id: input.sent_by_clerk_id,
      lead_id: input.lead_id ?? null,
      sms_status: input.sms_status,
      fail_reason: input.fail_reason ?? null,
    })
    .select("*")
    .single()

  if (error) throw new Error(`Failed to create review request: ${error.message}`)
  return data as ReviewRequest
}

export async function listReviewRequests(limit = 100): Promise<ReviewRequest[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) throw new Error(`Failed to list review requests: ${error.message}`)
  return (data ?? []) as ReviewRequest[]
}

/** How many review texts were sent successfully in the last N days. */
export async function countReviewsSentSince(days = 30): Promise<number> {
  const supabase = getSupabaseAdmin()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  const { count, error } = await supabase
    .from(TABLE)
    .select("*", { count: "exact", head: true })
    .eq("sms_status", "sent")
    .gte("created_at", since)

  if (error) throw new Error(`Failed to count review requests: ${error.message}`)
  return count ?? 0
}
