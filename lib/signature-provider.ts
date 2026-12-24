import "server-only"

import { getTokenResponse } from "@vercel/connect"

import { DOCUSIGN_CONNECTOR } from "@/lib/docusign-connect"
import { GOOGLE_DRIVE_CONNECTOR } from "@/lib/google-drive-connect"

const docuSignParams = (userId: string) => ({ subject: { type: "user" as const, id: userId, issuer: "clerk" }, scopes: ["signature"] })
const driveParams = (userId: string) => ({ subject: { type: "user" as const, id: userId, issuer: "clerk" }, scopes: ["https://www.googleapis.com/auth/drive.file"] })

type DocuSignContext = { token: string; accountId: string; baseUri: string }

async function getDocuSignContext(userId: string): Promise<DocuSignContext> {
  const response = await getTokenResponse(DOCUSIGN_CONNECTOR, docuSignParams(userId))
  const metadata = response.metadata ?? {}
  const accountId = typeof metadata.account_id === "string" ? metadata.account_id : null
  const baseUri = typeof metadata.base_uri === "string" ? metadata.base_uri : null
  if (accountId && baseUri) return { token: response.token, accountId, baseUri }

  for (const host of ["https://account.docusign.com", "https://account-d.docusign.com"]) {
    const infoResponse = await fetch(`${host}/oauth/userinfo`, { headers: { Authorization: `Bearer ${response.token}` }, cache: "no-store" })
    if (!infoResponse.ok) continue
    const info = await infoResponse.json() as { accounts?: Array<{ account_id: string; base_uri: string; is_default?: boolean }> }
    const account = info.accounts?.find((item) => item.is_default) ?? info.accounts?.[0]
    if (account) return { token: response.token, accountId: account.account_id, baseUri: account.base_uri }
  }
  throw new Error("DocuSign account details are unavailable.")
}

async function docuSignFetch(userId: string, path: string, init?: RequestInit) {
  const context = await getDocuSignContext(userId)
  const response = await fetch(`${context.baseUri}/restapi/v2.1/accounts/${context.accountId}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${context.token}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  })
  if (!response.ok) throw new Error(`DocuSign request failed (${response.status}).`)
  return response
}

export async function sendTemplateEnvelope(input: { userId: string; templateId: string; roleName: string; recipientName: string; recipientEmail: string; subject: string; message?: string | null }) {
  const response = await docuSignFetch(input.userId, "/envelopes", {
    method: "POST",
    body: JSON.stringify({
      templateId: input.templateId,
      templateRoles: [{ email: input.recipientEmail, name: input.recipientName, roleName: input.roleName }],
      emailSubject: input.subject,
      emailBlurb: input.message || undefined,
      status: "sent",
    }),
  })
  return response.json() as Promise<{ envelopeId: string; status: string; statusDateTime?: string }>
}

export async function getEnvelopeStatus(userId: string, envelopeId: string) {
  const response = await docuSignFetch(userId, `/envelopes/${encodeURIComponent(envelopeId)}`)
  return response.json() as Promise<{ status: string; completedDateTime?: string; deliveredDateTime?: string }>
}

export async function archiveCompletedEnvelope(userId: string, envelopeId: string, fileName: string) {
  const pdfResponse = await docuSignFetch(userId, `/envelopes/${encodeURIComponent(envelopeId)}/documents/combined`, { headers: { Accept: "application/pdf" } })
  const pdf = await pdfResponse.arrayBuffer()
  const drive = await getTokenResponse(GOOGLE_DRIVE_CONNECTOR, driveParams(userId))
  const boundary = `think_easy_${crypto.randomUUID()}`
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: fileName })}\r\n`,
    `--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`,
    pdf,
    `\r\n--${boundary}--`,
  ])
  const upload = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink", {
    method: "POST",
    headers: { Authorization: `Bearer ${drive.token}`, "Content-Type": `multipart/related; boundary=${boundary}` },
    body,
  })
  if (!upload.ok) throw new Error(`Google Drive upload failed (${upload.status}).`)
  return upload.json() as Promise<{ id: string; webViewLink?: string }>
}
