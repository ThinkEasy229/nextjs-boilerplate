"use server"

import { clerkClient } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"

import { authorize, getSessionUser } from "@/lib/auth"
import { linkEmployeeToClerk } from "@/lib/employees-data"
import { generateLoginKey, redeemLoginKey, revokeLoginKey } from "@/lib/login-keys"
import { clientIp, rateLimitAll } from "@/lib/rate-limit"
import { isRole, type Role } from "@/lib/roles"

export interface KeyActionState {
  ok: boolean
  message: string
  /** Present on a successful generate so the UI can display the new code. */
  code?: string
}

/** HR/Owner: generate a one-time login key tied to an employee + role. */
export async function generateLoginKeyAction(
  _prev: KeyActionState | null,
  formData: FormData,
): Promise<KeyActionState> {
  const auth = await authorize(["hr_admin"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const employeeId = String(formData.get("employee_id") ?? "").trim() || null
  const roleRaw = String(formData.get("role") ?? "employee").trim()
  const note = String(formData.get("note") ?? "").trim() || null
  const expiresRaw = String(formData.get("expires_in_days") ?? "").trim()
  const expiresInDays = expiresRaw ? Number(expiresRaw) : null

  const role: Role = isRole(roleRaw) ? roleRaw : "employee"
  // Only the Owner may mint keys that grant elevated (non-employee) roles.
  if (role !== "employee" && auth.user.role !== "owner") {
    return { ok: false, message: "Only the owner can create keys for non-employee roles." }
  }

  try {
    const key = await generateLoginKey({
      employeeId,
      role,
      note,
      expiresInDays: expiresInDays && Number.isFinite(expiresInDays) ? expiresInDays : null,
      createdByClerkId: auth.user.userId,
    })
    revalidatePath("/hr")
    return { ok: true, message: "Login key generated.", code: key.code }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not generate the key." }
  }
}

export async function revokeLoginKeyAction(keyId: string): Promise<KeyActionState> {
  const auth = await authorize(["hr_admin"])
  if (!auth.ok) return { ok: false, message: auth.error }
  if (!keyId) return { ok: false, message: "Missing key id." }
  try {
    await revokeLoginKey(keyId)
    revalidatePath("/hr")
    return { ok: true, message: "Key revoked." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not revoke the key." }
  }
}

/**
 * Signed-in employee: redeem a login key. Sets their Clerk role and links their
 * account to the employee record so the portal shows their data.
 */
export async function redeemLoginKeyAction(
  _prev: KeyActionState | null,
  formData: FormData,
): Promise<KeyActionState> {
  const user = await getSessionUser()
  if (!user) return { ok: false, message: "Please sign in first, then redeem your key." }

  const code = String(formData.get("code") ?? "").trim()
  if (!code) return { ok: false, message: "Enter your login key." }
  if (code.length > 64) return { ok: false, message: "That login key is not valid." }

  const allowed = await rateLimitAll([
    [`login-key-user:${user.userId}`, 3600, 10],
    [`login-key-ip:${await clientIp()}`, 3600, 20],
  ])
  if (!allowed) {
    return { ok: false, message: "Too many attempts. Please wait an hour or ask HR for help." }
  }

  try {
    const redeemed = await redeemLoginKey(code, user.userId)

    // Grant the role from the key (never downgrade an existing owner/hr_admin).
    const keep = user.role === "owner" || user.role === "hr_admin"
    const nextRole = keep ? user.role : redeemed.role
    const client = await clerkClient()
    await client.users.updateUserMetadata(user.userId, {
      publicMetadata: { role: nextRole as Role },
    })

    if (redeemed.employeeId) {
      await linkEmployeeToClerk(redeemed.employeeId, user.userId)
    }

    revalidatePath("/portal")
    return {
      ok: true,
      message: "Your account is set up. Sign out and back in once to finish, then open your portal.",
    }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not redeem that key." }
  }
}
