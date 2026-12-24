import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { normalizeRole, type Role } from "@/lib/roles"

export interface LoginKey {
  id: string
  code: string
  employeeId: string | null
  employeeName: string | null
  role: Role
  note: string | null
  createdByClerkId: string
  expiresAt: string | null
  usedByClerkId: string | null
  usedAt: string | null
  revokedAt: string | null
  createdAt: string
  status: "active" | "used" | "revoked" | "expired"
}

type LoginKeyRow = {
  id: string
  code: string
  employee_id: string | null
  role: string
  note: string | null
  created_by_clerk_id: string
  expires_at: string | null
  used_by_clerk_id: string | null
  used_at: string | null
  revoked_at: string | null
  created_at: string
  employees?: { first_name: string; last_name: string } | null
}

function computeStatus(row: LoginKeyRow): LoginKey["status"] {
  if (row.revoked_at) return "revoked"
  if (row.used_at) return "used"
  if (row.expires_at && new Date(row.expires_at) < new Date()) return "expired"
  return "active"
}

function mapKey(row: LoginKeyRow): LoginKey {
  const name = row.employees ? `${row.employees.first_name} ${row.employees.last_name}`.trim() : null
  return {
    id: row.id,
    code: row.code,
    employeeId: row.employee_id,
    employeeName: name,
    role: normalizeRole(row.role),
    note: row.note,
    createdByClerkId: row.created_by_clerk_id,
    expiresAt: row.expires_at,
    usedByClerkId: row.used_by_clerk_id,
    usedAt: row.used_at,
    revokedAt: row.revoked_at,
    createdAt: row.created_at,
    status: computeStatus(row),
  }
}

/** Human-friendly, unambiguous code like "TEA-7Q4K-2M9X" (no 0/O/1/I). */
function generateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const block = (n: number) =>
    Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("")
  return `TEA-${block(4)}-${block(4)}`
}

export interface GenerateKeyInput {
  employeeId: string | null
  role: Role
  note?: string | null
  /** Days until the code expires; null/undefined = no expiry. */
  expiresInDays?: number | null
  createdByClerkId: string
}

export async function generateLoginKey(input: GenerateKeyInput): Promise<LoginKey> {
  const supabase = getSupabaseAdmin()
  const expiresAt =
    input.expiresInDays && input.expiresInDays > 0
      ? new Date(Date.now() + input.expiresInDays * 86_400_000).toISOString()
      : null

  // Retry a few times in the unlikely event of a code collision.
  let lastError = ""
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode()
    const { data, error } = await supabase
      .from("employee_login_keys")
      .insert({
        code,
        employee_id: input.employeeId,
        role: input.role,
        note: input.note ?? null,
        expires_at: expiresAt,
        created_by_clerk_id: input.createdByClerkId,
      })
      .select("*, employees(first_name, last_name)")
      .single()
    if (!error && data) return mapKey(data as LoginKeyRow)
    lastError = error?.message ?? "unknown error"
    if (!error?.message?.toLowerCase().includes("duplicate")) break
  }
  throw new Error(`Could not generate a login key: ${lastError}`)
}

export async function listLoginKeys(): Promise<LoginKey[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("employee_login_keys")
    .select("*, employees(first_name, last_name)")
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Could not load login keys: ${error.message}`)
  return (data as LoginKeyRow[]).map(mapKey)
}

export async function revokeLoginKey(id: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("employee_login_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .is("used_at", null)
  if (error) throw new Error(`Could not revoke the key: ${error.message}`)
}

export interface RedeemedKey {
  keyId: string
  employeeId: string | null
  role: Role
}

/**
 * Validates and consumes a login key. Atomically marks it used so a code can
 * only be redeemed once. Returns the role + employee to link the account to.
 */
export async function redeemLoginKey(rawCode: string, clerkUserId: string): Promise<RedeemedKey> {
  const supabase = getSupabaseAdmin()
  const code = rawCode.trim().toUpperCase()
  if (!code) throw new Error("Enter your login key.")

  const { data: found, error: findError } = await supabase
    .from("employee_login_keys")
    .select("*")
    .eq("code", code)
    .maybeSingle()
  if (findError) throw new Error(`Could not check that key: ${findError.message}`)
  if (!found) throw new Error("That login key is not valid.")

  const row = found as LoginKeyRow
  if (row.revoked_at) throw new Error("That login key has been revoked.")
  if (row.used_at) throw new Error("That login key has already been used.")
  if (row.expires_at && new Date(row.expires_at) < new Date()) throw new Error("That login key has expired.")

  // Consume it atomically: only succeeds if still unused.
  const { data: claimed, error: claimError } = await supabase
    .from("employee_login_keys")
    .update({ used_by_clerk_id: clerkUserId, used_at: new Date().toISOString() })
    .eq("id", row.id)
    .is("used_at", null)
    .select("id")
    .maybeSingle()
  if (claimError) throw new Error(`Could not redeem that key: ${claimError.message}`)
  if (!claimed) throw new Error("That login key has already been used.")

  return { keyId: row.id, employeeId: row.employee_id, role: normalizeRole(row.role) }
}
