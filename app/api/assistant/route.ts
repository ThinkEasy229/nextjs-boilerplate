import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  toUIMessageStream,
  type UIMessage,
} from "ai"
import { z } from "zod"

import { getSessionUser } from "@/lib/auth"
import { clientIp, rateLimitAll } from "@/lib/rate-limit"
import { canManageHr } from "@/lib/roles"
import { buildSystemPrompt } from "@/lib/assistant/knowledge"
import {
  getMyApplication,
  listAllApplications,
  listAssignedApplications,
  requiredFieldsMissing,
} from "@/lib/data"
import { CAMPAIGN_PACKAGES } from "@/lib/packages"
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/types"

// Support assistant responses may take a few steps (tool call + reply).
export const maxDuration = 30

const MAX_MESSAGES = 30
const MAX_TEXT_CHARS = 4000

/** Keeps only user/assistant text parts, so the client can't inject system prompts or fake tool results. */
function sanitizeMessages(input: unknown): UIMessage[] | null {
  if (!Array.isArray(input) || input.length === 0) return null
  const recent = input.slice(-MAX_MESSAGES)
  const cleaned: UIMessage[] = []
  for (const m of recent) {
    if (!m || typeof m !== "object") return null
    const { id, role, parts } = m as { id?: unknown; role?: unknown; parts?: unknown }
    if (role !== "user" && role !== "assistant") continue
    if (!Array.isArray(parts)) return null
    const textParts = parts
      .filter((p): p is { type: "text"; text: string } => p?.type === "text" && typeof p.text === "string")
      .map((p) => ({ type: "text" as const, text: p.text.slice(0, MAX_TEXT_CHARS) }))
    if (textParts.length === 0) continue
    cleaned.push({ id: typeof id === "string" ? id.slice(0, 100) : crypto.randomUUID(), role, parts: textParts })
  }
  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== "user") return null
  return cleaned
}

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 })
  }
  const messages = sanitizeMessages((body as { messages?: unknown } | null)?.messages)
  if (!messages) return Response.json({ error: "Invalid request." }, { status: 400 })

  // Resolve the caller server-side. All tool authorization is derived from this
  // session, never from anything the client sends, so a user cannot escalate by
  // editing the request body.
  const user = await getSessionUser()

  const ip = await clientIp()
  const allowed = await rateLimitAll(
    user
      ? [[`assistant-user:${user.userId}`, 3600, 120]]
      : [
          [`assistant-ip-10m:${ip}`, 600, 20],
          [`assistant-ip-day:${ip}`, 86_400, 100],
        ],
  )
  if (!allowed) {
    return Response.json({ error: "You've sent a lot of messages. Please wait a bit and try again." }, { status: 429 })
  }

  const result = streamText({
    model: "openai/gpt-4.1-mini",
    system: buildSystemPrompt(user),
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    maxOutputTokens: 800,
    tools: {
      // Public: campaign package catalog. Safe for anyone to read.
      getPackages: tool({
        description:
          "Return the current campaign packages and pricing that brands can buy. Use this whenever the user asks about packages, plans, pricing, or what a campaign costs.",
        inputSchema: z.object({}),
        execute: async () =>
          CAMPAIGN_PACKAGES.map((p) => ({
            name: p.name,
            price: p.priceMonthly ? `${p.priceLabel} ${p.priceUnit}` : `${p.priceLabel} (${p.priceUnit})`,
            tagline: p.tagline,
            bestFor: p.bestFor,
            features: p.features,
          })),
      }),

      // Applicant-scoped: the caller's OWN application only.
      lookupMyApplication: tool({
        description:
          "Look up the CURRENT signed-in user's own Brand Ambassador application: its status, whether it can still be edited, and which required fields are still missing before it can be submitted. Only call this for a signed-in applicant asking about their own application.",
        inputSchema: z.object({}),
        execute: async () => {
          if (!user) {
            return { error: "The user is not signed in, so there is no application to look up." }
          }
          const app = await getMyApplication(user)
          if (!app) {
            return {
              hasApplication: false,
              message: "No application found yet. The user can start one from the Apply page.",
            }
          }
          const missing = app.status === "draft" ? requiredFieldsMissing(app) : []
          return {
            hasApplication: true,
            status: app.status,
            statusLabel: STATUS_LABELS[app.status],
            editable: app.status === "draft",
            submittedAt: app.submitted_at,
            missingRequiredFields: missing,
            readyToSubmit: app.status === "draft" && missing.length === 0,
            onboardingStarted: Boolean(app.bamboohr_employee_id),
          }
        },
      }),

      // Staff-scoped: aggregate counts only, respecting the caller's visibility.
      getPipelineSummary: tool({
        description:
          "Return counts of applications by status that are visible to the current staff member (recruiters see only applications assigned to them; HR admins see all). Returns counts only, never personal applicant data. Only useful for recruiters and HR admins.",
        inputSchema: z.object({}),
        execute: async () => {
          if (!user) return { error: "Not signed in." }
          if (user.role !== "recruiter" && !canManageHr(user.role)) {
            return { error: "This summary is only available to recruiters and HR admins." }
          }

          const apps =
            canManageHr(user.role) ? await listAllApplications() : await listAssignedApplications(user)

          const counts: Record<string, number> = {}
          for (const a of apps) {
            const label = STATUS_LABELS[a.status as ApplicationStatus] ?? a.status
            counts[label] = (counts[label] ?? 0) + 1
          }
          return { scope: canManageHr(user.role) ? "all applications" : "your assigned applications", total: apps.length, byStatus: counts }
        },
      }),
    },
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
