import "server-only"

import { getToken, startAuthorization } from "@vercel/connect"
import { headers } from "next/headers"

export const GOOGLE_DRIVE_CONNECTOR = "google/think-easy-signed-document-archive"
const GOOGLE_DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive.file"]

function params(userId: string) {
  return { subject: { type: "user" as const, id: userId, issuer: "clerk" }, scopes: GOOGLE_DRIVE_SCOPES }
}

export function getGoogleDriveToken(userId: string) {
  return getToken(GOOGLE_DRIVE_CONNECTOR, params(userId))
}

export async function startGoogleDriveAuthorization(userId: string, returnPath: string) {
  const requestHeaders = await headers()
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host")
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https"
  const origin = process.env.NODE_ENV !== "production" && process.env.V0_RUNTIME_URL
    ? process.env.V0_RUNTIME_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : `${protocol}://${host}`

  return startAuthorization(GOOGLE_DRIVE_CONNECTOR, params(userId), { callbackUrl: `${origin}${returnPath}` })
}
