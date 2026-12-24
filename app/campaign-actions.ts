"use server"

import { revalidatePath } from "next/cache"
import { authorize } from "@/lib/auth"
import {
  addAssignment,
  createCampaign,
  deleteCampaignPhoto,
  driverIsAssigned,
  isPhotoCategory,
  removeAssignment,
  updateCampaign,
  updatePhotoMeta,
  uploadCampaignPhoto,
  type CampaignPatch,
  type PhotoCategory,
} from "@/lib/campaigns"

export type CampaignActionState = { ok: boolean; message: string }

const OPS_ROLES = ["recruiter", "hr_admin"] as const
const MAX_PHOTO_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
}

function text(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function list(value: FormDataEntryValue | null): string[] {
  const raw = text(value)
  if (!raw) return []
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

function intOrNull(value: FormDataEntryValue | null): number | null {
  const raw = text(value)
  if (!raw) return null
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function revalidateAll(projectId?: string) {
  revalidatePath("/ops/campaigns")
  if (projectId) revalidatePath(`/ops/campaigns/${projectId}`)
  revalidatePath("/driver")
  revalidatePath("/client")
}

/** Reads campaign detail fields shared by create + update forms. */
function readCampaignPatch(formData: FormData): CampaignPatch {
  return {
    name: text(formData.get("name")) ?? undefined,
    description: text(formData.get("description")),
    status: text(formData.get("status")) ?? undefined,
    packageTier: text(formData.get("package_tier")),
    addOns: list(formData.get("add_ons")),
    wrapType: text(formData.get("wrap_type")),
    wrapCoverage: text(formData.get("wrap_coverage")),
    wrapDesigner: text(formData.get("wrap_designer")),
    productionVendor: text(formData.get("production_vendor")),
    installDate: text(formData.get("install_date")),
    wrapNotes: text(formData.get("wrap_notes")),
    markets: list(formData.get("markets")),
    monthlyMileageGoal: intOrNull(formData.get("monthly_mileage_goal")),
    startDate: text(formData.get("start_date")),
    targetLaunch: text(formData.get("target_launch")),
    goLiveDate: text(formData.get("go_live_date")),
    opsNotes: text(formData.get("ops_notes")),
  }
}

export async function createCampaignAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const clientId = text(formData.get("client_id"))
  if (!clientId) return { ok: false, message: "Select a client." }
  const patch = readCampaignPatch(formData)
  if (!patch.name) return { ok: false, message: "Campaign name is required." }

  try {
    await createCampaign(clientId, patch)
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not create the campaign." }
  }
  revalidateAll()
  return { ok: true, message: "Campaign created." }
}

export async function updateCampaignAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const projectId = text(formData.get("project_id"))
  if (!projectId) return { ok: false, message: "Missing campaign." }
  const patch = readCampaignPatch(formData)
  if (!patch.name) return { ok: false, message: "Campaign name is required." }

  try {
    await updateCampaign(projectId, patch)
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not update the campaign." }
  }
  revalidateAll(projectId)
  return { ok: true, message: "Campaign updated." }
}

/** Toggle a campaign live/paused. */
export async function setCampaignLiveAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const projectId = text(formData.get("project_id"))
  const isLive = formData.get("is_live") === "true"
  if (!projectId) return { ok: false, message: "Missing campaign." }

  try {
    await updateCampaign(projectId, {
      isLive,
      // When going live, mark status active and stamp the go-live date if unset.
      ...(isLive ? { status: "active", goLiveDate: text(formData.get("go_live_date")) ?? undefined } : {}),
    })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not update campaign status." }
  }
  revalidateAll(projectId)
  return { ok: true, message: isLive ? "Campaign is now LIVE." : "Campaign paused." }
}

export async function addAssignmentAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const projectId = text(formData.get("project_id"))
  if (!projectId) return { ok: false, message: "Missing campaign." }

  // driver_clerk_id and name arrive together from the driver picker; label is free text.
  const driverValue = text(formData.get("driver"))
  let driverClerkId: string | null = null
  let driverName: string | null = null
  if (driverValue) {
    const [id, ...nameParts] = driverValue.split("|")
    driverClerkId = id || null
    driverName = nameParts.join("|") || null
  }
  const vehicleLabel = text(formData.get("vehicle_label"))
  if (!driverClerkId && !vehicleLabel) {
    return { ok: false, message: "Pick a driver or enter a vehicle." }
  }

  try {
    await addAssignment(projectId, { driverClerkId, driverName, vehicleLabel })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not add the assignment." }
  }
  revalidateAll(projectId)
  return { ok: true, message: "Assignment added." }
}

export async function removeAssignmentAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const assignmentId = text(formData.get("assignment_id"))
  const projectId = text(formData.get("project_id"))
  if (!assignmentId) return { ok: false, message: "Missing assignment." }

  try {
    await removeAssignment(assignmentId)
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not remove the assignment." }
  }
  revalidateAll(projectId ?? undefined)
  return { ok: true, message: "Assignment removed." }
}

/**
 * Photo upload. Allowed for ops on any campaign, and for a driver only on a
 * campaign they are assigned to.
 */
export async function uploadPhotoAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize(["recruiter", "hr_admin", "driver"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const projectId = text(formData.get("project_id"))
  if (!projectId) return { ok: false, message: "Missing campaign." }

  // Drivers may only upload to campaigns they're assigned to.
  if (auth.user.role === "driver") {
    const assigned = await driverIsAssigned(projectId, auth.user.userId)
    if (!assigned) return { ok: false, message: "You are not assigned to this campaign." }
  }

  const file = formData.get("photo")
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a photo to upload." }
  if (file.size > MAX_PHOTO_BYTES) return { ok: false, message: "Photo must be 10 MB or smaller." }
  const extension = ALLOWED_IMAGE_TYPES[file.type]
  if (!extension) return { ok: false, message: "Use a JPG, PNG, WEBP, or HEIC image." }

  const categoryRaw = text(formData.get("category"))
  const category: PhotoCategory = isPhotoCategory(categoryRaw) ? categoryRaw : "vehicle"
  const caption = text(formData.get("caption"))

  try {
    const bytes = await file.arrayBuffer()
    await uploadCampaignPhoto({
      projectId,
      bytes,
      contentType: file.type,
      extension,
      caption,
      category,
      uploadedByClerkId: auth.user.userId,
      uploadedByName: auth.user.fullName,
    })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not upload the photo." }
  }
  revalidateAll(projectId)
  return { ok: true, message: "Photo uploaded." }
}

export async function deletePhotoAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const photoId = text(formData.get("photo_id"))
  const projectId = text(formData.get("project_id"))
  if (!photoId) return { ok: false, message: "Missing photo." }

  try {
    await deleteCampaignPhoto(photoId)
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not delete the photo." }
  }
  revalidateAll(projectId ?? undefined)
  return { ok: true, message: "Photo removed." }
}

export async function updatePhotoAction(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const auth = await authorize([...OPS_ROLES])
  if (!auth.ok) return { ok: false, message: auth.error }

  const photoId = text(formData.get("photo_id"))
  const projectId = text(formData.get("project_id"))
  if (!photoId) return { ok: false, message: "Missing photo." }
  const categoryRaw = text(formData.get("category"))

  try {
    await updatePhotoMeta(photoId, {
      caption: text(formData.get("caption")),
      category: isPhotoCategory(categoryRaw) ? categoryRaw : undefined,
    })
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not update the photo." }
  }
  revalidateAll(projectId ?? undefined)
  return { ok: true, message: "Photo updated." }
}
