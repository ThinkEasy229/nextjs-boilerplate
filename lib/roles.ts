export const ROLES = ["applicant", "client", "driver", "employee", "manager", "recruiter", "design", "hr_admin", "owner"] as const

export type Role = (typeof ROLES)[number]

export const DEFAULT_ROLE: Role = "applicant"

export const ROLE_LABELS: Record<Role, string> = {
  applicant: "Applicant",
  client: "Client",
  driver: "Driver",
  employee: "Employee",
  manager: "Sales Manager",
  recruiter: "Recruiter",
  design: "Design & Wrap",
  hr_admin: "HR Admin",
  owner: "Owner",
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

/**
 * Bootstrap owner allowlist. Anyone signing in with one of these emails is
 * always resolved as the Owner, even before any Clerk role metadata is set.
 * This solves the chicken-and-egg problem of granting the very first owner.
 * Extend it at runtime via the OWNER_EMAILS env var (comma-separated).
 */
const BOOTSTRAP_OWNER_EMAILS = ["xavier@thinkeasyagency.com"]

export function isBootstrapOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const normalized = email.trim().toLowerCase()
  const fromEnv = (process.env.OWNER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return BOOTSTRAP_OWNER_EMAILS.map((e) => e.toLowerCase()).includes(normalized) || fromEnv.includes(normalized)
}

/**
 * Normalizes an unknown role value (e.g. from Clerk publicMetadata) into a
 * known Role, falling back to the default applicant role.
 */
export function normalizeRole(value: unknown): Role {
  return isRole(value) ? value : DEFAULT_ROLE
}

export function isStaffRole(role: Role): boolean {
  return role === "recruiter" || role === "hr_admin" || role === "owner"
}

/** Every real staff/employee role (excludes applicants and the public). */
export const EMPLOYEE_ROLES: Role[] = ["employee", "manager", "recruiter", "design", "hr_admin", "owner"]

export function isEmployeeRole(role: Role): boolean {
  return EMPLOYEE_ROLES.includes(role)
}

/**
 * Roles that can run the sales & campaign operations consoles (leads pipeline
 * lives under HR only). The Sales Manager oversees campaigns, prospects,
 * tracking, support, marketing, and customer reviews.
 */
export function canManageSales(role: Role): boolean {
  return role === "manager" || role === "recruiter" || role === "hr_admin" || role === "owner"
}

/** The dedicated top-level owner role, above HR Admin. */
export function isOwnerRole(role: Role): boolean {
  return role === "owner"
}

/** Roles that can manage HR (HR Admin, and the Owner who inherits HR access). */
export function canManageHr(role: Role): boolean {
  return role === "hr_admin" || role === "owner"
}

/** Roles that may view and manage the Design & Wrap submission queue. */
export function canManageWrapSubmissions(role: Role): boolean {
  return role === "design" || role === "hr_admin" || role === "owner"
}
