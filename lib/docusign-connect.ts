import "server-only"

import { getToken, startAuthorization } from "@vercel/connect"
import { headers } from "next/headers"

export const DOCUSIGN_CONNECTOR = "docusign/think-easy-signature-service"
const DOCUSIGN_SCOPES = ["signature"]

export function getDocuSignToken(userId: string) {
  return getToken(DOCUSIGN_CONNECTOR, {
    subject: { type: "user", id: userId, issuer: "clerk" },
    scopes: DOCUSIGN_SCOPES,
  })
}

export async function startDocuSignAuthorization(userId: string) {
  const requestHeaders = await headers()
  const forwardedHost = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host")
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https"
  const origin = process.env.NODE_ENV !== "production" && process.env.V0_RUNTIME_URL
    ? process.env.V0_RUNTIME_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : `${protocol}://${forwardedHost}`

  return startAuthorization(
    DOCUSIGN_CONNECTOR,
    { subject: { type: "user", id: userId, issuer: "clerk" }, scopes: DOCUSIGN_SCOPES },
    { callbackUrl: `${origin}/owner?docusign=connected` },
  )
}
