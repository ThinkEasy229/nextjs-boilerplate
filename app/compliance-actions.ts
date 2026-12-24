"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

import { getSessionUser, requireUser } from "@/lib/auth"
import { canManageHr, isEmployeeRole, isStaffRole, type Role } from "@/lib/roles"
import { getPolicy, requiredPoliciesFor } from "@/lib/policies"
import {
  addTicketMessage,
  createTicket,
  recordAcceptance,
  setTicketStatus,
  ticketBelongsTo,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/compliance-data"

type ActionState = { ok: boolean; error?: string; message?: string }

/** The portal audience must come from the caller's role, not from what the browser claims. */
function roleMatchesAudience(role: Role, audience: unknown): audience is "driver" | "client" {
  if (audience !== "driver" && audience !== "client") return false
  if (role === "owner") return true
  if (audience === "client") return role === "client"
  return role === "driver" || isEmployeeRole(role)
}
const WRONG_PORTAL = "This action isn't available for your account type."

/* -------------------------------------------------------------------------- */
/* Policy acceptance                                                          */
/* -------------------------------------------------------------------------- */

/** Records acceptance of every required policy for the caller's portal audience. */
export async function acceptPoliciesAction(
  audience: "driver" | "client",
  slugs: string[],
): Promise<ActionState> {
  const user = await requireUser()
  if (!roleMatchesAudience(user.role, audience)) return { ok: false, error: WRONG_PORTAL }
  if (!Array.isArray(slugs)) return { ok: false, error: "Please agree to all of the listed policies to continue." }

  const required = requiredPoliciesFor(audience)
  const requiredSlugs = new Set(required.map((p) => p.slug))
  // Only accept the policies actually required for this audience.
  const toAccept = required.filter((p) => slugs.includes(p.slug) && requiredSlugs.has(p.slug))

  if (toAccept.length !== required.length) {
    return { ok: false, error: "Please agree to all of the listed policies to continue." }
  }

  const hdrs = await headers()
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null
  const ua = hdrs.get("user-agent") ?? null

  try {
    for (const policy of toAccept) {
      await recordAcceptance({
        clerkUserId: user.userId,
        audience,
        policySlug: policy.slug,
        policyVersion: policy.version,
        policyTitle: policy.title,
        acceptedName: user.fullName,
        acceptedEmail: user.email,
        ipAddress: ip,
        userAgent: ua,
      })
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not record acceptance." }
  }

  revalidatePath(audience === "driver" ? "/driver" : "/client")
  return { ok: true, message: "Thank you — your agreement has been recorded." }
}

/* -------------------------------------------------------------------------- */
/* Support tickets                                                            */
/* -------------------------------------------------------------------------- */

export async function createTicketAction(
  audience: "driver" | "client",
  input: { category: string; subject: string; message: string },
): Promise<ActionState> {
  const user = await requireUser()
  if (!roleMatchesAudience(user.role, audience)) return { ok: false, error: WRONG_PORTAL }

  const subject = input.subject?.trim()
  const message = input.message?.trim()
  const category = input.category?.trim()

  if (!subject || subject.length < 3) return { ok: false, error: "Please add a short subject." }
  if (!message || message.length < 10) return { ok: false, error: "Please describe the issue in a little more detail." }
  if (!category) return { ok: false, error: "Please choose a category." }

  try {
    const ticket = await createTicket({
      reporterClerkId: user.userId,
      reporterRole: audience,
      reporterName: user.fullName,
      reporterEmail: user.email,
      category,
      subject,
      message,
    })
    revalidatePath(audience === "driver" ? "/driver" : "/client")
    return { ok: true, message: `Ticket ${ticket.ticket_ref} created. Our team will follow up soon.` }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not create ticket." }
  }
}

/** Reporter replies to their own ticket. */
export async function replyToMyTicketAction(
  audience: "driver" | "client",
  ticketId: string,
  body: string,
): Promise<ActionState> {
  const user = await requireUser()
  if (!roleMatchesAudience(user.role, audience)) return { ok: false, error: WRONG_PORTAL }
  const text = body?.trim()
  if (!text) return { ok: false, error: "Message can't be empty." }

  const owns = await ticketBelongsTo(ticketId, user.userId)
  if (!owns) return { ok: false, error: "You can only reply to your own tickets." }

  try {
    await addTicketMessage({
      ticketId,
      authorClerkId: user.userId,
      authorRole: audience,
      authorName: user.fullName,
      body: text,
    })
    revalidatePath(audience === "driver" ? "/driver" : "/client")
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not send message." }
  }
}

/* ----------------------------- Staff-only ops ----------------------------- */

export async function staffReplyToTicketAction(
  ticketId: string,
  body: string,
  newStatus?: TicketStatus,
): Promise<ActionState> {
  const user = await getSessionUser()
  if (!user || !isStaffRole(user.role)) return { ok: false, error: "Not authorized." }

  const text = body?.trim()
  if (!text) return { ok: false, error: "Message can't be empty." }

  try {
    await addTicketMessage({
      ticketId,
      authorClerkId: user.userId,
      authorRole: "staff",
      authorName: user.fullName ?? "Think Easy Support",
      body: text,
      newStatus,
    })
    revalidatePath("/ops/support")
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not send reply." }
  }
}

export async function updateTicketStatusAction(
  ticketId: string,
  status: TicketStatus,
): Promise<ActionState> {
  const user = await getSessionUser()
  if (!user || !isStaffRole(user.role)) return { ok: false, error: "Not authorized." }

  try {
    await setTicketStatus(ticketId, status)
    revalidatePath("/ops/support")
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not update status." }
  }
}

export async function updateTicketPriorityAction(
  _ticketId: string,
  _priority: TicketPriority,
): Promise<ActionState> {
  // Reserved for future use; priority currently set at creation.
  const user = await getSessionUser()
  if (!user || !canManageHr(user.role)) return { ok: false, error: "Not authorized." }
  return { ok: true }
}
