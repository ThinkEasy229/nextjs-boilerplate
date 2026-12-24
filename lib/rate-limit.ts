import "server-only"

import { createHash } from "node:crypto"
import { headers } from "next/headers"

import { getSupabaseAdmin } from "@/lib/supabase/admin"

/**
 * Best available client IP. On Vercel `x-real-ip` is set by the platform and
 * cannot be supplied by the client, so it is preferred over `x-forwarded-for`.
 */
export async function clientIp(): Promise<string> {
  const h = await headers()
  return h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
}

/**
 * Counts one hit against `key` in a fixed window. Returns true when allowed.
 * Fails closed: if the limiter itself errors, the call is refused so an outage
 * can't be used to bypass abuse protection.
 */
export async function rateLimit(key: string, windowSeconds: number, max: number): Promise<boolean> {
  const { data, error } = await getSupabaseAdmin().rpc("hiring_rate_limit_hit", {
    p_key: createHash("sha256").update(key).digest("hex"),
    p_window_seconds: windowSeconds,
    p_max: max,
  })
  if (error) {
    console.error("rate limit check failed:", error.message)
    return false
  }
  return data === true
}

/** Applies every limit in order; stops at the first one that is exceeded. */
export async function rateLimitAll(limits: Array<[key: string, windowSeconds: number, max: number]>): Promise<boolean> {
  for (const [key, windowSeconds, max] of limits) {
    if (!(await rateLimit(key, windowSeconds, max))) return false
  }
  return true
}
