import { z } from "zod"
import { REFERRAL_SOURCES, ROLE_IDS, fieldsForTrack, tracksForRoles, type SupplementField, type Track } from "./config"

export type YesNo = "yes" | "no" | ""
export type SupplementValues = Record<string, string | boolean>

export interface GeneralForm {
  legal_name: string
  preferred_name: string
  mobile: string
  text_ok: YesNo
  email: string
  city: string
  zip: string
  roles: string[]
  other_interest: string
  avail_weekdays: boolean
  avail_evenings: boolean
  avail_weekends: boolean
  overnight_travel: YesNo
  earliest_start: string
  transportation: YesNo
  referral_source: string
  referral_detail: string
  why_think_easy: string
  consent: boolean
}

export interface ApplicationForm {
  general: GeneralForm
  supplements: Partial<Record<Track, SupplementValues>>
}

export const EMPTY_GENERAL: GeneralForm = {
  legal_name: "",
  preferred_name: "",
  mobile: "",
  text_ok: "",
  email: "",
  city: "",
  zip: "",
  roles: [],
  other_interest: "",
  avail_weekdays: false,
  avail_evenings: false,
  avail_weekends: false,
  overnight_travel: "",
  earliest_start: "",
  transportation: "",
  referral_source: "",
  referral_detail: "",
  why_think_easy: "",
  consent: false,
}

export function normalizeMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  return digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits
}

export const formatMobile = (d: string | null) =>
  d && d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : (d ?? "")

const yesNo = (label: string) =>
  z.enum(["yes", "no"], { error: `Please answer: ${label}` })

const trimmed = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`)

export const contactSchema = z.object({
  legal_name: trimmed(120).min(2, "Please enter your full legal name."),
  preferred_name: trimmed(60),
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine((v) => /^[2-9][0-9]{9}$/.test(v), "Please enter a 10-digit mobile number, like 229-555-0123."),
  text_ok: yesNo("Is it OK to text you?"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200, "That email is too long.")
    .pipe(z.email("Please enter an email address, like name@gmail.com.")),
})

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export const generalSchema = contactSchema.extend({
  city: trimmed(80).min(2, "Please enter your city."),
  zip: z.string().trim().regex(/^\d{5}$/, "Please enter a 5-digit ZIP code."),
  roles: z
    .array(z.enum(ROLE_IDS as [string, ...string[]]))
    .min(1, "Please pick at least one role.")
    .max(ROLE_IDS.length),
  other_interest: trimmed(300),
  avail_weekdays: z.boolean(),
  avail_evenings: z.boolean(),
  avail_weekends: z.boolean(),
  overnight_travel: yesNo("Can you travel overnight?"),
  earliest_start: z.string().regex(ISO_DATE, "Please pick the earliest date you could start."),
  transportation: yesNo("Do you have reliable transportation?"),
  referral_source: z.enum(REFERRAL_SOURCES.map((r) => r.id) as [string, ...string[]], {
    error: "Please tell us how you heard about Think Easy.",
  }),
  referral_detail: trimmed(120),
  why_think_easy: trimmed(800).min(15, "Please write a sentence or two about why you want to join."),
  consent: z.literal(true, { error: "Please check the box to agree before continuing." }),
})
  .refine((g) => g.avail_weekdays || g.avail_evenings || g.avail_weekends, {
    path: ["avail_weekdays"],
    message: "Please pick at least one time you are available.",
  })
  .refine((g) => !g.roles.includes("other") || g.other_interest.length >= 2, {
    path: ["other_interest"],
    message: "Please tell us what other role interests you.",
  })

export type GeneralParsed = z.infer<typeof generalSchema>

const FIELD_MAX: Record<SupplementField["type"], number> = {
  text: 200,
  textarea: 1500,
  number: 6,
  url: 300,
  yesno: 3,
  ack: 0,
}

export type FieldErrors = Record<string, string>

/** Validates supplements against the allowlisted field config. Unknown keys are dropped. */
export function validateSupplements(
  roles: string[],
  input: Partial<Record<Track, SupplementValues>>,
): { clean: Partial<Record<Track, SupplementValues>>; errors: FieldErrors } {
  const clean: Partial<Record<Track, SupplementValues>> = {}
  const errors: FieldErrors = {}

  for (const track of tracksForRoles(roles)) {
    const values = input[track] ?? {}
    const out: SupplementValues = {}
    for (const field of fieldsForTrack(track, roles)) {
      const id = `${track}.${field.key}`
      const raw = values[field.key]

      if (field.type === "ack") {
        if (raw !== true) errors[id] = "Please check this box to continue."
        else out[field.key] = true
        continue
      }

      const value = typeof raw === "string" ? raw.trim() : ""
      if (!value) {
        if (!field.optional) errors[id] = field.type === "yesno" ? "Please answer yes or no." : "Please answer this question."
        continue
      }
      if (value.length > FIELD_MAX[field.type]) {
        errors[id] = `Please keep this under ${FIELD_MAX[field.type]} characters.`
        continue
      }
      if (field.type === "yesno" && value !== "yes" && value !== "no") {
        errors[id] = "Please answer yes or no."
        continue
      }
      if (field.type === "number" && !/^\d{1,6}$/.test(value)) {
        errors[id] = "Please enter a whole number, like 150."
        continue
      }
      if (field.type === "url" && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(value)) {
        errors[id] = "Please enter a full link that starts with https://"
        continue
      }
      out[field.key] = value
    }
    clean[track] = out
  }

  return { clean, errors }
}

export function zodErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form")
    if (!errors[key]) errors[key] = issue.message
  }
  return errors
}
