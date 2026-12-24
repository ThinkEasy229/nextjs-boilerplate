import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"

export type DocumentAudience = "client" | "driver"
export type EnvelopeStatus = "draft" | "queued" | "sent" | "delivered" | "completed" | "declined" | "voided" | "error"

export interface DocumentTemplate {
  id: string
  name: string
  description: string | null
  audience: DocumentAudience
  provider_template_id: string | null
  version: number
  is_active: boolean
}

export interface SignatureEnvelope {
  id: string
  subject: string
  message: string | null
  audience: DocumentAudience
  status: EnvelopeStatus
  provider_envelope_id: string | null
  archive_url: string | null
  sent_at: string | null
  completed_at: string | null
  created_at: string
  signature_recipients: Array<{ id: string; clerk_user_id: string | null; email: string; name: string; recipient_type: DocumentAudience; status: string; signed_at: string | null }>
}

export async function listDocumentTemplates(audience?: DocumentAudience): Promise<DocumentTemplate[]> {
  let query = getSupabaseAdmin().from("document_templates").select("id,name,description,audience,provider_template_id,version,is_active").eq("is_active", true).order("name")
  if (audience) query = query.eq("audience", audience)
  const { data, error } = await query
  if (error) throw new Error("Could not load signature templates.")
  return (data ?? []) as DocumentTemplate[]
}

export async function listManagedEnvelopes(audience?: DocumentAudience): Promise<SignatureEnvelope[]> {
  let query = getSupabaseAdmin().from("signature_envelopes").select("*, signature_recipients(*)").order("created_at", { ascending: false })
  if (audience) query = query.eq("audience", audience)
  const { data, error } = await query
  if (error) throw new Error("Could not load signature documents.")
  return (data ?? []) as SignatureEnvelope[]
}

export async function listRecipientEnvelopes(userId: string, email: string | null): Promise<SignatureEnvelope[]> {
  const db = getSupabaseAdmin()
  const byUser = await db.from("signature_recipients").select("envelope_id").eq("clerk_user_id", userId)
  if (byUser.error) throw new Error("Could not load your documents.")
  const matches = [...(byUser.data ?? [])]
  // Match the email exactly (case-insensitive), with filter syntax and wildcards escaped,
  // instead of building a PostgREST `or` filter from the raw address.
  if (email && email.length <= 254) {
    const literal = email.replace(/[\\%_]/g, (c) => `\\${c}`)
    const byEmail = await db.from("signature_recipients").select("envelope_id").ilike("email", literal)
    if (byEmail.error) throw new Error("Could not load your documents.")
    matches.push(...(byEmail.data ?? []))
  }
  const ids = [...new Set(matches.map((row) => row.envelope_id))]
  if (!ids.length) return []
  const { data, error } = await getSupabaseAdmin().from("signature_envelopes").select("*, signature_recipients(*)").in("id", ids).order("created_at", { ascending: false })
  if (error) throw new Error("Could not load your documents.")
  const normalizedEmail = email?.toLowerCase()
  return ((data ?? []) as SignatureEnvelope[]).map((envelope) => ({
    ...envelope,
    signature_recipients: envelope.signature_recipients.filter((recipient) =>
      recipient.clerk_user_id === userId || Boolean(normalizedEmail && recipient.email.toLowerCase() === normalizedEmail),
    ),
  }))
}
