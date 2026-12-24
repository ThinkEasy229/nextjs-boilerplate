import "server-only"

import { DOCUMENTS_BUCKET, getSupabaseAdmin } from "./supabase/admin"
import type { SessionUser } from "./auth"
import { isDriverPosition } from "./types"
import type {
  ApplicationDocument,
  ApplicationEvent,
  ApplicationStatus,
  DocumentType,
  DriverApplication,
} from "./types"
import { JOB_OPENINGS } from "./openings"

const APPLICATION_COLUMNS =
  "id, applicant_clerk_id, status, assigned_recruiter_id, position, full_name, email, phone, vehicle_type, vehicle_year, vehicle_make, vehicle_model, vehicle_color, vehicle_condition, home_market, travel_areas, weekly_availability, event_availability, license_number, license_state, has_drivers_license, has_auto_insurance, comfortable_on_camera, is_25_or_older, clean_driving_record, background_check_consent, campaign_categories, social_experience, applicant_notes, military_affiliation, branch_of_service, service_notes, reviewer_notes, bamboohr_employee_id, bamboohr_synced_at, bamboohr_sync_error, created_at, updated_at, submitted_at"

/* ----------------------------- Applicant scope ---------------------------- */

export async function getMyApplication(user: SessionUser): Promise<DriverApplication | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .select(APPLICATION_COLUMNS)
    .eq("applicant_clerk_id", user.userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as DriverApplication) ?? null
}

export async function getOrCreateMyDraft(user: SessionUser): Promise<DriverApplication> {
  const existing = await getMyApplication(user)
  if (existing) return existing

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .insert({
      applicant_clerk_id: user.userId,
      status: "draft",
      email: user.email,
      full_name: user.fullName,
    })
    .select(APPLICATION_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as DriverApplication
}

export interface ApplicationDraftInput {
  position: string | null
  full_name: string | null
  email: string | null
  phone: string | null
  vehicle_type: string | null
  vehicle_year: number | null
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_color: string | null
  vehicle_condition: string | null
  home_market: string | null
  travel_areas: string | null
  weekly_availability: string | null
  event_availability: boolean
  license_number: string | null
  license_state: string | null
  has_drivers_license: boolean
  has_auto_insurance: boolean
  comfortable_on_camera: boolean
  is_25_or_older: boolean
  clean_driving_record: boolean
  background_check_consent: boolean
  campaign_categories: string | null
  social_experience: string | null
  applicant_notes: string | null
  military_affiliation: string | null
  branch_of_service: string | null
  service_notes: string | null
}

export async function saveMyDraft(
  user: SessionUser,
  input: ApplicationDraftInput,
): Promise<DriverApplication> {
  const draft = await getOrCreateMyDraft(user)
  if (draft.status !== "draft") {
    throw new Error("This application has already been submitted and can no longer be edited.")
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", draft.id)
    .eq("applicant_clerk_id", user.userId) // ownership scope
    .select(APPLICATION_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as DriverApplication
}

export async function submitMyApplication(user: SessionUser): Promise<DriverApplication> {
  const draft = await getMyApplication(user)
  if (!draft) throw new Error("No application found to submit.")
  if (draft.status !== "draft") throw new Error("This application has already been submitted.")

  const missing = requiredFieldsMissing(draft)
  if (missing.length > 0) {
    throw new Error(`Please complete these fields before submitting: ${missing.join(", ")}.`)
  }

  const supabase = getSupabaseAdmin()
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from("driver_applications")
    .update({ status: "submitted", submitted_at: now, updated_at: now })
    .eq("id", draft.id)
    .eq("applicant_clerk_id", user.userId)
    .eq("status", "draft") // guard against double-submit races
    .select(APPLICATION_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  await logEvent(user, draft.id, "submitted", "draft", "submitted", null)
  return data as DriverApplication
}

export function requiredFieldsMissing(a: DriverApplication): string[] {
  // Every application needs the basics.
  const checks: [boolean, string][] = [
    [!a.full_name, "Full name"],
    [!a.email, "Email"],
    [!a.phone, "Phone"],
    [!a.military_affiliation, "Military affiliation"],
  ]

  const opening = JOB_OPENINGS.find((job) => job.title === a.position)

  if (isDriverPosition(a.position)) {
    // Driver / ambassador roles: the vehicle is the campaign asset.
    checks.push(
      [!a.vehicle_type, "Vehicle type"],
      [!a.vehicle_year, "Vehicle year"],
      [!a.vehicle_make, "Vehicle make"],
      [!a.vehicle_model, "Vehicle model"],
      [!a.vehicle_color, "Vehicle color"],
      [!a.home_market, "Home market"],
      [!a.license_number, "Driver's license number"],
      [!a.license_state, "License state"],
      [!a.has_drivers_license, "Valid state driver's license confirmation"],
      [!a.has_auto_insurance, "Active auto-insurance confirmation"],
    )
    if (opening?.minVehicleYear && a.vehicle_year && a.vehicle_year < opening.minVehicleYear) {
      checks.push([true, `Vehicle year (this role requires ${opening.minVehicleYear} or newer)`])
    }
  } else {
    // Company roles: keep the required set light so we don't scare off talent.
    checks.push([!a.home_market, "Location"], [!a.applicant_notes, "Relevant experience"])
    if (opening?.needsDriversLicense) {
      checks.push(
        [!a.license_state, "License state"],
        [!a.has_drivers_license, "Valid driver's license confirmation"],
      )
    }
    if (opening?.needsLicenseNumber) {
      checks.push([!a.license_number, "Driver's license number"])
    }
    if (opening?.linksRequired) {
      checks.push([!a.social_experience, opening.linksLabel ?? "Portfolio link"])
    }
  }

  if (opening?.requiresAge25) checks.push([!a.is_25_or_older, "Age 25+ confirmation"])
  if (opening?.requiresCleanRecord) checks.push([!a.clean_driving_record, "Clean 5-year driving record confirmation"])
  if (opening?.requiresBackgroundCheck) {
    checks.push([!a.background_check_consent, "MVR and background check consent"])
  }

  return checks.filter(([bad]) => bad).map(([, label]) => label)
}

/* ------------------------------ Staff scope ------------------------------- */

export async function listAssignedApplications(user: SessionUser): Promise<DriverApplication[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .select(APPLICATION_COLUMNS)
    .eq("assigned_recruiter_id", user.userId)
    .neq("status", "draft")
    .order("submitted_at", { ascending: false, nullsFirst: false })

  if (error) throw new Error(error.message)
  return (data as DriverApplication[]) ?? []
}

export async function listAllApplications(
  filter?: { status?: ApplicationStatus },
): Promise<DriverApplication[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase
    .from("driver_applications")
    .select(APPLICATION_COLUMNS)
    .order("created_at", { ascending: false })

  if (filter?.status) query = query.eq("status", filter.status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data as DriverApplication[]) ?? []
}

/**
 * Fetches a single application for a staff member, enforcing that recruiters
 * may only read applications assigned to them. HR admins may read any.
 */
export async function getApplicationForStaff(
  user: SessionUser,
  id: string,
): Promise<DriverApplication | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .select(APPLICATION_COLUMNS)
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  const app = (data as DriverApplication) ?? null
  if (!app) return null

  if (app.status === "draft") return null // drafts are never visible to staff
  if (user.role === "recruiter" && app.assigned_recruiter_id !== user.userId) {
    return null // not assigned → treated as not found
  }
  return app
}

export async function assignRecruiter(
  user: SessionUser,
  applicationId: string,
  recruiterId: string | null,
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("driver_applications")
    .update({ assigned_recruiter_id: recruiterId, updated_at: new Date().toISOString() })
    .eq("id", applicationId)

  if (error) throw new Error(error.message)
  await logEvent(user, applicationId, "assigned", null, null, `Assigned recruiter: ${recruiterId ?? "unassigned"}`)
}

export async function updateApplicationStatus(
  user: SessionUser,
  applicationId: string,
  toStatus: ApplicationStatus,
  note: string | null,
): Promise<DriverApplication> {
  const supabase = getSupabaseAdmin()

  const current = await getApplicationForStaff(user, applicationId)
  if (!current) throw new Error("Application not found or not accessible.")

  const { data, error } = await supabase
    .from("driver_applications")
    .update({
      status: toStatus,
      reviewer_notes: note ?? current.reviewer_notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)
    .select(APPLICATION_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  await logEvent(user, applicationId, "status_change", current.status, toStatus, note)
  return data as DriverApplication
}

/**
 * Persists the outcome of a BambooHR pending-employee sync onto the approved
 * application. On success the employee reference is stored and any prior error
 * cleared; on failure the error is stored and the employee id left null so the
 * sync remains retry-safe.
 */
export async function recordBambooHRSync(
  applicationId: string,
  result: { employeeId: string | null; error: string | null },
): Promise<DriverApplication> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .update({
      bamboohr_employee_id: result.employeeId,
      bamboohr_synced_at: result.employeeId ? new Date().toISOString() : null,
      bamboohr_sync_error: result.error,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)
    .select(APPLICATION_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data as DriverApplication
}

/* ------------------------------- Documents -------------------------------- */

export async function listDocumentsForApplication(applicationId: string): Promise<ApplicationDocument[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("application_documents")
    .select("*")
    .eq("application_id", applicationId)
    .order("uploaded_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data as ApplicationDocument[]) ?? []
}

export async function insertDocumentRecord(record: {
  application_id: string
  applicant_clerk_id: string
  doc_type: DocumentType
  file_path: string
  file_name: string
  mime_type: string | null
  size_bytes: number | null
}): Promise<ApplicationDocument> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("application_documents")
    .insert(record)
    .select("*")
    .single()

  if (error) throw new Error(error.message)
  return data as ApplicationDocument
}

export async function getDocumentById(id: string): Promise<ApplicationDocument | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("application_documents")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as ApplicationDocument) ?? null
}

export async function deleteDocument(id: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const doc = await getDocumentById(id)
  if (!doc) return

  await supabase.storage.from(DOCUMENTS_BUCKET).remove([doc.file_path])
  const { error } = await supabase.from("application_documents").delete().eq("id", id)
  if (error) throw new Error(error.message)
}

export async function uploadDocumentToStorage(
  path: string,
  file: ArrayBuffer,
  contentType: string,
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, file, { contentType, upsert: false })
  if (error) throw new Error(error.message)
}

/**
 * Creates a short-lived signed URL for a private document. The URL is generated
 * server-side only after the caller's authorization has been verified.
 */
export async function createDocumentSignedUrl(path: string, expiresInSeconds = 60): Promise<string> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(path, expiresInSeconds)
  if (error) throw new Error(error.message)
  return data.signedUrl
}

/* ------------------------------ Deletion ---------------------------------- */

/**
 * Permanently removes an application and everything attached to it: uploaded
 * documents (storage objects + rows) and the event history. Used both by an
 * applicant starting over after choosing the wrong position, and by staff
 * clearing an errant submission.
 */
export async function deleteApplicationCascade(applicationId: string): Promise<void> {
  const supabase = getSupabaseAdmin()

  // 1. Remove document blobs from storage, then their rows.
  const docs = await listDocumentsForApplication(applicationId)
  if (docs.length > 0) {
    const paths = docs.map((d) => d.file_path)
    await supabase.storage.from(DOCUMENTS_BUCKET).remove(paths)
    await supabase.from("application_documents").delete().eq("application_id", applicationId)
  }

  // 2. Remove the event history.
  await supabase.from("application_events").delete().eq("application_id", applicationId)

  // 3. Remove the application itself.
  const { error } = await supabase.from("driver_applications").delete().eq("id", applicationId)
  if (error) throw new Error(error.message)
}

/**
 * Applicant-facing: deletes the caller's own application so they can start a
 * fresh one (e.g. they applied for the wrong position). Scoped to their own
 * Clerk id. Returns the deleted position label for messaging, or null if none.
 */
export async function deleteMyApplication(user: SessionUser): Promise<string | null> {
  const app = await getMyApplication(user)
  if (!app) return null
  if (app.applicant_clerk_id !== user.userId) {
    throw new Error("You can only delete your own application.")
  }
  await deleteApplicationCascade(app.id)
  return app.position ?? null
}

/**
 * Staff-facing: deletes an application by id. HR admins and the owner may
 * delete any; recruiters only those assigned to them.
 */
export async function deleteApplicationAsStaff(user: SessionUser, applicationId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("driver_applications")
    .select("id, assigned_recruiter_id, status")
    .eq("id", applicationId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  const app = data as { id: string; assigned_recruiter_id: string | null; status: string } | null
  if (!app) throw new Error("Application not found.")

  if (user.role === "recruiter" && app.assigned_recruiter_id !== user.userId) {
    throw new Error("You can only delete applications assigned to you.")
  }
  await deleteApplicationCascade(applicationId)
}

/* -------------------------------- Events ---------------------------------- */

export async function logEvent(
  user: SessionUser,
  applicationId: string,
  eventType: string,
  fromStatus: ApplicationStatus | null,
  toStatus: ApplicationStatus | null,
  note: string | null,
): Promise<void> {
  const supabase = getSupabaseAdmin()
  await supabase.from("application_events").insert({
    application_id: applicationId,
    actor_clerk_id: user.userId,
    actor_role: user.role,
    event_type: eventType,
    from_status: fromStatus,
    to_status: toStatus,
    note,
  })
}

export async function listEvents(applicationId: string): Promise<ApplicationEvent[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("application_events")
    .select("*")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data as ApplicationEvent[]) ?? []
}
