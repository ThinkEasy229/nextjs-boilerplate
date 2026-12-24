import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { requiredPoliciesFor, type Policy } from "@/lib/policies"

/* ========================================================================== */
/* Policy acceptances                                                         */
/* ========================================================================== */

export interface PolicyAcceptance {
  policy_slug: string
  policy_version: string
  policy_title: string
  accepted_at: string
}

/** All acceptances recorded for a Clerk user. */
export async function getAcceptancesForUser(clerkUserId: string): Promise<PolicyAcceptance[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("policy_acceptances")
    .select("policy_slug, policy_version, policy_title, accepted_at")
    .eq("clerk_user_id", clerkUserId)

  if (error) {
    console.log("[v0] getAcceptancesForUser error:", error.message)
    return []
  }
  return data ?? []
}

export interface PolicyAcceptanceStatus {
  policy: Policy
  accepted: boolean
  acceptedAt: string | null
}

/**
 * Returns each required policy for the audience alongside whether THIS user has
 * accepted its CURRENT version. Used to gate the portal until all are accepted.
 */
export async function getPolicyStatus(
  clerkUserId: string,
  audience: "driver" | "client",
): Promise<{ items: PolicyAcceptanceStatus[]; allAccepted: boolean }> {
  const required = requiredPoliciesFor(audience)
  const accepted = await getAcceptancesForUser(clerkUserId)

  const items = required.map((policy) => {
    const match = accepted.find((a) => a.policy_slug === policy.slug && a.policy_version === policy.version)
    return {
      policy,
      accepted: Boolean(match),
      acceptedAt: match?.accepted_at ?? null,
    }
  })

  return { items, allAccepted: items.every((i) => i.accepted) }
}

export interface RecordAcceptanceInput {
  clerkUserId: string
  audience: "driver" | "client"
  policySlug: string
  policyVersion: string
  policyTitle: string
  acceptedName?: string | null
  acceptedEmail?: string | null
  ipAddress?: string | null
  userAgent?: string | null
}

export async function recordAcceptance(input: RecordAcceptanceInput): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("policy_acceptances").upsert(
    {
      clerk_user_id: input.clerkUserId,
      audience: input.audience,
      policy_slug: input.policySlug,
      policy_version: input.policyVersion,
      policy_title: input.policyTitle,
      accepted_name: input.acceptedName ?? null,
      accepted_email: input.acceptedEmail ?? null,
      ip_address: input.ipAddress ?? null,
      user_agent: input.userAgent ?? null,
      accepted_at: new Date().toISOString(),
    },
    { onConflict: "clerk_user_id,policy_slug,policy_version" },
  )
  if (error) {
    console.log("[v0] recordAcceptance error:", error.message)
    throw new Error("Could not record your acceptance. Please try again.")
  }
}

/* ========================================================================== */
/* Support tickets                                                            */
/* ========================================================================== */

export type TicketStatus = "open" | "in_progress" | "waiting" | "resolved" | "closed"
export type TicketPriority = "low" | "normal" | "high" | "urgent"

export interface SupportTicket {
  id: string
  ticket_ref: string
  reporter_clerk_id: string
  reporter_role: "driver" | "client"
  reporter_name: string | null
  reporter_email: string | null
  category: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  assigned_to_clerk_id: string | null
  created_at: string
  updated_at: string
}

export interface TicketMessage {
  id: string
  ticket_id: string
  author_clerk_id: string
  author_role: "driver" | "client" | "staff"
  author_name: string | null
  body: string
  created_at: string
}

const TICKET_COLS =
  "id, ticket_ref, reporter_clerk_id, reporter_role, reporter_name, reporter_email, category, subject, status, priority, assigned_to_clerk_id, created_at, updated_at"

function makeTicketRef(): string {
  const n = Math.floor(100000 + Math.random() * 900000)
  return `TE-${n}`
}

export interface CreateTicketInput {
  reporterClerkId: string
  reporterRole: "driver" | "client"
  reporterName?: string | null
  reporterEmail?: string | null
  category: string
  subject: string
  message: string
  priority?: TicketPriority
}

export async function createTicket(input: CreateTicketInput): Promise<SupportTicket> {
  const supabase = getSupabaseAdmin()
  const ticket_ref = makeTicketRef()

  const { data, error } = await supabase
    .from("support_tickets")
    .insert({
      ticket_ref,
      reporter_clerk_id: input.reporterClerkId,
      reporter_role: input.reporterRole,
      reporter_name: input.reporterName ?? null,
      reporter_email: input.reporterEmail ?? null,
      category: input.category,
      subject: input.subject,
      priority: input.priority ?? "normal",
    })
    .select(TICKET_COLS)
    .single()

  if (error || !data) {
    console.log("[v0] createTicket error:", error?.message)
    throw new Error("Could not create your ticket. Please try again.")
  }

  // Seed the thread with the reporter's opening message.
  await supabase.from("support_ticket_messages").insert({
    ticket_id: data.id,
    author_clerk_id: input.reporterClerkId,
    author_role: input.reporterRole,
    author_name: input.reporterName ?? null,
    body: input.message,
  })

  return data as SupportTicket
}

/** Tickets raised by a specific reporter (their own view). */
export async function getTicketsForReporter(clerkUserId: string): Promise<SupportTicket[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("support_tickets")
    .select(TICKET_COLS)
    .eq("reporter_clerk_id", clerkUserId)
    .order("updated_at", { ascending: false })

  if (error) {
    console.log("[v0] getTicketsForReporter error:", error.message)
    return []
  }
  return (data ?? []) as SupportTicket[]
}

/** All tickets (staff view), optionally filtered by status. */
export async function getAllTickets(status?: TicketStatus): Promise<SupportTicket[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase.from("support_tickets").select(TICKET_COLS).order("updated_at", { ascending: false })
  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) {
    console.log("[v0] getAllTickets error:", error.message)
    return []
  }
  return (data ?? []) as SupportTicket[]
}

export async function getTicketMessages(ticketId: string): Promise<TicketMessage[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("support_ticket_messages")
    .select("id, ticket_id, author_clerk_id, author_role, author_name, body, created_at")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true })

  if (error) {
    console.log("[v0] getTicketMessages error:", error.message)
    return []
  }
  return (data ?? []) as TicketMessage[]
}

export interface AddMessageInput {
  ticketId: string
  authorClerkId: string
  authorRole: "driver" | "client" | "staff"
  authorName?: string | null
  body: string
  /** New status to set when staff replies (e.g. in_progress / resolved). */
  newStatus?: TicketStatus
}

export async function addTicketMessage(input: AddMessageInput): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("support_ticket_messages").insert({
    ticket_id: input.ticketId,
    author_clerk_id: input.authorClerkId,
    author_role: input.authorRole,
    author_name: input.authorName ?? null,
    body: input.body,
  })
  if (error) {
    console.log("[v0] addTicketMessage error:", error.message)
    throw new Error("Could not send your message. Please try again.")
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (input.newStatus) patch.status = input.newStatus
  await supabase.from("support_tickets").update(patch).eq("id", input.ticketId)
}

export async function setTicketStatus(ticketId: string, status: TicketStatus): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("support_tickets")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", ticketId)
  if (error) {
    console.log("[v0] setTicketStatus error:", error.message)
    throw new Error("Could not update the ticket.")
  }
}

/** Verify a ticket belongs to a reporter (authorization guard for actions). */
export async function ticketBelongsTo(ticketId: string, clerkUserId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("support_tickets")
    .select("id")
    .eq("id", ticketId)
    .eq("reporter_clerk_id", clerkUserId)
    .maybeSingle()
  if (error) {
    console.log("[v0] ticketBelongsTo error:", error.message)
    return false
  }
  return Boolean(data)
}
