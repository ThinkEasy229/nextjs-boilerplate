"use server"

import { clerkClient } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"

import { authorize } from "@/lib/auth"
import { isRole, ROLE_LABELS, type Role } from "@/lib/roles"
import { listDirectoryUsers } from "@/lib/staff"

export interface RoleActionState {
  ok: boolean
  message: string
}

/**
 * Owner-only: change a Clerk user's role in publicMetadata.
 * Guards against self-demotion and removing the final hr_admin so the
 * account owner can never accidentally lock everyone out of the admin area.
 */
export async function updateUserRoleAction(
  _prev: RoleActionState | null,
  formData: FormData,
): Promise<RoleActionState> {
  const auth = await authorize(["hr_admin"])
  if (!auth.ok) {
    return { ok: false, message: auth.error }
  }

  const targetUserId = String(formData.get("userId") ?? "")
  const nextRole = String(formData.get("role") ?? "")

  if (!targetUserId || !isRole(nextRole)) {
    return { ok: false, message: "Pick a valid role to assign." }
  }

  // Prevent changing your own role (avoids self-lockout).
  if (targetUserId === auth.user.userId) {
    return { ok: false, message: "You can't change your own role. Ask another admin to do it." }
  }

  // Prevent removing the last remaining HR admin.
  const directory = await listDirectoryUsers()
  const target = directory.find((u) => u.id === targetUserId)
  if (!target) {
    return { ok: false, message: "That user could not be found." }
  }
  if ((nextRole === "owner" || target.role === "owner") && auth.user.role !== "owner") {
    return { ok: false, message: "Only the Owner can grant or remove Owner access." }
  }
  if (target.role === "owner" && nextRole !== "owner") {
    const ownerCount = directory.filter((u) => u.role === "owner").length
    if (ownerCount <= 1) {
      return { ok: false, message: "You can't remove the last Owner." }
    }
  }
  if (target.role === "hr_admin" && nextRole !== "hr_admin") {
    const adminCount = directory.filter((u) => u.role === "hr_admin").length
    if (adminCount <= 1) {
      return { ok: false, message: "You can't remove the last HR admin. Promote someone else first." }
    }
  }

  try {
    const client = await clerkClient()
    await client.users.updateUserMetadata(targetUserId, {
      publicMetadata: { role: nextRole as Role },
    })
  } catch (err) {
    console.log("[v0] updateUserRoleAction failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, message: "Something went wrong updating that role. Please try again." }
  }

  revalidatePath("/hr")
  return {
    ok: true,
    message: `${target.name} is now ${ROLE_LABELS[nextRole as Role]}. They'll see the change after signing out and back in.`,
  }
}
