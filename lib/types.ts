export type ApplicationStatus = "draft" | "submitted" | "under_review" | "approved" | "rejected"

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "draft",
  "submitted",
  "under_review",
  "approved",
  "rejected",
]

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Not moving forward",
}

export type DocumentType = "vehicle_photo" | "drivers_license" | "insurance" | "other"

export const DOCUMENT_TYPES: DocumentType[] = [
  "vehicle_photo",
  "drivers_license",
  "insurance",
  "other",
]

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  vehicle_photo: "Vehicle photo",
  drivers_license: "Driver's license",
  insurance: "Auto-insurance proof",
  other: "Other supporting document",
}

export const MILITARY_AFFILIATIONS = [
  "U.S. Veteran",
  "Transitioning Service Member",
  "Guard / Reserve",
  "Military Spouse",
  "No Military Affiliation",
] as const

export const SERVICE_BRANCHES = ["Army", "Marine Corps", "Navy", "Air Force", "Space Force", "Coast Guard"] as const

export const CAMPAIGN_CATEGORIES = [
  "Food & Beverage",
  "Retail & Consumer",
  "Technology",
  "Entertainment & Events",
  "Automotive",
  "Local Services",
  "Sports & Fitness",
  "Fashion & Beauty",
] as const

export const VEHICLE_CONDITIONS = ["Excellent", "Good", "Fair"] as const

/**
 * Driving positions an applicant can apply for through the tracked application
 * flow. All of them use the same driver/vehicle/insurance intake, so they share
 * one pipeline; the position is what the applicant is applying to do.
 */
export const DRIVER_POSITIONS = [
  "Brand Ambassador Driver",
  "Delivery Driver",
  "Event Activation Driver",
  "Fleet / Commercial Driver",
] as const

export type DriverPosition = (typeof DRIVER_POSITIONS)[number]

export const DEFAULT_DRIVER_POSITION: DriverPosition = "Brand Ambassador Driver"

/**
 * A position uses the vehicle-centric driver intake when it is a driving role.
 * A null/blank position means a fresh driver draft, so it counts as a driver
 * role too. Company roles (sales, install, design, HR, etc.) use the lighter
 * general intake instead.
 */
export const PREMIUM_VEHICLE_POSITION = "Premium Vehicle Brand Ambassador (Your Luxury Car)"

export function isDriverPosition(position: string | null | undefined): boolean {
  if (!position) return true
  return (DRIVER_POSITIONS as readonly string[]).includes(position) || position === PREMIUM_VEHICLE_POSITION
}

export interface DriverApplication {
  id: string
  applicant_clerk_id: string
  status: ApplicationStatus
  assigned_recruiter_id: string | null
  position: string | null
  full_name: string | null
  email: string | null
  phone: string | null
  // Vehicle (the campaign asset)
  vehicle_type: string | null
  vehicle_year: number | null
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_color: string | null
  vehicle_condition: string | null
  // Markets & availability
  home_market: string | null
  travel_areas: string | null
  weekly_availability: string | null
  event_availability: boolean
  // Verification & comfort
  license_number: string | null
  license_state: string | null
  has_drivers_license: boolean
  has_auto_insurance: boolean
  comfortable_on_camera: boolean
  is_25_or_older: boolean
  clean_driving_record: boolean
  background_check_consent: boolean
  // Campaign preferences
  campaign_categories: string | null
  social_experience: string | null
  applicant_notes: string | null
  // Military service (optional, voluntary)
  military_affiliation: string | null
  branch_of_service: string | null
  service_notes: string | null
  reviewer_notes: string | null
  // BambooHR onboarding sync (populated on approval)
  bamboohr_employee_id: string | null
  bamboohr_synced_at: string | null
  bamboohr_sync_error: string | null
  created_at: string
  updated_at: string
  submitted_at: string | null
}

export interface ApplicationDocument {
  id: string
  application_id: string
  applicant_clerk_id: string
  doc_type: DocumentType
  file_path: string
  file_name: string
  mime_type: string | null
  size_bytes: number | null
  uploaded_at: string
}

export type WrapSubmissionStatus = "submitted" | "in_production" | "completed" | "archived"

export const WRAP_SUBMISSION_STATUSES: WrapSubmissionStatus[] = [
  "submitted",
  "in_production",
  "completed",
  "archived",
]

export const WRAP_STATUS_LABELS: Record<WrapSubmissionStatus, string> = {
  submitted: "New submission",
  in_production: "In production",
  completed: "Completed",
  archived: "Archived",
}

export type CoverageLevel = "accent" | "partial" | "full" | "commercial"

export const COVERAGE_LEVELS: { id: CoverageLevel; name: string; blurb: string }[] = [
  { id: "accent", name: "Accent Wrap", blurb: "Stripes, hood, mirrors & trim" },
  { id: "partial", name: "Partial Wrap", blurb: "Half-body, doors & panels" },
  { id: "full", name: "Full Wrap", blurb: "Bumper-to-bumper color change" },
  { id: "commercial", name: "Commercial Fleet", blurb: "Full branding + graphics" },
]

export const COVERAGE_LABELS: Record<CoverageLevel, string> = {
  accent: "Accent Wrap",
  partial: "Partial Wrap",
  full: "Full Wrap",
  commercial: "Commercial Fleet",
}

export interface WrapSubmission {
  id: string
  submitter_clerk_id: string
  submitter_name: string | null
  submitter_email: string | null
  status: WrapSubmissionStatus
  // Vehicle + wrap specification snapshot
  vehicle_id: string
  vehicle_name: string
  color_id: string
  color_name: string
  color_hex: string
  finish_id: string
  finish_name: string
  style_id: string
  style_name: string
  accent_id: string | null
  accent_name: string | null
  accent_hex: string | null
  coverage_sqft: number | null
  summary: string
  // Wrap brief / questionnaire
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_year: number | null
  brand_name: string | null
  wrap_message: string | null
  logo_notes: string | null
  theme_vibe: string | null
  coverage_level: string | null
  contact_phone: string | null
  // AI render stored privately in the wrap-renders bucket
  render_path: string | null
  // Every generated camera angle (driver, passenger, front, rear, hood) so the
  // design team can inspect the whole vehicle, not just the primary view.
  render_paths: StoredRenderView[]
  render_prompt: string | null
  // Design team notes
  design_notes: string | null
  created_at: string
  updated_at: string
}

/** A single stored render angle: which side/view it shows and its object path. */
export interface StoredRenderView {
  side: string
  path: string
}

// Billboard submissions share the same 4-state lifecycle as wraps.
export type BillboardSubmissionStatus = WrapSubmissionStatus
export const BILLBOARD_SUBMISSION_STATUSES = WRAP_SUBMISSION_STATUSES
export const BILLBOARD_STATUS_LABELS = WRAP_STATUS_LABELS

export interface BillboardSubmission {
  id: string
  submitter_clerk_id: string
  submitter_name: string | null
  submitter_email: string | null
  contact_phone: string | null
  status: BillboardSubmissionStatus
  // Billboard location + spec snapshot
  billboard_id: string
  billboard_name: string
  state_code: string
  state_name: string
  city: string | null
  billboard_type: string
  format_name: string
  width_ft: number | null
  height_ft: number | null
  resolution: string | null
  daily_impressions: number | null
  // Creative brief
  brand_name: string | null
  headline: string | null
  message: string | null
  logo_notes: string | null
  theme_vibe: string | null
  summary: string
  // AI render stored privately in the billboard-renders bucket
  render_path: string | null
  render_prompt: string | null
  used_reference: boolean
  // Design team notes
  design_notes: string | null
  created_at: string
  updated_at: string
}

export interface ApplicationEvent {
  id: string
  application_id: string
  actor_clerk_id: string
  actor_role: string
  event_type: string
  from_status: ApplicationStatus | null
  to_status: ApplicationStatus | null
  note: string | null
  created_at: string
}

// Marketing leads captured from the free-mockup landing page.
export type LeadInterest = "wrap" | "billboard" | "both"
export type LeadStatus = "new" | "contacted" | "won" | "lost"

export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "won", "lost"]
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  won: "Won",
  lost: "Lost",
}

export interface Lead {
  id: string
  name: string
  business_name: string | null
  email: string | null
  phone: string | null
  interest: LeadInterest
  message: string | null
  city: string | null
  state_code: string | null
  source: string
  status: LeadStatus
  notified: boolean
  // Optional qualifiers captured on the contact form based on interest.
  vehicle_count: string | null
  campaign_budget: string | null
  // Referral tracking — populated when a lead comes in via /refer.
  referrer_name: string | null
  referrer_email: string | null
  referrer_phone: string | null
  created_at: string
  updated_at: string
}

// Google-review request texts sent to customers.
export type ReviewSmsStatus = "queued" | "sent" | "failed"

export interface ReviewRequest {
  id: string
  customer_name: string
  phone: string
  sent_by_clerk_id: string
  lead_id: string | null
  sms_status: ReviewSmsStatus
  fail_reason: string | null
  created_at: string
}
