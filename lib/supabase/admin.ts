import "server-only"

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Server-only Supabase client using the service-role key.
 *
 * This client bypasses RLS and must NEVER be imported into browser code.
 * The `server-only` import above makes the build fail if that ever happens.
 *
 * All access through this client is gated by Clerk auth + role checks and is
 * explicitly scoped per user in the calling server action / route handler.
 * RLS on the tables (keyed on the Clerk `sub` claim) remains enabled as
 * defense-in-depth for any future direct client access.
 */
let cached: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (cached) return cached

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url) {
    throw new Error("Missing SUPABASE_URL environment variable")
  }
  if (!serviceKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable")
  }

  cached = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return cached
}

export const DOCUMENTS_BUCKET = "driver-documents"
