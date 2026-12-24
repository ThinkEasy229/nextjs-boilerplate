"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { authorize } from "@/lib/auth"
import { startDocuSignAuthorization } from "@/lib/docusign-connect"
import { startGoogleDriveAuthorization } from "@/lib/google-drive-connect"
import { archiveCompletedEnvelope, getEnvelopeStatus, sendTemplateEnvelope } from "@/lib/signature-provider"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

const templateSchema = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(500).optional(),
  audience: z.enum(["client", "driver"]),
  providerTemplateId: z.string().trim().min(3).max(120),
})

const draftSchema = z.object({
  templateId: z.string().uuid(),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().max(2000).optional(),
  audience: z.enum(["client", "driver"]),
  recipientName: z.string().trim().min(2).max(120),
  recipientEmail: z.string().trim().email().max(254),
  recipientUserId: z.string().trim().max(120).optional(),
})

export async function startDocuSignAuthorizationAction() {
  const permission = await authorize(["hr_admin", "owner"])
  if (!permission.ok) return { ok: false as const, message: permission.error }

  try {
    const authorization = await startDocuSignAuthorization(permission.user.userId)
    return { ok: true as const, url: authorization.url }
  } catch {
    return { ok: false as const, message: "DocuSign authorization could not be started." }
  }
}

export async function startGoogleDriveAuthorizationAction() {
  const permission = await authorize(["hr_admin", "owner"])
  if (!permission.ok) return { ok: false as const, message: permission.error }
  try {
    const returnPath = permission.user.role === "owner" ? "/owner?drive=connected" : "/hr?drive=connected"
    const authorization = await startGoogleDriveAuthorization(permission.user.userId, returnPath)
    return { ok: true as const, url: authorization.url }
  } catch {
    return { ok: false as const, message: "Google Drive authorization could not be started." }
  }
}

export async function registerDocumentTemplateAction(formData: FormData) {
  const permission = await authorize(["hr_admin", "owner"])
  if (!permission.ok) return { ok: false as const, message: permission.error }
  const parsed = templateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false as const, message: "Check the template name and DocuSign template ID." }
  if (permission.user.role === "hr_admin" && parsed.data.audience !== "driver") return { ok: false as const, message: "HR may only configure driver templates." }
  const { error } = await getSupabaseAdmin().from("document_templates").insert({
    name: parsed.data.name,
    description: parsed.data.description || null,
    audience: parsed.data.audience,
    provider_template_id: parsed.data.providerTemplateId,
    created_by_clerk_id: permission.user.userId,
  })
  if (error) return { ok: false as const, message: "The DocuSign template could not be saved." }
  revalidatePath("/owner")
  revalidatePath("/hr")
  return { ok: true as const, message: "DocuSign template saved and ready for drafts." }
}

async function getAuthorizedEnvelope(envelopeId: string) {
  const permission = await authorize(["hr_admin", "owner"])
  if (!permission.ok) return { permission, envelope: null }
  const { data: envelope } = await getSupabaseAdmin().from("signature_envelopes").select("*, document_templates(provider_template_id), signature_recipients(*)").eq("id", envelopeId).maybeSingle()
  if (!envelope || (permission.user.role === "hr_admin" && envelope.audience !== "driver")) return { permission: { ok: false as const, error: "You do not have access to this document." }, envelope: null }
  return { permission, envelope }
}

export async function sendEnvelopeAction(envelopeId: string) {
  const parsedId = z.string().uuid().safeParse(envelopeId)
  if (!parsedId.success) return { ok: false as const, message: "Invalid document." }
  const { permission, envelope } = await getAuthorizedEnvelope(parsedId.data)
  if (!permission.ok) return { ok: false as const, message: permission.error }
  if (!envelope) return { ok: false as const, message: "Document not found." }
  if (envelope.status !== "draft") return { ok: false as const, message: "Only draft documents can be sent." }
  const template = Array.isArray(envelope.document_templates) ? envelope.document_templates[0] : envelope.document_templates
  const recipient = envelope.signature_recipients?.[0]
  if (!template?.provider_template_id || !recipient) return { ok: false as const, message: "The template or recipient is missing." }

  const db = getSupabaseAdmin()
  // Only the request that moves the envelope out of draft may call DocuSign, so it is sent once.
  const { data: claimed, error: claimError } = await db.from("signature_envelopes").update({ status: "queued", updated_at: new Date().toISOString() }).eq("id", envelope.id).eq("status", "draft").select("id")
  if (claimError) return { ok: false as const, message: "Could not start sending. Try again." }
  if (!claimed || claimed.length === 0) return { ok: false as const, message: "This document is already being sent." }
  try {
    const sent = await sendTemplateEnvelope({ userId: permission.user.userId, templateId: template.provider_template_id, roleName: "Signer", recipientName: recipient.name, recipientEmail: recipient.email, subject: envelope.subject, message: envelope.message })
    const now = new Date().toISOString()
    await db.from("signature_envelopes").update({ status: "sent", provider_envelope_id: sent.envelopeId, sent_at: now, updated_at: now, last_error: null }).eq("id", envelope.id)
    await db.from("signature_recipients").update({ status: "sent" }).eq("id", recipient.id)
    await db.from("signature_audit_events").insert({ envelope_id: envelope.id, recipient_id: recipient.id, event_type: "envelope.sent", actor_clerk_id: permission.user.userId, actor_email: permission.user.email, metadata: { provider_envelope_id: sent.envelopeId } })
    revalidatePath("/owner"); revalidatePath("/hr"); revalidatePath("/client"); revalidatePath("/driver")
    return { ok: true as const, message: "The DocuSign envelope was sent." }
  } catch (error) {
    const message = error instanceof Error ? error.message : "DocuSign sending failed."
    await db.from("signature_envelopes").update({ status: "error", last_error: message, updated_at: new Date().toISOString() }).eq("id", envelope.id)
    return { ok: false as const, message: "Sending failed. Reconnect DocuSign and verify the template role is named Signer." }
  }
}

export async function syncEnvelopeAction(envelopeId: string) {
  const parsedId = z.string().uuid().safeParse(envelopeId)
  if (!parsedId.success) return { ok: false as const, message: "Invalid document." }
  const { permission, envelope } = await getAuthorizedEnvelope(parsedId.data)
  if (!permission.ok) return { ok: false as const, message: permission.error }
  if (!envelope) return { ok: false as const, message: "Document not found." }
  if (!envelope.provider_envelope_id) return { ok: false as const, message: "This document has not been sent." }
  try {
    const status = await getEnvelopeStatus(permission.user.userId, envelope.provider_envelope_id)
    const normalized = status.status.toLowerCase()
    const allowed = ["sent", "delivered", "completed", "declined", "voided"]
    const nextStatus = allowed.includes(normalized) ? normalized : envelope.status
    const update: Record<string, string | null> = { status: nextStatus, updated_at: new Date().toISOString() }
    if (normalized === "completed") update.completed_at = status.completedDateTime ?? new Date().toISOString()
    const db = getSupabaseAdmin()
    await db.from("signature_envelopes").update(update).eq("id", envelope.id)
    if (normalized === "completed" && !envelope.archive_file_id) {
      const archive = await archiveCompletedEnvelope(permission.user.userId, envelope.provider_envelope_id, `${envelope.subject}-${envelope.id.slice(0, 8)}.pdf`)
      const now = new Date().toISOString()
      await db.from("signature_envelopes").update({ archived_at: now, archive_provider: "google_drive", archive_file_id: archive.id, archive_url: archive.webViewLink ?? `https://drive.google.com/open?id=${archive.id}`, updated_at: now }).eq("id", envelope.id)
      await db.from("signature_audit_events").insert({ envelope_id: envelope.id, event_type: "envelope.archived", actor_clerk_id: permission.user.userId, actor_email: permission.user.email, metadata: { drive_file_id: archive.id } })
    }
    await db.from("signature_audit_events").insert({ envelope_id: envelope.id, event_type: `envelope.${normalized}`, actor_clerk_id: permission.user.userId, actor_email: permission.user.email })
    revalidatePath("/owner"); revalidatePath("/hr"); revalidatePath("/client"); revalidatePath("/driver")
    return { ok: true as const, message: normalized === "completed" ? "Completed document archived to Google Drive." : `DocuSign status updated to ${normalized}.` }
  } catch {
    return { ok: false as const, message: "Status sync failed. Reconnect DocuSign and Google Drive, then try again." }
  }
}

export async function createEnvelopeDraftAction(formData: FormData) {
  const permission = await authorize(["hr_admin", "owner"])
  if (!permission.ok) return { ok: false, message: permission.error }
  const parsed = draftSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: "Check the document and recipient details." }
  if (permission.user.role === "hr_admin" && parsed.data.audience !== "driver") {
    return { ok: false, message: "HR may only create driver documents." }
  }

  const db = getSupabaseAdmin()
  const { data: template } = await db.from("document_templates").select("id,audience,is_active").eq("id", parsed.data.templateId).eq("audience", parsed.data.audience).eq("is_active", true).maybeSingle()
  if (!template) return { ok: false, message: "Choose an active DocuSign template for this audience." }
  const { data: envelope, error } = await db.from("signature_envelopes").insert({
    template_id: template.id,
    subject: parsed.data.subject,
    message: parsed.data.message || null,
    audience: parsed.data.audience,
    status: "draft",
    created_by_clerk_id: permission.user.userId,
  }).select("id").single()
  if (error || !envelope) return { ok: false, message: "The document draft could not be created." }

  const { error: recipientError } = await db.from("signature_recipients").insert({
    envelope_id: envelope.id,
    clerk_user_id: parsed.data.recipientUserId || null,
    email: parsed.data.recipientEmail.toLowerCase(),
    name: parsed.data.recipientName,
    recipient_type: parsed.data.audience,
  })
  if (recipientError) {
    await db.from("signature_envelopes").delete().eq("id", envelope.id)
    return { ok: false, message: "The recipient could not be assigned." }
  }
  await db.from("signature_audit_events").insert({ envelope_id: envelope.id, event_type: "draft.created", actor_clerk_id: permission.user.userId, actor_email: permission.user.email })
  revalidatePath("/owner")
  revalidatePath("/hr")
  return { ok: true, message: "Document draft created. Connect DocuSign to send it." }
}
