"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { AlertCircle, Check, Loader2, Save, Send } from "lucide-react"
import { toast } from "sonner"
import { saveDraftAction, submitApplicationAction, type ActionState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { JobOpening } from "@/lib/openings"
import {
  CAMPAIGN_CATEGORIES,
  DEFAULT_DRIVER_POSITION,
  DRIVER_POSITIONS,
  MILITARY_AFFILIATIONS,
  SERVICE_BRANCHES,
  VEHICLE_CONDITIONS,
  type DriverApplication,
} from "@/lib/types"

const INITIAL: ActionState = { ok: false, message: "" }
const MAX_VEHICLE_YEAR = new Date().getFullYear() + 2

/**
 * The application intake. Company roles get a light, role-appropriate form;
 * driver roles (and the Premium Vehicle Ambassador, whose own car is the asset)
 * get the full vehicle + license + insurance intake. Role-specific credentials
 * (age 25+, clean record, MVR/background consent) come from the opening's flags.
 */
export function ApplicationForm({ application, job }: { application: DriverApplication; job?: JobOpening | null }) {
  const [saveState, saveAction, saving] = useActionState(saveDraftAction, INITIAL)
  const [submitState, submitAction, submitting] = useActionState(submitApplicationAction, INITIAL)
  const lastSave = useRef(saveState)
  const lastSubmit = useRef(submitState)
  const missingRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (saveState !== lastSave.current && saveState.message) {
      toast[saveState.ok ? "success" : "error"](saveState.message)
      lastSave.current = saveState
    }
  }, [saveState])

  useEffect(() => {
    if (submitState !== lastSubmit.current && submitState.message) {
      toast[submitState.ok ? "success" : "error"](submitState.message)
      lastSubmit.current = submitState
      if (submitState.missing?.length) {
        missingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
        missingRef.current?.focus()
      }
    }
  }, [submitState])

  const missing = submitState.missing ?? []
  const busy = saving || submitting

  return (
    <form action={saveAction} className="flex flex-col gap-6">
      {job && !job.vehicleIntake ? (
        <GeneralFields application={application} job={job} />
      ) : (
        <DriverFields application={application} job={job ?? null} />
      )}

      <Card className="border-accent/40 bg-accent/5">
        <CardHeader>
          <CardTitle>Ready to submit?</CardTitle>
          <CardDescription>
            Submitting saves your latest answers automatically. You can also save and come back anytime.
            Submitted applications lock for review, and you can track your status from your dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {missing.length > 0 && (
            <div
              ref={missingRef}
              tabIndex={-1}
              role="alert"
              className="flex flex-col gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm outline-none"
            >
              <p className="flex items-center gap-2 font-medium text-foreground">
                <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
                Please complete these before submitting:
              </p>
              <ul className="ml-6 list-disc text-foreground">
                {missing.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" formAction={submitAction} disabled={busy}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              Submit application
            </Button>
            <Button type="submit" variant="outline" disabled={busy}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save progress
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

/* ------------------------------ Shared pieces ----------------------------- */

function MilitaryServiceCard({ application }: { application: DriverApplication }) {
  const [affiliation, setAffiliation] = useState(application.military_affiliation ?? "")
  const serves = affiliation !== "" && affiliation !== "No Military Affiliation"
  return (
    <Card>
      <CardHeader>
        <CardTitle>Military service</CardTitle>
        <CardDescription>
          Veterans, transitioning service members, Guard/Reserve, and military spouses receive priority review.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="military_affiliation">
            Military affiliation <span className="text-destructive" aria-hidden="true">*</span>
          </Label>
          <select
            id="military_affiliation"
            name="military_affiliation"
            aria-required="true"
            value={affiliation}
            onChange={(e) => setAffiliation(e.target.value)}
            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="">Select one</option>
            {MILITARY_AFFILIATIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        {serves && (
          <>
            <div className="grid gap-2">
              <Label htmlFor="branch_of_service">Branch of service (optional)</Label>
              <select
                id="branch_of_service"
                name="branch_of_service"
                defaultValue={application.branch_of_service ?? ""}
                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="">Select a branch</option>
                {SERVICE_BRANCHES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="service_notes">Tell us about your service or experience (optional)</Label>
              <Textarea
                id="service_notes"
                name="service_notes"
                defaultValue={application.service_notes ?? ""}
                maxLength={1000}
                rows={3}
                placeholder="Optional — e.g. MOS/rating, leadership roles, skills you'd bring"
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function RoleRecap({ job }: { job: JobOpening }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{job.title}</CardTitle>
        <CardDescription>
          {job.employmentType} · {job.location} · {job.payLabel} {job.payCadence}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <input type="hidden" name="position" value={job.title} />
        <p className="text-sm font-medium text-foreground">What we&apos;re looking for</p>
        <ul className="mt-3 flex flex-col gap-2">
          {job.requirements.map((req) => (
            <li key={req} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              {req}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function ContactCard({ application, description }: { application: DriverApplication; description: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contact details</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="full_name" defaultValue={application.full_name} autoComplete="name" required />
        <Field label="Email" name="email" type="email" defaultValue={application.email} autoComplete="email" required />
        <Field label="Phone" name="phone" type="tel" defaultValue={application.phone} autoComplete="tel" required />
      </CardContent>
    </Card>
  )
}

/** Role-specific eligibility confirmations, driven by the opening's flags. */
function QualificationChecks({ application, job }: { application: DriverApplication; job: JobOpening | null }) {
  if (!job || (!job.requiresAge25 && !job.requiresCleanRecord && !job.requiresBackgroundCheck)) return null
  return (
    <>
      {job.requiresAge25 && (
        <CheckRow
          name="is_25_or_older"
          defaultChecked={application.is_25_or_older}
          label="I am 25 years of age or older"
          hint="Required for this role (insurance requirement)."
          emphasized
          required
        />
      )}
      {job.requiresCleanRecord && (
        <CheckRow
          name="clean_driving_record"
          defaultChecked={application.clean_driving_record}
          label="My driving record has been clean for the past 5 years"
          hint="No major violations, DUIs, or at-fault accidents in the last 5 years."
          emphasized
          required
        />
      )}
      {job.requiresBackgroundCheck && (
        <CheckRow
          name="background_check_consent"
          defaultChecked={application.background_check_consent}
          label="I consent to a motor vehicle record (MVR) and background check"
          hint="We'll send the official authorization form before running any check."
          emphasized
          required
        />
      )}
    </>
  )
}

/* --------------------------- Company-role intake -------------------------- */

function GeneralFields({ application, job }: { application: DriverApplication; job: JobOpening }) {
  return (
    <>
      <RoleRecap job={job} />
      <ContactCard application={application} description="How our recruiting team will reach you." />
      <MilitaryServiceCard application={application} />

      <Card>
        <CardHeader>
          <CardTitle>Location &amp; availability</CardTitle>
          <CardDescription>We hire nationwide, with priority on South Georgia + North Florida.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Where are you based?"
            name="home_market"
            defaultValue={application.home_market}
            placeholder="City, State — e.g. Valdosta, GA"
            required
          />
          <Field
            label="Availability / earliest start"
            name="weekly_availability"
            defaultValue={application.weekly_availability}
            placeholder="e.g. Evenings & weekends, can start in 2 weeks"
          />
        </CardContent>
      </Card>

      {job.needsDriversLicense && (
        <Card>
          <CardHeader>
            <CardTitle>Driving &amp; eligibility</CardTitle>
            <CardDescription>{job.drivingNote ?? "This role involves driving, so a valid license is required."}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {job.needsLicenseNumber && (
              <Field label="Driver's license number" name="license_number" defaultValue={application.license_number} required />
            )}
            <Field
              label="License state"
              name="license_state"
              defaultValue={application.license_state}
              placeholder="e.g. GA"
              maxLength={2}
              required
            />
            <div className="flex flex-col gap-3 sm:col-span-2">
              <CheckRow
                name="has_drivers_license"
                defaultChecked={application.has_drivers_license}
                label="I have a valid driver's license and can travel as this role requires"
                hint="Required for this role."
                emphasized
                required
              />
              <QualificationChecks application={application} job={job} />
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Experience</CardTitle>
          <CardDescription>Tell us why you&apos;re a fit — this is what we read first.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="social_experience">
              {job.linksLabel ?? "Portfolio or profile link (optional)"}
              {job.linksRequired && <span className="ml-0.5 text-accent">*</span>}
            </Label>
            <Input
              id="social_experience"
              name="social_experience"
              defaultValue={application.social_experience ?? ""}
              placeholder="Paste a link, e.g. linkedin.com/in/yourname"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="applicant_notes">
              Tell us about your relevant experience<span className="ml-0.5 text-accent">*</span>
            </Label>
            <Textarea
              id="applicant_notes"
              name="applicant_notes"
              defaultValue={application.applicant_notes ?? ""}
              rows={5}
              placeholder="A few sentences on your background, why this role, and what makes you a strong fit."
            />
          </div>
          <p className="text-sm text-muted-foreground">Attach your resume in the Documents section below.</p>
        </CardContent>
      </Card>
    </>
  )
}

/* ----------------------------- Driver intake ------------------------------ */

function DriverFields({ application, job }: { application: DriverApplication; job: JobOpening | null }) {
  const selectedCategories = new Set(
    (application.campaign_categories ?? "").split(",").map((c) => c.trim()).filter(Boolean),
  )
  const minYear = job?.minVehicleYear ?? 1980

  return (
    <>
      {job ? (
        <RoleRecap job={job} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Position</CardTitle>
            <CardDescription>Which driving position are you applying for?</CardDescription>
          </CardHeader>
          <CardContent>
            <SelectField
              label="Position"
              name="position"
              defaultValue={application.position && (DRIVER_POSITIONS as readonly string[]).includes(application.position) ? application.position : DEFAULT_DRIVER_POSITION}
              options={[...DRIVER_POSITIONS]}
              placeholder="Select a position"
            />
          </CardContent>
        </Card>
      )}

      <ContactCard application={application} description="How the campaign team will reach you." />
      <MilitaryServiceCard application={application} />

      <Card>
        <CardHeader>
          <CardTitle>Your vehicle</CardTitle>
          <CardDescription>
            {job?.minVehicleYear
              ? `Your vehicle is the campaign asset. This role requires a ${job.minVehicleYear} or newer luxury or exotic vehicle in excellent condition. Add vehicle photos in the Documents section below.`
              : "Your vehicle is the campaign asset. Tell us what you drive so we can match you to the right wrapped campaigns. Add vehicle photos in the Documents section below."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Vehicle type"
            name="vehicle_type"
            defaultValue={application.vehicle_type}
            placeholder={job?.minVehicleYear ? "e.g. Luxury SUV, Sedan, Coupe" : "e.g. SUV, Sedan, Pickup, Van"}
            required
          />
          <Field
            label="Year"
            name="vehicle_year"
            type="number"
            inputMode="numeric"
            min={String(minYear)}
            max={String(MAX_VEHICLE_YEAR)}
            defaultValue={application.vehicle_year?.toString() ?? null}
            placeholder={`e.g. ${new Date().getFullYear() - 2}`}
            required
          />
          <Field label="Make" name="vehicle_make" defaultValue={application.vehicle_make} placeholder={job?.minVehicleYear ? "e.g. BMW" : "e.g. Toyota"} required />
          <Field label="Model" name="vehicle_model" defaultValue={application.vehicle_model} placeholder={job?.minVehicleYear ? "e.g. X5" : "e.g. Camry"} required />
          <Field label="Color" name="vehicle_color" defaultValue={application.vehicle_color} placeholder="e.g. White" required />
          <SelectField
            label="Condition"
            name="vehicle_condition"
            defaultValue={application.vehicle_condition}
            options={[...VEHICLE_CONDITIONS]}
            placeholder="Select condition"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Markets &amp; availability</CardTitle>
          <CardDescription>Where you drive and when you can represent campaigns.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Home market"
            name="home_market"
            defaultValue={application.home_market}
            placeholder="e.g. Tallahassee, FL or Valdosta, GA"
            required
          />
          <Field label="Usual travel areas" name="travel_areas" defaultValue={application.travel_areas} placeholder="e.g. Downtown, airport, suburbs" />
          <Field
            label="Weekly availability"
            name="weekly_availability"
            defaultValue={application.weekly_availability}
            placeholder="e.g. ~25 hrs/week, weekday mornings"
          />
          <div className="flex items-start gap-2 pt-7">
            <input
              id="event_availability"
              name="event_availability"
              type="checkbox"
              defaultChecked={application.event_availability}
              className="mt-0.5 size-4 rounded border-input accent-[var(--accent)]"
            />
            <Label htmlFor="event_availability" className="cursor-pointer font-normal">
              I&apos;m available for local event activations
              <span className="mt-0.5 block text-xs text-muted-foreground">In-person brand appearances and pop-ups.</span>
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Verification</CardTitle>
          <CardDescription>
            You must hold a valid state driver&apos;s license and carry active auto insurance. Upload proof in
            the Documents section below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Driver's license number" name="license_number" defaultValue={application.license_number} required />
          <Field label="License state" name="license_state" defaultValue={application.license_state} placeholder="e.g. GA" maxLength={2} required />
          <div className="flex flex-col gap-3 pt-2 sm:col-span-2">
            <CheckRow
              name="has_drivers_license"
              defaultChecked={application.has_drivers_license}
              label="I have a valid state driver's license"
              hint="Required for all driving roles."
              emphasized
              required
            />
            <CheckRow
              name="has_auto_insurance"
              defaultChecked={application.has_auto_insurance}
              label={
                job?.vehicleIntake
                  ? "I carry active full-coverage insurance, and the vehicle is titled or leased in my name"
                  : "I carry active auto insurance"
              }
              hint={
                job?.vehicleIntake
                  ? "Leased vehicles must allow wraps. Coverage must stay active during campaigns."
                  : "Required — coverage must stay active during campaigns."
              }
              emphasized
              required
            />
            <QualificationChecks application={application} job={job} />
            <CheckRow
              name="comfortable_on_camera"
              defaultChecked={application.comfortable_on_camera}
              label="I'm comfortable appearing in photo/video content"
              hint="Some campaigns include verified photo or video proof."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Campaign preferences</CardTitle>
          <CardDescription>Pick the campaign categories you&apos;d most like to represent.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <fieldset className="grid gap-2 sm:grid-cols-2">
            <legend className="mb-1 text-sm font-medium text-foreground">Preferred categories</legend>
            {CAMPAIGN_CATEGORIES.map((category) => (
              <label
                key={category}
                className="flex items-center gap-2 rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  name="campaign_categories"
                  value={category}
                  defaultChecked={selectedCategories.has(category)}
                  className="size-4 rounded border-input accent-[var(--accent)]"
                />
                <span className="text-foreground">{category}</span>
              </label>
            ))}
          </fieldset>
          <div className="grid gap-2">
            <Label htmlFor="social_experience">
              {job?.vehicleIntake ? "Link to photos of your vehicle" : "Social / content-creation experience"}
              <span className="ml-1 text-xs font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="social_experience"
              name="social_experience"
              defaultValue={application.social_experience ?? ""}
              rows={3}
              placeholder={
                job?.vehicleIntake
                  ? "Album link, or handles where your vehicle appears — optional but a big plus."
                  : "Handles, follower counts, or content you've created — optional but a plus."
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="applicant_notes">Anything else?</Label>
            <Textarea
              id="applicant_notes"
              name="applicant_notes"
              defaultValue={application.applicant_notes ?? ""}
              rows={3}
              placeholder="Share any rideshare experience (Uber, Lyft, etc.), regular routes, scheduling notes, or other details that help us match you to campaigns."
            />
          </div>
        </CardContent>
      </Card>
    </>
  )
}

function CheckRow({
  name,
  defaultChecked,
  label,
  hint,
  emphasized,
  required,
}: {
  name: string
  defaultChecked: boolean
  label: string
  hint: string
  emphasized?: boolean
  required?: boolean
}) {
  return (
    <div
      className={
        "flex items-start gap-2 rounded-lg p-3 " +
        (emphasized ? "border border-accent/40 bg-accent/5" : "border border-border")
      }
    >
      <input
        id={name}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 size-4 shrink-0 rounded border-input accent-[var(--accent)]"
      />
      <Label htmlFor={name} className="cursor-pointer font-normal">
        <span>
          {label}
          {required && <span className="ml-0.5 text-accent">*</span>}
          <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
        </span>
      </Label>
    </div>
  )
}

function SelectField({
  label,
  name,
  defaultValue,
  options,
  placeholder,
}: {
  label: string
  name: string
  defaultValue: string | null
  options: string[]
  placeholder?: string
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue ?? ""}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="" disabled>
          {placeholder ?? "Select"}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  )
}

/**
 * Required fields are marked with * but not enforced by the browser, so
 * applicants can always save partial progress. The server checks them on submit
 * and lists anything missing.
 */
function Field({
  label,
  name,
  defaultValue,
  type = "text",
  placeholder,
  required,
  min,
  max,
  maxLength,
  inputMode,
  autoComplete,
}: {
  label: string
  name: string
  defaultValue: string | null
  type?: string
  placeholder?: string
  required?: boolean
  min?: string
  max?: string
  maxLength?: number
  inputMode?: "numeric" | "text"
  autoComplete?: string
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>
        {label}
        {required && <span className="ml-0.5 text-accent">*</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        min={min}
        max={max}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
      />
    </div>
  )
}
