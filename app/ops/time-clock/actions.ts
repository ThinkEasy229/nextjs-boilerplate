"use server"

import { revalidatePath } from "next/cache"

import { authorize } from "@/lib/auth"
import { EMPLOYEE_ROLES } from "@/lib/roles"
import { clockIn, clockOut } from "@/lib/time-clock-data"

export type ClockResult = { ok: boolean; message: string }

/** Opens a shift for the signed-in employee. */
export async function clockInAction(note?: string): Promise<ClockResult> {
  const auth = await authorize(EMPLOYEE_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const { entry, alreadyOpen } = await clockIn({
    clerkUserId: auth.user.userId,
    employeeName: auth.user.fullName,
    employeeEmail: auth.user.email,
    note,
  })

  revalidatePath("/ops/time-clock")

  if (alreadyOpen) {
    return { ok: false, message: "You're already clocked in — clock out before starting a new shift." }
  }
  const started = new Date(entry.clockIn).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  return { ok: true, message: `Clocked in at ${started}.` }
}

/** Closes the signed-in employee's open shift. */
export async function clockOutAction(): Promise<ClockResult> {
  const auth = await authorize(EMPLOYEE_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const entry = await clockOut(auth.user.userId)
  revalidatePath("/ops/time-clock")

  if (!entry) {
    return { ok: false, message: "You weren't clocked in." }
  }
  const hrs = Math.floor(entry.minutes / 60)
  const mins = entry.minutes % 60
  const worked = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`
  return { ok: true, message: `Clocked out. Shift length: ${worked}.` }
}
