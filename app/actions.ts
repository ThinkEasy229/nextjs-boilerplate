"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { authorize } from "@/lib/auth"
import {
  assignRecruiter,
  deleteApplicationAsStaff,
  deleteDocument,
  deleteMyApplication,
  getApplicationForStaff,
  getDocumentById,
  getMyApplication,
  insertDocumentRecord,
  logEvent,
  recordBambooHRSync,
  requiredFieldsMissing,
  saveMyDraft,
  submitMyApplication,
  updateApplicationStatus,
  uploadDocumentToStorage,
  type ApplicationDraftInput,
} from "@/lib/data"
import { createEmployeeFromApplication } from "@/lib/employees-data"
import { BUSINESS } from "@/lib/business"
import { sendEmail } from "@/lib/notify"
import { canManageHr } from "@/lib/roles"
import { JOB_OPENINGS } from "@/lib/openings"
import {
  DEFAULT_DRIVER_POSITION,
  DOCUMENT_TYPES,
  DRIVER_POSITIONS,
  MILITARY_AFFILIATIONS,
  SERVICE_BRANCHES,
  type ApplicationStatus,
  type DocumentType,
} from "@/lib/types"
import { APPLICATION_STATUSES } from "@/lib/types"
import type { SessionUser } from "@/lib/auth"

export type ActionState = { ok: boolean; message: string; missing?: string[] }

const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
])

/* ------------------------------- Applicant -------------------------------- */

function checked(formData: FormData, name: string): boolean {
  const v = formData.get(name)
  return v === "on" || v === "true"
}

function parseDraft(formData: FormData): ApplicationDraftInput {
  const yearRaw = (formData.get("vehicle_year") as string) || ""
  const year = yearRaw.trim() === "" ? null : Number.parseInt(yearRaw, 10)
  const categories = formData.getAll("campaign_categories").filter((v): v is string => typeof v === "string")

  const positionRaw = str(formData.get("position"))
  const knownPositions = new Set<string>([
    ...(DRIVER_POSITIONS as readonly string[]),
    ...JOB_OPENINGS.map((job) => job.title),
  ])
  const position = positionRaw && knownPositions.has(positionRaw) ? positionRaw : DEFAULT_DRIVER_POSITION

  return {
    position,
    full_name: str(formData.get("full_name")),
    email: str(formData.get("email")),
    phone: str(formData.get("phone")),
    vehicle_type: str(formData.get("vehicle_type")),
    vehicle_year: Number.isFinite(year as number) ? (year as number) : null,
    vehicle_make: str(formData.get("vehicle_make")),
    vehicle_model: str(formData.get("vehicle_model")),
    vehicle_color: str(formData.get("vehicle_color")),
    vehicle_condition: str(formData.get("vehicle_condition")),
    home_market: str(formData.get("home_market")),
    travel_areas: str(formData.get("travel_areas")),
    weekly_availability: str(formData.get("weekly_availability")),
    event_availability: checked(formData, "event_availability"),
    license_number: str(formData.get("license_number")),
    license_state: str(formData.get("license_state"))?.toUpperCase() ?? null,
    has_drivers_license: checked(formData, "has_drivers_license"),
    has_auto_insurance: checked(formData, "has_auto_insurance"),
    comfortable_on_camera: checked(formData, "comfortable_on_camera"),
    is_25_or_older: checked(formData, "is_25_or_older"),
    clean_driving_record: checked(formData, "clean_driving_record"),
    background_check_consent: checked(formData, "background_check_consent"),
    campaign_categories: categories.length > 0 ? categories.join(", ") : null,
    social_experience: str(formData.get("social_experience")),
    applicant_notes: str(formData.get("applicant_notes")),
    ...parseMilitary(formData),
  }
}

function parseMilitary(formData: FormData) {
  const affiliation = str(formData.get("military_affiliation"))
  const military_affiliation =
    affiliation && (MILITARY_AFFILIATIONS as readonly string[]).includes(affiliation) ? affiliation : null
  const branch = str(formData.get("branch_of_service"))
  const serves = military_affiliation !== null && military_affiliation !== "No Military Affiliation"
  const branch_of_service = serves && branch && (SERVICE_BRANCHES as readonly string[]).includes(branch) ? branch : null
  const notes = str(formData.get("service_notes"))
  const service_notes = serves && notes ? notes.slice(0, 1000) : null
  return { military_affiliation, branch_of_service, service_notes }
}

export async function saveDraftAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["applicant"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  try {
    await saveMyDraft(authResult.user, parseDraft(formData))
    revalidatePath("/apply")
    revalidatePath("/dashboard")
    return { ok: true, message: "Progress saved." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

/**
 * Saves whatever is currently in the form, then submits. Applicants no longer
 * have to remember to click "Save progress" first — that was rejecting complete
 * applications because only the last-saved copy was checked.
 */
export async function submitApplicationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["applicant"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  try {
    const saved = await saveMyDraft(authResult.user, parseDraft(formData))
    const missing = requiredFieldsMissing(saved)
    if (missing.length > 0) {
      revalidatePath("/apply")
      return {
        ok: false,
        message: `Almost there — ${missing.length} required ${missing.length === 1 ? "item is" : "items are"} still missing. Your answers were saved.`,
        missing,
      }
    }
    const app = await submitMyApplication(authResult.user)
    revalidatePath("/apply")
    revalidatePath("/dashboard")

    // Fire-and-forget alert to HR. The application is already saved and visible
    // in the HR dashboard; no-ops safely until RESEND_API_KEY is set.
    try {
      await sendEmail({
        to: BUSINESS.email,
        subject: `${
          app.military_affiliation && app.military_affiliation !== "No Military Affiliation" ? "[VETERAN APPLICANT] " : ""
        }New ${app.position || "driver"} application: ${app.full_name || authResult.user.userId}`,
        text: [
          `A new ${app.position || "driver"} application was just submitted to ${BUSINESS.name}.`,
          "",
          `Position: ${app.position || "—"}`,
          `Name: ${app.full_name || "—"}`,
          app.email ? `Email: ${app.email}` : null,
          app.phone ? `Phone: ${app.phone}` : null,
          app.military_affiliation ? `Military affiliation: ${app.military_affiliation}` : null,
          app.branch_of_service ? `Branch of service: ${app.branch_of_service}` : null,
          app.service_notes ? `Service notes: ${app.service_notes}` : null,
          app.military_affiliation && app.military_affiliation !== "No Military Affiliation"
            ? "Priority review: military-affiliated applicant."
            : null,
          "",
          "Review it in the HR dashboard.",
        ]
          .filter((l) => l !== null)
          .join("\n"),
        replyTo: app.email || undefined,
      })
    } catch (err) {
      console.log("[v0] application alert email failed:", err instanceof Error ? err.message : String(err))
    }

    return {
      ok: true,
      message:
        "Thank you for your application. If you marked a military affiliation, your application has been flagged for priority review.",
    }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function uploadDocumentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["applicant"])
  if (!authResult.ok) return { ok: false, message: authResult.error }
  const user = authResult.user

  const docType = formData.get("doc_type") as string
  const file = formData.get("file") as File | null

  if (!isDocumentType(docType)) return { ok: false, message: "Invalid document type." }
  if (!file || file.size === 0) return { ok: false, message: "Please choose a file to upload." }
  if (file.size > MAX_FILE_BYTES) return { ok: false, message: "File must be 10 MB or smaller." }
  if (!ALLOWED_MIME.has(file.type)) {
    return { ok: false, message: "Only PDF, PNG, JPEG, or WEBP files are allowed." }
  }

  try {
    const application = await getMyApplication(user)
    if (!application) return { ok: false, message: "Start your application before uploading documents." }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120)
    // Path is namespaced by the applicant's Clerk id so storage policies and
    // signed-URL scoping line up with ownership.
    const path = `${user.userId}/${application.id}/${docType}/${Date.now()}-${safeName}`

    const bytes = await file.arrayBuffer()
    await uploadDocumentToStorage(path, bytes, file.type)
    await insertDocumentRecord({
      application_id: application.id,
      applicant_clerk_id: user.userId,
      doc_type: docType,
      file_path: path,
      file_name: safeName,
      mime_type: file.type,
      size_bytes: file.size,
    })

    revalidatePath("/apply")
    revalidatePath("/dashboard")
    return { ok: true, message: `${file.name} uploaded.` }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function deleteMyDocumentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["applicant"])
  if (!authResult.ok) return { ok: false, message: authResult.error }
  const user = authResult.user

  const documentId = formData.get("document_id") as string
  if (!documentId) return { ok: false, message: "Missing document id." }

  try {
    const doc = await getDocumentById(documentId)
    if (!doc || doc.applicant_clerk_id !== user.userId) {
      return { ok: false, message: "Document not found." }
    }
    const application = await getMyApplication(user)
    if (application && application.status !== "draft") {
      return { ok: false, message: "Documents can't be removed after submission." }
    }
    await deleteDocument(documentId)
    revalidatePath("/apply")
    return { ok: true, message: "Document removed." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

/**
 * Lets an applicant permanently delete their own application so they can start
 * over — e.g. after applying for the wrong position. Removes the application,
 * its documents, and its history, then sends them back to a clean intake.
 */
export async function resetMyApplicationAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["applicant"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  try {
    await deleteMyApplication(authResult.user)
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }

  // Redirect server-side (outside the try/catch so NEXT_REDIRECT isn't caught).
  // This navigates cleanly to a fresh application and prevents the now-deleted
  // /dashboard route from re-rendering into a 404 after revalidation.
  revalidatePath("/apply")
  revalidatePath("/dashboard")
  redirect("/apply?reset=1")
}

/* --------------------------------- Staff ---------------------------------- */

/**
 * Lets staff permanently delete an application (e.g. a duplicate or one filed
 * for the wrong position) so the applicant can submit a correct one. HR admins
 * and the owner may delete any; recruiters only those assigned to them.
 */
export async function deleteApplicationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["recruiter", "hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  const applicationId = formData.get("application_id") as string
  if (!applicationId) return { ok: false, message: "Missing application id." }
  const redirectTo = (formData.get("redirect_to") as string) || "/recruiter"

  try {
    await deleteApplicationAsStaff(authResult.user, applicationId)
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }

  // Redirect server-side so the deleted /review/[id] route never re-renders
  // into notFound() after revalidation (which caused the 404 on delete).
  revalidatePath("/hr")
  revalidatePath("/recruiter")
  redirect(redirectTo)
}

export async function updateStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["recruiter", "hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  const applicationId = formData.get("application_id") as string
  const status = formData.get("status") as string
  const note = str(formData.get("note"))

  if (!applicationId) return { ok: false, message: "Missing application id." }
  if (!isStatus(status)) return { ok: false, message: "Invalid status." }

  try {
    await updateApplicationStatus(authResult.user, applicationId, status, note)

    // On HR approval, create an in-house employee record to start onboarding.
    // Best-effort: a failure never blocks the approval, and HR gets a
    // retry-safe error they can resolve from the onboarding panel.
    let syncNote = ""
    if (status === "approved" && canManageHr(authResult.user.role)) {
      const sync = await createOnboardingEmployee(authResult.user, applicationId)
      syncNote = sync.ok
        ? ` ${sync.message}`
        : ` Onboarding failed: ${sync.message} Retry from the onboarding panel.`
    }

    revalidatePath(`/review/${applicationId}`)
    revalidatePath("/recruiter")
    revalidatePath("/hr")
    return { ok: true, message: `Status updated.${syncNote}` }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

/**
 * Manual, retry-safe onboarding for HR admins. Used by the onboarding panel to
 * recover from a failed automatic creation without re-approving the ambassador.
 */
export async function syncBambooHRAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  const applicationId = formData.get("application_id") as string
  if (!applicationId) return { ok: false, message: "Missing application id." }

  const sync = await createOnboardingEmployee(authResult.user, applicationId)
  revalidatePath(`/review/${applicationId}`)
  revalidatePath("/hr")
  return sync
}

const ONBOARDING_JOB_TITLE = "Brand Ambassador"

/**
 * Shared orchestration for creating an in-house employee from an approved
 * application. Idempotent and safe to retry: it no-ops when the employee
 * already exists, and persists any failure to the application so HR sees a
 * durable, retry-safe error state. Never throws.
 */
async function createOnboardingEmployee(
  user: SessionUser,
  applicationId: string,
): Promise<ActionState> {
  try {
    const app = await getApplicationForStaff(user, applicationId)
    if (!app) return { ok: false, message: "Application not found." }
    if (app.status !== "approved") {
      return { ok: false, message: "Only approved ambassadors can be onboarded." }
    }
    if (app.bamboohr_employee_id) {
      return { ok: true, message: "Already added to the employee directory." }
    }

    const employeeId = await createEmployeeFromApplication(app, app.position || ONBOARDING_JOB_TITLE, user.userId)
    await recordBambooHRSync(applicationId, { employeeId, error: null })
    await logEvent(user, applicationId, "bamboohr_sync", null, null, `Created employee record ${employeeId}`)
    return { ok: true, message: "Added to the employee directory to start onboarding." }
  } catch (e) {
    const message = errorMessage(e)
    // Persist the failure so the panel can show a retry-safe error. Best-effort.
    try {
      await recordBambooHRSync(applicationId, { employeeId: null, error: message })
      await logEvent(user, applicationId, "bamboohr_sync_error", null, null, message)
    } catch {
      /* swallow: surfacing the original error to HR matters more */
    }
    return { ok: false, message }
  }
}

export async function assignRecruiterAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const authResult = await authorize(["hr_admin"])
  if (!authResult.ok) return { ok: false, message: authResult.error }

  const applicationId = formData.get("application_id") as string
  const recruiterIdRaw = str(formData.get("recruiter_id"))
  const recruiterId = recruiterIdRaw && recruiterIdRaw.trim() !== "" ? recruiterIdRaw.trim() : null

  if (!applicationId) return { ok: false, message: "Missing application id." }

  try {
    await assignRecruiter(authResult.user, applicationId, recruiterId)
    revalidatePath(`/review/${applicationId}`)
    revalidatePath("/hr")
    return { ok: true, message: recruiterId ? "Recruiter assigned." : "Recruiter unassigned." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

/* -------------------------------- Helpers --------------------------------- */

function str(v: FormDataEntryValue | null): string | null {
  if (typeof v !== "string") return null
  const t = v.trim()
  return t === "" ? null : t
}

function isDocumentType(v: string): v is DocumentType {
  return (DOCUMENT_TYPES as string[]).includes(v)
}

function isStatus(v: string): v is ApplicationStatus {
  return (APPLICATION_STATUSES as string[]).includes(v)
}

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Please try again."
}
