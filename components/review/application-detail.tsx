import { StatusBadge } from "@/components/status-badge"
import { DocumentList } from "@/components/review/document-list"
import type { ApplicationDocument, DriverApplication } from "@/lib/types"

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{value?.trim() ? value : "—"}</dd>
    </div>
  )
}

export function ApplicationDetail({
  application,
  documents,
}: {
  application: DriverApplication
  documents: ApplicationDocument[]
}) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {application.full_name?.trim() ? application.full_name : "Unnamed applicant"}
          </h2>
          <p className="text-sm text-muted-foreground">{application.email ?? "—"}</p>
          {application.position?.trim() && (
            <span className="mt-2 inline-flex w-fit rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
              {application.position}
            </span>
          )}
        </div>
        <StatusBadge status={application.status} />
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Ambassador &amp; vehicle</h3>
        <dl className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
          <Field label="Phone" value={application.phone} />
          <Field label="Home market" value={application.home_market} />
          <Field
            label="Vehicle"
            value={[
              application.vehicle_year,
              application.vehicle_color,
              application.vehicle_make,
              application.vehicle_model,
            ]
              .filter(Boolean)
              .join(" ")}
          />
          <Field label="Vehicle type" value={application.vehicle_type} />
          <Field label="Vehicle condition" value={application.vehicle_condition} />
          <Field label="Usual travel areas" value={application.travel_areas} />
          <Field label="Weekly availability" value={application.weekly_availability} />
          <Field label="Event availability" value={application.event_availability ? "Yes" : "No"} />
          <Field label="Driver's license" value={application.license_number} />
          <Field label="License state" value={application.license_state} />
          <Field label="Valid state license" value={application.has_drivers_license ? "Yes" : "No"} />
          <Field label="Active auto insurance" value={application.has_auto_insurance ? "Yes" : "No"} />
          <Field label="Comfortable on camera" value={application.comfortable_on_camera ? "Yes" : "No"} />
  <Field label="Age 25+" value={application.is_25_or_older ? "Yes" : "No"} />
  <Field label="Clean 5-yr driving record" value={application.clean_driving_record ? "Yes" : "No"} />
  <Field label="MVR / background consent" value={application.background_check_consent ? "Yes" : "No"} />
          <Field label="Preferred campaigns" value={application.campaign_categories} />
        </dl>
      </section>

      {application.social_experience?.trim() && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Social / content experience</h3>
          <p className="rounded-lg border border-border bg-card p-4 text-sm text-foreground text-pretty">
            {application.social_experience}
          </p>
        </section>
      )}

      {application.applicant_notes?.trim() && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Applicant notes</h3>
          <p className="rounded-lg border border-border bg-card p-4 text-sm text-foreground text-pretty">
            {application.applicant_notes}
          </p>
        </section>
      )}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Documents</h3>
        <DocumentList documents={documents} />
      </section>
    </div>
  )
}
