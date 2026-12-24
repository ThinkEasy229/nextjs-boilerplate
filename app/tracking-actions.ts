"use server"

import { revalidatePath } from "next/cache"
import { authorize } from "@/lib/auth"
import { deleteDriverTrip, deleteTrip, logTrip, logTripAsOps, updateTrip } from "@/lib/campaign-tracking"

export type TrackingActionState = { ok: boolean; message: string }

/** Staff roles that can manage campaign tracking (owner auto-included). */
const OPS_ROLES = ["recruiter", "hr_admin"] as const

function revalidateTracking() {
  revalidatePath("/ops/tracking")
  revalidatePath("/driver")
  revalidatePath("/client")
}

function toNumber(value: FormDataEntryValue | null): number {
  const n = Number.parseFloat(String(value ?? "").trim())
  return Number.isFinite(n) ? n : Number.NaN
}

function cleanText(value: FormDataEntryValue | null): string | null {
  const s = String(value ?? "").trim()
  return s.length ? s : null
}

export async function logTripAction(
  _prev: TrackingActionState,
  formData: FormData,
): Promise<TrackingActionState> {
  const auth = await authorize(["driver"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const projectId = cleanText(formData.get("project_id"))
  const tripDate = cleanText(formData.get("trip_date"))
  const miles = toNumber(formData.get("miles"))
  const hours = toNumber(formData.get("hours"))
  const areas = cleanText(formData.get("areas"))
  const notes = cleanText(formData.get("notes"))

  if (!projectId) return { ok: false, message: "Select a campaign to log against." }
  if (!tripDate) return { ok: false, message: "Enter the date you drove." }

  // Guard against a future date beyond today.
  const today = new Date().toISOString().slice(0, 10)
  if (tripDate > today) return { ok: false, message: "Trip date cannot be in the future." }

  if (!Number.isFinite(miles) || miles < 0 || miles > 2000) {
    return { ok: false, message: "Enter valid miles (0–2000)." }
  }
  if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
    return { ok: false, message: "Enter valid hours (0–24)." }
  }
  if (miles === 0 && hours === 0) {
    return { ok: false, message: "Log at least some miles or time." }
  }

  try {
    await logTrip({
      projectId,
      driverClerkId: auth.user.userId,
      driverName: auth.user.fullName,
      tripDate,
      miles: Math.round(miles * 10) / 10,
      hours: Math.round(hours * 100) / 100,
      areas,
      notes,
    })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not save your trip." }
  }

  revalidatePath("/driver")
  revalidatePath("/client")
  return { ok: true, message: "Trip logged. Thanks for keeping the campaign on the road!" }
}

export async function deleteTripAction(
  _prev: TrackingActionState,
  formData: FormData,
): Promise<TrackingActionState> {
  const auth = await authorize(["driver"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const tripId = cleanText(formData.get("trip_id"))
  if (!tripId) return { ok: false, message: "Missing trip." }

  try {
    await deleteDriverTrip(tripId, auth.user.userId)
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not delete the trip." }
  }

  revalidatePath("/driver")
  revalidatePath("/client")
  return { ok: true, message: "Trip removed." }
}

/* ---------------------------------------------------------------------------
 * Ops / staff actions — adjust trips on any campaign.
 * ------------------------------------------------------------------------- */

export async function opsLogTripAction(
  _prev: TrackingActionState,
  formData: FormData,
): Promise<TrackingActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const projectId = cleanText(formData.get("project_id"))
  const tripDate = cleanText(formData.get("trip_date"))
  const driverName = cleanText(formData.get("driver_name"))
  const miles = toNumber(formData.get("miles"))
  const hours = toNumber(formData.get("hours"))
  const areas = cleanText(formData.get("areas"))
  const notes = cleanText(formData.get("notes"))

  if (!projectId) return { ok: false, message: "Select a campaign." }
  if (!tripDate) return { ok: false, message: "Enter the trip date." }
  const today = new Date().toISOString().slice(0, 10)
  if (tripDate > today) return { ok: false, message: "Trip date cannot be in the future." }
  if (!Number.isFinite(miles) || miles < 0 || miles > 2000) {
    return { ok: false, message: "Enter valid miles (0–2000)." }
  }
  if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
    return { ok: false, message: "Enter valid hours (0–24)." }
  }
  if (miles === 0 && hours === 0) {
    return { ok: false, message: "Log at least some miles or time." }
  }

  try {
    await logTripAsOps({
      projectId,
      // Mark the row as staff-entered while preserving who entered it.
      driverClerkId: `ops:${auth.user.userId}`,
      driverName: driverName ?? auth.user.fullName ?? "Ops entry",
      tripDate,
      miles: Math.round(miles * 10) / 10,
      hours: Math.round(hours * 100) / 100,
      areas,
      notes,
    })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not save the trip." }
  }

  revalidateTracking()
  return { ok: true, message: "Trip added." }
}

export async function opsUpdateTripAction(
  _prev: TrackingActionState,
  formData: FormData,
): Promise<TrackingActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const tripId = cleanText(formData.get("trip_id"))
  if (!tripId) return { ok: false, message: "Missing trip." }

  const tripDate = cleanText(formData.get("trip_date"))
  const driverName = cleanText(formData.get("driver_name"))
  const miles = toNumber(formData.get("miles"))
  const hours = toNumber(formData.get("hours"))
  const areas = cleanText(formData.get("areas"))
  const notes = cleanText(formData.get("notes"))

  if (!tripDate) return { ok: false, message: "Enter the trip date." }
  const today = new Date().toISOString().slice(0, 10)
  if (tripDate > today) return { ok: false, message: "Trip date cannot be in the future." }
  if (!Number.isFinite(miles) || miles < 0 || miles > 2000) {
    return { ok: false, message: "Enter valid miles (0–2000)." }
  }
  if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
    return { ok: false, message: "Enter valid hours (0–24)." }
  }

  try {
    await updateTrip(tripId, {
      tripDate,
      driverName,
      miles: Math.round(miles * 10) / 10,
      hours: Math.round(hours * 100) / 100,
      areas,
      notes,
    })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not update the trip." }
  }

  revalidateTracking()
  return { ok: true, message: "Trip updated." }
}

export async function opsDeleteTripAction(
  _prev: TrackingActionState,
  formData: FormData,
): Promise<TrackingActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const tripId = cleanText(formData.get("trip_id"))
  if (!tripId) return { ok: false, message: "Missing trip." }

  try {
    await deleteTrip(tripId)
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not delete the trip." }
  }

  revalidateTracking()
  return { ok: true, message: "Trip removed." }
}
