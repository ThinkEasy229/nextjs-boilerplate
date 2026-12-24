// Shared hiring configuration. Safe for the browser: contains worker pay only
// (approved public figures). Client charge rates live exclusively in the
// hiring_rate_cards table and are never imported into applicant code.

export const CONSENT_TEXT =
  "I confirm the information I provided is true. I agree Think Easy Agency may contact me by phone, text, and email about roles and events. I understand applying does not guarantee a role, campaign, start date, or pay rate, and that any offer will be in writing after screening, agreement, classification, and insurance requirements are met."

export const CONSENT_VERSION = "2026-12-24 (attorney review pending)"

export const NEXT_STEP_PROMISE = "Mrs. Wade will contact you within 48 hours."

export const DAY_RATE_NOTE =
  "Half-day, overtime past 8 hours, and weekly/monthly retainer rates per written agreement."

/**
 * Email delivery switch. Testing on Dec 24 showed the Resend domain
 * thinkeasyagency.com is not verified, so mail only reaches the Resend account
 * owner. While this is false the app sends no applicant receipts, no resume
 * links, and no staff notifications, and the pages never promise them.
 * Flip to true only after the domain is verified and a test delivery succeeds.
 */
export const HIRING_EMAIL_DELIVERY_VERIFIED = false
export const HIRING_EMAIL_FROM = "Think Easy Hiring <hiring@thinkeasyagency.com>"

export type Track = "driver" | "installer" | "ambassador" | "content" | "sdr"
export type Lane = "sdr" | "installer_content" | "ambassador_field"
export type OwnerHead = "Wade" | "McCloud" | "Miller" | "Stewart" | "Hurst"

export interface HiringRole {
  id: string
  label: string
  track: Track | null
  lane: Lane | null
  /** Approved worker pay, already worded. null = no figure until Zay confirms. */
  pay: string | null
  dayRate?: number
  blurb: string
}

export const HIRING_ROLES: HiringRole[] = [
  {
    id: "brand_ambassador_driver",
    label: "Brand Ambassador Driver",
    track: "driver",
    lane: "ambassador_field",
    pay: "$700/mo + bonuses, per written agreement",
    blurb: "Drive your own car with a brand wrap during a campaign.",
  },
  {
    id: "premium_vehicle_ambassador",
    label: "Premium Vehicle Ambassador",
    track: "driver",
    lane: "ambassador_field",
    pay: "$1,500/mo, per written agreement",
    blurb: "Premium or late-model vehicle, wrapped for a campaign.",
  },
  {
    id: "event_ambassador",
    label: "Event Ambassador",
    track: "ambassador",
    lane: "ambassador_field",
    pay: null,
    dayRate: 200,
    blurb: "Greet people, run demos, and capture leads at events.",
  },
  {
    id: "premium_ambassador",
    label: "Premium Ambassador",
    track: "ambassador",
    lane: "ambassador_field",
    pay: null,
    dayRate: 275,
    blurb: "Lead high-profile brand moments with polish.",
  },
  {
    id: "team_lead",
    label: "Ambassador Team Lead",
    track: "ambassador",
    lane: "ambassador_field",
    pay: null,
    dayRate: 325,
    blurb: "Run the event team on site and keep the day on track.",
  },
  {
    id: "content_creator",
    label: "Content Creator / UGC",
    track: "content",
    lane: "installer_content",
    pay: null,
    dayRate: 250,
    blurb: "Shoot and edit short-form content for brand campaigns.",
  },
  {
    id: "social_media",
    label: "Social Media / Content",
    track: "content",
    lane: "installer_content",
    pay: null,
    blurb: "Plan, post, and report on brand social accounts.",
  },
  {
    id: "wrap_installer",
    label: "Wrap Installer",
    track: "installer",
    lane: "installer_content",
    pay: "$24–34/hr, per written agreement",
    blurb: "Install vinyl wraps on cars, trucks, and fleets.",
  },
  {
    id: "wrap_installer_trainee",
    label: "Wrap Installer Trainee",
    track: "installer",
    lane: "installer_content",
    pay: null,
    blurb: "Learn wrap installation alongside our installers.",
  },
  {
    id: "field_crew",
    label: "Field / Activation Crew",
    track: null,
    lane: "ambassador_field",
    pay: null,
    blurb: "Set up, run, and break down event activations.",
  },
  {
    id: "sdr",
    label: "SDR (Sales Development)",
    track: "sdr",
    lane: "sdr",
    pay: "$17–22/hr + commission/bonus, per written agreement",
    blurb: "Call and set appointments with local businesses.",
  },
  {
    id: "other",
    label: "Other interest",
    track: null,
    lane: null,
    pay: null,
    blurb: "Tell us what you would like to do.",
  },
]

export const ROLE_IDS = HIRING_ROLES.map((r) => r.id)
export const roleById = (id: string) => HIRING_ROLES.find((r) => r.id === id)
export const roleLabel = (id: string) => roleById(id)?.label ?? id

export function rolePayText(role: HiringRole): string | null {
  if (role.dayRate) return `$${role.dayRate}/day (up to 8 hours), per written agreement`
  return role.pay
}

export function tracksForRoles(roles: string[]): Track[] {
  const order: Track[] = ["driver", "installer", "ambassador", "content", "sdr"]
  const set = new Set(roles.map((r) => roleById(r)?.track).filter(Boolean) as Track[])
  return order.filter((t) => set.has(t))
}

export const LANES: Record<Lane, { label: string; head: OwnerHead; roles: string[] }> = {
  sdr: { label: "SDR", head: "Miller", roles: ["sdr"] },
  installer_content: {
    label: "Installer + Content/Social",
    head: "Stewart",
    roles: ["wrap_installer", "wrap_installer_trainee", "content_creator", "social_media"],
  },
  ambassador_field: {
    label: "Ambassador + Field",
    head: "Hurst",
    roles: [
      "brand_ambassador_driver",
      "premium_vehicle_ambassador",
      "event_ambassador",
      "premium_ambassador",
      "team_lead",
      "field_crew",
    ],
  },
}

export const OWNER_HEADS: { id: OwnerHead; label: string }[] = [
  { id: "Wade", label: "Mrs. Wade" },
  { id: "McCloud", label: "Ms. McCloud" },
  { id: "Miller", label: "Ms. Miller" },
  { id: "Stewart", label: "Ms. Stewart" },
  { id: "Hurst", label: "Ms. Hurst" },
]
export const ownerLabel = (id: string | null) => OWNER_HEADS.find((o) => o.id === id)?.label ?? "Unassigned"

export const STAGES = [
  { id: "interest", label: "Interest", hint: "Started, not complete" },
  { id: "applied", label: "Applied", hint: "General + supplement complete" },
  { id: "screening", label: "Screening", hint: "Mrs. Wade phone screen scheduled/done" },
  { id: "interview", label: "Interview", hint: "Lane head interview scheduled/done" },
  { id: "bench", label: "Bench — Vetted", hint: "Approved; agreement/classification/insurance in progress" },
  { id: "campaign_ready", label: "Campaign-Ready", hint: "Signed, cleared, trained/briefed" },
  { id: "assigned", label: "Assigned / Active", hint: "On campaign/event now" },
  { id: "not_now", label: "Not Now", hint: "Respectful close, reason logged" },
  { id: "unresponsive", label: "Unresponsive", hint: "3 touches, no reply, parked not deleted" },
] as const
export type StageId = (typeof STAGES)[number]["id"]
export const STAGE_IDS = STAGES.map((s) => s.id) as StageId[]
export const stageLabel = (id: string) => STAGES.find((s) => s.id === id)?.label ?? id

export const REFERRAL_SOURCES = [
  { id: "event", label: "At an event" },
  { id: "flyer", label: "Flyer or QR code" },
  { id: "social", label: "Social media" },
  { id: "referral", label: "Someone referred me" },
  { id: "other", label: "Other" },
] as const

export type SupplementFieldType = "text" | "textarea" | "number" | "url" | "yesno" | "ack"

export interface SupplementField {
  key: string
  label: string
  type: SupplementFieldType
  optional?: boolean
  hint?: string
  /** Only ask when this role is selected. */
  onlyFor?: string
}

export const SUPPLEMENTS: Record<Track, { title: string; fields: SupplementField[] }> = {
  driver: {
    title: "Driver questions",
    fields: [
      { key: "vehicle", label: "Vehicle year, make, and model", type: "text", hint: "Example: 2021 Toyota Camry" },
      { key: "own_vehicle", label: "Do you own this vehicle?", type: "yesno" },
      { key: "insurance_current", label: "Is your auto insurance current?", type: "yesno", hint: "Yes or no only. Do not enter policy numbers." },
      { key: "license_valid", label: "Is your driver's license valid?", type: "yesno" },
      { key: "record_issues", label: "Any issues on your driving record?", type: "yesno", hint: "Yes or no only. No details needed." },
      { key: "weekly_miles", label: "About how many miles do you drive each week?", type: "number" },
      { key: "wrap_ok", label: "Are you OK with a wrap on your vehicle for the campaign term?", type: "yesno" },
      { key: "content_comfort", label: "Are you comfortable making content or posting on social media?", type: "yesno" },
    ],
  },
  installer: {
    title: "Wrap installer questions",
    fields: [
      { key: "experience_years", label: "Years of wrap or install experience", type: "number", hint: "Enter 0 if you are new." },
      { key: "films_tools", label: "Films and tools you have used", type: "textarea", optional: true },
      { key: "own_tools", label: "Do you have your own install tools?", type: "yesno" },
      { key: "portfolio", label: "Portfolio link", type: "url", optional: true, hint: "Instagram, Google Drive, or website" },
      { key: "travel_ok", label: "Can you travel for installs?", type: "yesno" },
      { key: "veteran", label: "Are you a veteran?", type: "yesno", optional: true, hint: "Optional." },
      { key: "physical_ack", label: "I understand wrap installation is physical work: standing for long periods, bending, reaching, and using heat tools.", type: "ack" },
    ],
  },
  ambassador: {
    title: "Event and ambassador questions",
    fields: [
      { key: "event_experience", label: "Tell us about your event or customer-facing experience", type: "textarea" },
      { key: "demo_comfort", label: "Are you comfortable giving product demos?", type: "yesno" },
      { key: "lead_app_comfort", label: "Are you comfortable using a phone or tablet app to sign people up?", type: "yesno" },
      { key: "team_lead_experience", label: "Tell us about times you led a team", type: "textarea", onlyFor: "team_lead" },
      { key: "languages", label: "Languages you speak", type: "text", optional: true },
      { key: "standing_outdoor_ok", label: "Are you OK with standing and outdoor shifts?", type: "yesno" },
    ],
  },
  content: {
    title: "Content and social questions",
    fields: [
      { key: "social_handles", label: "Your public social handles", type: "textarea", hint: "Example: Instagram @name, TikTok @name" },
      { key: "follower_counts", label: "About how many followers on each?", type: "text", optional: true },
      { key: "examples_link", label: "Link to examples of your content", type: "url" },
      { key: "own_gear", label: "What gear do you have?", type: "text", optional: true, hint: "Phone, camera, mic, lights" },
      { key: "editing_apps", label: "Editing apps you use", type: "text", optional: true },
      { key: "on_camera", label: "Are you comfortable on camera?", type: "yesno" },
      { key: "post_own_account", label: "Are you OK posting brand content to your own account?", type: "yesno" },
      { key: "platforms_managed", label: "Platforms you have managed", type: "text", onlyFor: "social_media" },
      { key: "scheduling_tools", label: "Scheduling and analytics tools you use", type: "text", onlyFor: "social_media" },
      { key: "brands_managed", label: "Brands or accounts you have managed", type: "textarea", onlyFor: "social_media" },
      { key: "monthly_volume", label: "About how many posts do you create per month?", type: "text", onlyFor: "social_media" },
      { key: "strategy_experience", label: "Tell us about your strategy or reporting experience", type: "textarea", onlyFor: "social_media" },
    ],
  },
  sdr: {
    title: "SDR (sales) questions",
    fields: [
      { key: "sales_experience", label: "Tell us about your sales or call experience", type: "textarea" },
      { key: "crm_experience", label: "CRMs you have used", type: "text", optional: true, hint: "Example: HubSpot, Salesforce" },
      { key: "workspace_ok", label: "Do you have a phone, a computer, and a quiet place to work?", type: "yesno" },
      { key: "appointment_examples", label: "Examples of appointments you have set", type: "textarea", optional: true },
      { key: "commission_ack", label: "I understand commission and bonus terms only apply when they are in a signed written agreement.", type: "ack" },
    ],
  },
}

export function fieldsForTrack(track: Track, roles: string[]): SupplementField[] {
  return SUPPLEMENTS[track].fields.filter((f) => !f.onlyFor || roles.includes(f.onlyFor))
}

export function sanitizeSource(raw: string | null | undefined): string {
  const cleaned = (raw ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
  return cleaned || "direct"
}
