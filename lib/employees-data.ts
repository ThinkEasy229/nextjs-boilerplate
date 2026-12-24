import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"

/* ------------------------------- Employees -------------------------------- */

export interface Employee {
  id: string
  firstName: string
  lastName: string
  displayName: string
  jobTitle: string | null
  department: string | null
  division: string | null
  location: string | null
  workEmail: string | null
  homeEmail: string | null
  mobilePhone: string | null
  homePhone: string | null
  supervisor: string | null
  hireDate: string | null
  employmentStatus: string
  photoUrl: string | null
  clerkUserId: string | null
  payRate: number | null
  payType: string | null
  benefitsSummary: string | null
  driversLicense: string | null
  licenseState: string | null
  licenseExpiry: string | null
  vehicleInfo: string | null
  emergencyContact: string | null
  onfleetWorkerId: string | null
  createdAt: string
}

type EmployeeRow = {
  id: string
  first_name: string
  last_name: string
  job_title: string | null
  department: string | null
  division: string | null
  location: string | null
  work_email: string | null
  home_email: string | null
  mobile_phone: string | null
  home_phone: string | null
  supervisor: string | null
  hire_date: string | null
  employment_status: string
  photo_url: string | null
  clerk_user_id: string | null
  pay_rate: number | null
  pay_type: string | null
  benefits_summary: string | null
  drivers_license: string | null
  license_state: string | null
  license_expiry: string | null
  vehicle_info: string | null
  emergency_contact: string | null
  onfleet_worker_id: string | null
  created_at: string
}

function mapEmployee(row: EmployeeRow): Employee {
  const displayName = `${row.first_name} ${row.last_name}`.trim() || "Unnamed"
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    displayName,
    jobTitle: row.job_title,
    department: row.department,
    division: row.division,
    location: row.location,
    workEmail: row.work_email,
    homeEmail: row.home_email,
    mobilePhone: row.mobile_phone,
    homePhone: row.home_phone,
    supervisor: row.supervisor,
    hireDate: row.hire_date,
    employmentStatus: row.employment_status,
    photoUrl: row.photo_url,
    clerkUserId: row.clerk_user_id,
    payRate: row.pay_rate,
    payType: row.pay_type,
    benefitsSummary: row.benefits_summary,
    driversLicense: row.drivers_license,
    licenseState: row.license_state,
    licenseExpiry: row.license_expiry,
    vehicleInfo: row.vehicle_info,
    emergencyContact: row.emergency_contact,
    onfleetWorkerId: row.onfleet_worker_id,
    createdAt: row.created_at,
  }
}

export async function listEmployees(): Promise<Employee[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .order("last_name", { ascending: true })
    .order("first_name", { ascending: true })
  if (error) throw new Error(`Could not load employees: ${error.message}`)
  return (data as EmployeeRow[]).map(mapEmployee)
}

export async function getEmployee(id: string): Promise<Employee | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("employees").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(`Could not load employee: ${error.message}`)
  return data ? mapEmployee(data as EmployeeRow) : null
}

export interface EmployeeInput {
  firstName: string
  lastName: string
  jobTitle?: string | null
  department?: string | null
  division?: string | null
  location?: string | null
  workEmail?: string | null
  homeEmail?: string | null
  mobilePhone?: string | null
  homePhone?: string | null
  supervisor?: string | null
  hireDate?: string | null
  employmentStatus?: string
  payRate?: string | number | null
  payType?: string | null
  benefitsSummary?: string | null
  driversLicense?: string | null
  licenseState?: string | null
  licenseExpiry?: string | null
  vehicleInfo?: string | null
  emergencyContact?: string | null
  onfleetWorkerId?: string | null
}

function toRow(input: EmployeeInput) {
  const clean = (v?: string | null) => {
    const t = (v ?? "").trim()
    return t.length ? t : null
  }
  const num = (v?: string | number | null) => {
    if (v === null || v === undefined || v === "") return null
    const n = typeof v === "number" ? v : Number(v)
    return Number.isFinite(n) ? n : null
  }
  return {
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    job_title: clean(input.jobTitle),
    department: clean(input.department),
    division: clean(input.division),
    location: clean(input.location),
    work_email: clean(input.workEmail),
    home_email: clean(input.homeEmail),
    mobile_phone: clean(input.mobilePhone),
    home_phone: clean(input.homePhone),
    supervisor: clean(input.supervisor),
    hire_date: clean(input.hireDate),
    employment_status: (input.employmentStatus ?? "active").trim() || "active",
    pay_rate: num(input.payRate),
    pay_type: clean(input.payType) ?? "hourly",
    benefits_summary: clean(input.benefitsSummary),
    drivers_license: clean(input.driversLicense),
    license_state: clean(input.licenseState),
    license_expiry: clean(input.licenseExpiry),
    vehicle_info: clean(input.vehicleInfo),
    emergency_contact: clean(input.emergencyContact),
    onfleet_worker_id: clean(input.onfleetWorkerId),
  }
}

export async function createEmployee(input: EmployeeInput, createdByClerkId: string): Promise<Employee> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("employees")
    .insert({ ...toRow(input), created_by_clerk_id: createdByClerkId })
    .select("*")
    .single()
  if (error) throw new Error(`Could not create employee: ${error.message}`)
  return mapEmployee(data as EmployeeRow)
}

export async function updateEmployee(id: string, input: EmployeeInput): Promise<Employee> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("employees")
    .update({ ...toRow(input), updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single()
  if (error) throw new Error(`Could not update employee: ${error.message}`)
  return mapEmployee(data as EmployeeRow)
}

export async function deleteEmployee(id: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("employees").delete().eq("id", id)
  if (error) throw new Error(`Could not delete employee: ${error.message}`)
}

/** Finds the employee record linked to a signed-in Clerk user (for the portal). */
export async function getEmployeeByClerkId(clerkUserId: string): Promise<Employee | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle()
  if (error) throw new Error(`Could not load your employee record: ${error.message}`)
  return data ? mapEmployee(data as EmployeeRow) : null
}

/** Links an employee record to a Clerk user id (called when a login key is redeemed). */
export async function linkEmployeeToClerk(employeeId: string, clerkUserId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("employees")
    .update({ clerk_user_id: clerkUserId, updated_at: new Date().toISOString() })
    .eq("id", employeeId)
  if (error) throw new Error(`Could not link your account: ${error.message}`)
}

/** Splits a legal name into first / last. */
function splitName(fullName: string | null): { firstName: string; lastName: string } {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { firstName: "Pending", lastName: "Ambassador" }
  if (parts.length === 1) return { firstName: parts[0], lastName: "(pending)" }
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") }
}

/** A clearly-provisional start date HR confirms later (14 days out, YYYY-MM-DD). */
export function placeholderStartDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 14)
  return d.toISOString().slice(0, 10)
}

/**
 * Creates an in-house employee record from an approved application.
 * Onboarding-safe fields only: no documents or verification data. Returns the
 * new employee's id. Replaces the former BambooHR onboarding sync.
 */
export async function createEmployeeFromApplication(application: {
  full_name: string | null
  email: string | null
  phone: string | null
  home_market: string | null
  vehicle_year?: number | null
  vehicle_make?: string | null
  vehicle_model?: string | null
  vehicle_color?: string | null
}, jobTitle: string, createdByClerkId: string): Promise<string> {
  const { firstName, lastName } = splitName(application.full_name)
  // Compose the ambassador's vehicle (the campaign asset) into a single
  // "year color make model" string for the employee directory.
  const vehicleInfo =
    [
      application.vehicle_year,
      application.vehicle_color,
      application.vehicle_make,
      application.vehicle_model,
    ]
      .filter(Boolean)
      .join(" ")
      .trim() || null
  const employee = await createEmployee(
    {
      firstName,
      lastName,
      jobTitle,
      workEmail: application.email,
      mobilePhone: application.phone,
      location: application.home_market,
      vehicleInfo,
      hireDate: placeholderStartDate(),
      employmentStatus: "onboarding",
    },
    createdByClerkId,
  )
  return employee.id
}

/* ---------------------------- Time-off requests --------------------------- */

export type TimeOffStatus = "requested" | "approved" | "denied" | "canceled"

export interface TimeOffRequest {
  id: string
  requesterClerkId: string
  requesterName: string
  requesterEmail: string | null
  employeeId: string | null
  typeName: string
  startDate: string
  endDate: string
  days: number | null
  note: string | null
  status: TimeOffStatus
  decisionNote: string | null
  decidedByClerkId: string | null
  decidedAt: string | null
  createdAt: string
}

type TimeOffRow = {
  id: string
  requester_clerk_id: string
  requester_name: string
  requester_email: string | null
  employee_id: string | null
  type_name: string
  start_date: string
  end_date: string
  days: number | null
  note: string | null
  status: string
  decision_note: string | null
  decided_by_clerk_id: string | null
  decided_at: string | null
  created_at: string
}

function mapTimeOff(row: TimeOffRow): TimeOffRequest {
  return {
    id: row.id,
    requesterClerkId: row.requester_clerk_id,
    requesterName: row.requester_name,
    requesterEmail: row.requester_email,
    employeeId: row.employee_id,
    typeName: row.type_name,
    startDate: row.start_date,
    endDate: row.end_date,
    days: row.days,
    note: row.note,
    status: row.status as TimeOffStatus,
    decisionNote: row.decision_note,
    decidedByClerkId: row.decided_by_clerk_id,
    decidedAt: row.decided_at,
    createdAt: row.created_at,
  }
}

export async function listTimeOffRequests(): Promise<TimeOffRequest[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_off_requests")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Could not load time-off requests: ${error.message}`)
  return (data as TimeOffRow[]).map(mapTimeOff)
}

export async function listTimeOffRequestsForUser(clerkUserId: string): Promise<TimeOffRequest[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_off_requests")
    .select("*")
    .eq("requester_clerk_id", clerkUserId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Could not load your time-off requests: ${error.message}`)
  return (data as TimeOffRow[]).map(mapTimeOff)
}

export interface TimeOffInput {
  requesterClerkId: string
  requesterName: string
  requesterEmail?: string | null
  typeName: string
  startDate: string
  endDate: string
  days?: number | null
  note?: string | null
}

export async function createTimeOffRequest(input: TimeOffInput): Promise<TimeOffRequest> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_off_requests")
    .insert({
      requester_clerk_id: input.requesterClerkId,
      requester_name: input.requesterName,
      requester_email: input.requesterEmail ?? null,
      type_name: input.typeName,
      start_date: input.startDate,
      end_date: input.endDate,
      days: input.days ?? null,
      note: input.note ?? null,
      status: "requested",
    })
    .select("*")
    .single()
  if (error) throw new Error(`Could not submit time-off request: ${error.message}`)
  return mapTimeOff(data as TimeOffRow)
}

export async function decideTimeOffRequest(
  id: string,
  status: "approved" | "denied",
  decidedByClerkId: string,
  decisionNote?: string,
): Promise<TimeOffRequest> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("time_off_requests")
    .update({
      status,
      decision_note: decisionNote ?? null,
      decided_by_clerk_id: decidedByClerkId,
      decided_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single()
  if (error) throw new Error(`Could not update the request: ${error.message}`)
  return mapTimeOff(data as TimeOffRow)
}
