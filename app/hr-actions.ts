"use server"

import { revalidatePath } from "next/cache"

import { getSessionUser, requireRole } from "@/lib/auth"
import {
  createEmployee,
  createTimeOffRequest,
  decideTimeOffRequest,
  deleteEmployee,
  type Employee,
  type EmployeeInput,
  getEmployee,
  updateEmployee,
} from "@/lib/employees-data"
import {
  deleteCompanyDocument,
  deleteOnboardingTask,
  HR_DOCUMENTS_BUCKET,
  insertCompanyDocument,
  insertOnboardingTask,
  setOnboardingTaskComplete,
  signDocumentUrl,
} from "@/lib/hr-data"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export interface HrActionState {
  ok: boolean
  message: string
}

const HR_ONLY = ["hr_admin"] as const

/* ------------------------------- Directory -------------------------------- */

export async function getEmployeeDetailAction(
  id: string,
): Promise<{ ok: true; employee: Employee } | { ok: false; message: string }> {
  await requireRole([...HR_ONLY], "/hr")
  try {
    const employee = await getEmployee(id)
    if (!employee) return { ok: false, message: "This employee no longer exists." }
    return { ok: true, employee }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not load this employee." }
  }
}

function readEmployeeForm(formData: FormData): EmployeeInput {
  const get = (k: string) => String(formData.get(k) ?? "").trim()
  return {
    firstName: get("first_name"),
    lastName: get("last_name"),
    jobTitle: get("job_title"),
    department: get("department"),
    division: get("division"),
    location: get("location"),
    workEmail: get("work_email"),
    mobilePhone: get("mobile_phone"),
    supervisor: get("supervisor"),
    hireDate: get("hire_date"),
    employmentStatus: get("employment_status") || "active",
    payRate: get("pay_rate"),
    payType: get("pay_type") || "hourly",
    benefitsSummary: get("benefits_summary"),
    driversLicense: get("drivers_license"),
    licenseState: get("license_state"),
    licenseExpiry: get("license_expiry"),
    vehicleInfo: get("vehicle_info"),
    emergencyContact: get("emergency_contact"),
  }
}

export async function createEmployeeAction(formData: FormData): Promise<HrActionState> {
  const admin = await requireRole([...HR_ONLY], "/hr")
  const input = readEmployeeForm(formData)
  if (!input.firstName || !input.lastName) {
    return { ok: false, message: "First and last name are required." }
  }
  try {
    await createEmployee(input, admin.userId)
    revalidatePath("/hr")
    return { ok: true, message: `${input.firstName} ${input.lastName} added to the directory.` }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not add the employee." }
  }
}

export async function updateEmployeeAction(id: string, formData: FormData): Promise<HrActionState> {
  await requireRole([...HR_ONLY], "/hr")
  const input = readEmployeeForm(formData)
  if (!input.firstName || !input.lastName) {
    return { ok: false, message: "First and last name are required." }
  }
  try {
    await updateEmployee(id, input)
    revalidatePath("/hr")
    return { ok: true, message: "Employee updated." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not update the employee." }
  }
}

export async function deleteEmployeeAction(id: string): Promise<HrActionState> {
  await requireRole([...HR_ONLY], "/hr")
  try {
    await deleteEmployee(id)
    revalidatePath("/hr")
    return { ok: true, message: "Employee removed." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not remove the employee." }
  }
}

/* ------------------------------- Time off --------------------------------- */

/** HR decision on a request. */
export async function setTimeOffStatusAction(
  requestId: string,
  status: "approved" | "denied",
  decisionNote?: string,
): Promise<HrActionState> {
  const admin = await requireRole([...HR_ONLY], "/hr")
  if (!requestId) return { ok: false, message: "Missing request id." }
  try {
    await decideTimeOffRequest(requestId, status, admin.userId, decisionNote)
    revalidatePath("/hr")
    return { ok: true, message: `Request ${status}.` }
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Could not update the time-off request.",
    }
  }
}

function daysBetween(start: string, end: string): number {
  const s = new Date(start)
  const e = new Date(end)
  const diff = Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1
  return diff > 0 ? diff : 0
}

/** Employee self-service: submit a new time-off request. Any signed-in user. */
export async function submitTimeOffRequestAction(formData: FormData): Promise<HrActionState> {
  const user = await getSessionUser()
  if (!user) return { ok: false, message: "You must be signed in to request time off." }

  const typeName = String(formData.get("type_name") ?? "Vacation").trim() || "Vacation"
  const startDate = String(formData.get("start_date") ?? "").trim()
  const endDate = String(formData.get("end_date") ?? "").trim()
  const note = String(formData.get("note") ?? "").trim() || null

  if (!startDate || !endDate) return { ok: false, message: "Choose a start and end date." }
  if (new Date(endDate) < new Date(startDate)) {
    return { ok: false, message: "The end date can't be before the start date." }
  }

  try {
    await createTimeOffRequest({
      requesterClerkId: user.userId,
      requesterName: user.fullName || user.email || "Employee",
      requesterEmail: user.email ?? null,
      typeName,
      startDate,
      endDate,
      days: daysBetween(startDate, endDate),
      note,
    })
    revalidatePath("/time-off")
    revalidatePath("/hr")
    return { ok: true, message: "Time-off request submitted for approval." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not submit your request." }
  }
}

/* ------------------------------- Documents -------------------------------- */

const MAX_DOC_BYTES = 25 * 1024 * 1024 // 25 MB

export async function uploadDocumentAction(formData: FormData): Promise<HrActionState> {
  const admin = await requireRole([...HR_ONLY], "/hr")

  const title = String(formData.get("title") ?? "").trim()
  const category = String(formData.get("category") ?? "other").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const file = formData.get("file")

  if (!title) return { ok: false, message: "Please enter a document title." }
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Please choose a file to upload." }
  }
  if (file.size > MAX_DOC_BYTES) {
    return { ok: false, message: "File is too large. Maximum size is 25 MB." }
  }

  try {
    const supabase = getSupabaseAdmin()
    const safeName = file.name.replace(/[^\w.\-]+/g, "_")
    const filePath = `${category}/${crypto.randomUUID()}-${safeName}`

    const { error: uploadError } = await supabase.storage
      .from(HR_DOCUMENTS_BUCKET)
      .upload(filePath, file, { contentType: file.type || "application/octet-stream", upsert: false })
    if (uploadError) return { ok: false, message: `Upload failed: ${uploadError.message}` }

    await insertCompanyDocument({
      title,
      category,
      description,
      file_path: filePath,
      file_name: file.name,
      mime_type: file.type || null,
      size_bytes: file.size,
      uploaded_by_clerk_id: admin.userId,
    })

    revalidatePath("/hr")
    return { ok: true, message: `"${title}" uploaded.` }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not upload the document." }
  }
}

export async function deleteDocumentAction(id: string): Promise<HrActionState> {
  await requireRole([...HR_ONLY], "/hr")
  try {
    await deleteCompanyDocument(id)
    revalidatePath("/hr")
    return { ok: true, message: "Document deleted." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not delete the document." }
  }
}

/** Returns a short-lived signed URL for a private document. */
export async function getDocumentUrlAction(filePath: string): Promise<{ url: string | null }> {
  await requireRole([...HR_ONLY], "/hr")
  const url = await signDocumentUrl(filePath)
  return { url }
}

/* ------------------------------ Onboarding -------------------------------- */

export async function addOnboardingTaskAction(formData: FormData): Promise<HrActionState> {
  const admin = await requireRole([...HR_ONLY], "/hr")

  const hireName = String(formData.get("hire_name") ?? "").trim()
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const category = String(formData.get("category") ?? "general").trim()
  const dueDate = String(formData.get("due_date") ?? "").trim() || null

  if (!hireName) return { ok: false, message: "Enter the new hire's name." }
  if (!title) return { ok: false, message: "Enter a task title." }

  try {
    await insertOnboardingTask({
      hire_name: hireName,
      title,
      description,
      category,
      due_date: dueDate,
      created_by_clerk_id: admin.userId,
    })
    revalidatePath("/hr")
    return { ok: true, message: "Task added." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not add the task." }
  }
}

export async function toggleOnboardingTaskAction(id: string, isComplete: boolean): Promise<HrActionState> {
  await requireRole([...HR_ONLY], "/hr")
  try {
    await setOnboardingTaskComplete(id, isComplete)
    revalidatePath("/hr")
    return { ok: true, message: "Task updated." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not update the task." }
  }
}

export async function deleteOnboardingTaskAction(id: string): Promise<HrActionState> {
  await requireRole([...HR_ONLY], "/hr")
  try {
    await deleteOnboardingTask(id)
    revalidatePath("/hr")
    return { ok: true, message: "Task removed." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Could not remove the task." }
  }
}
