import Link from "next/link"
import { notFound } from "next/navigation"
import { AlertTriangle, ArrowLeft } from "lucide-react"
import { ActionForm, Field, SubmitButton, adminInput } from "@/components/hiring/admin/action-form"
import { CONSENT_TEXT, OWNER_HEADS, STAGES, SUPPLEMENTS, ownerLabel, roleLabel, stageLabel, tracksForRoles, fieldsForTrack, type Track } from "@/lib/hiring/config"
import { getApplication, getRateCards } from "@/lib/hiring/admin-data"
import { BOOKING_TYPES, money } from "@/lib/hiring/rates"
import { can, requireStaff } from "@/lib/hiring/staff"
import {
  confirmBookingAction,
  createBookingAction,
  markHubspotSyncedAction,
  resolveDuplicateAction,
  saveNotesAction,
  updateRecordAction,
} from "../actions"

const fmt = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }) : "—"

const show = (v: unknown) => (v === true ? "Yes" : v === false ? "No" : v == null || v === "" ? "—" : String(v))

export default async function ApplicationRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff()
  const { id } = await params
  const data = await getApplication(staff, id)
  if (!data) notFound()
  const { app, events, bookings, dupes } = data
  const tracks = tracksForRoles(app.roles ?? [])
  const availability = (app.availability ?? {}) as Record<string, unknown>
  const supplements = (app.supplements ?? {}) as Record<string, Record<string, unknown>>
  const bookable = app.status === "campaign_ready" || app.status === "assigned"
  const rateCards = can.manageBookings(staff) && bookable ? await getRateCards(staff) : []
  const showClient = can.seeClientRates(staff)
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/applications" className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> All applications
      </Link>

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-black tracking-tight text-foreground">{app.legal_name ?? "(no name yet)"}</h1>
          <span className="rounded bg-accent/15 px-2 py-1 text-sm font-semibold text-accent">{stageLabel(app.status)}</span>
          {app.possible_duplicate ? <span className="rounded bg-destructive/15 px-2 py-1 text-sm font-semibold text-destructive">Possible duplicate</span> : null}
        </div>
        <p className="font-mono text-lg text-foreground">{app.confirmation_number ?? "Not submitted yet"}</p>
        <p className="text-sm text-muted-foreground">
          {(app.roles ?? []).map(roleLabel).join(", ") || "No roles yet"} · Source: {app.source} · Owner: {ownerLabel(app.owner_head)}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Card title="General application">
            <Dl
              items={[
                ["Legal name", app.legal_name],
                ["Preferred name", app.preferred_name],
                ["Mobile", app.mobile ? `(${app.mobile.slice(0, 3)}) ${app.mobile.slice(3, 6)}-${app.mobile.slice(6)}` : null],
                ["Text OK", app.text_ok],
                ["Email", app.email],
                ["City / ZIP", [app.city, app.zip].filter(Boolean).join(" ")],
                ["Availability", ["weekdays", "evenings", "weekends"].filter((k) => availability[k]).join(", ")],
                ["Overnight travel", availability.overnight_travel],
                ["Earliest start", app.earliest_start],
                ["Reliable transportation", app.transportation],
                ["Heard about us", [app.referral_source, app.referral_detail].filter(Boolean).join(" — ")],
                ["Why Think Easy", app.why_think_easy],
              ]}
            />
          </Card>

          {tracks.map((t: Track) => (
            <Card key={t} title={SUPPLEMENTS[t].title}>
              <Dl items={fieldsForTrack(t, app.roles ?? []).map((f) => [f.label, supplements[t]?.[f.key]] as [string, unknown])} />
            </Card>
          ))}

          <Card title="Consent">
            <div className="flex flex-col gap-3">
              <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-foreground">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                Consent wording is pending attorney review. Do not edit it here.
              </p>
              <blockquote className="border-l-2 border-accent pl-3 text-sm leading-relaxed text-muted-foreground">{CONSENT_TEXT}</blockquote>
              <Dl items={[["Consented at", fmt(app.consent_at)], ["Wording version", app.consent_version]]} />
            </div>
          </Card>

          {can.manageBookings(staff) || bookings.length ? (
            <Card title="Bookings (staff only)">
              <div className="flex flex-col gap-4">
                {bookings.length === 0 ? <p className="text-sm text-muted-foreground">No bookings yet.</p> : null}
                {bookings.map((b) => (
                  <div key={b.id} className="flex flex-col gap-2 rounded-md border border-border p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-foreground">
                        {roleLabel(b.role)} · {BOOKING_TYPES.find((t) => t.id === b.booking_type)?.label}
                      </p>
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold ${b.status === "confirmed" ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
                        {b.status === "confirmed" ? `Confirmed ${fmt(b.confirmed_at)}` : "Draft"}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      {b.start_date} → {b.end_date} · {b.scheduled_days} days · {b.retainer_periods} periods · {b.hours_on_site} hrs on site · {b.overtime_hours} OT hrs
                    </p>
                    <p className="text-foreground">
                      Worker pay: <strong>{money(b.worker_pay_total)}</strong> (day rate {money(b.worker_day_rate_snapshot)})
                      {showClient ? (
                        <>
                          {" "}· Client charge: <strong>{money(b.client_charge_total)}</strong> (day rate {money(b.client_day_rate_snapshot)})
                        </>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground">Agreement clause: {b.agreement_clause_version}</p>
                    {b.status === "draft" && can.manageBookings(staff) ? (
                      <ActionForm action={confirmBookingAction}>
                        <input type="hidden" name="id" value={app.id} />
                        <input type="hidden" name="booking_id" value={b.id} />
                        <div>
                          <SubmitButton variant="outline">Confirm and lock totals</SubmitButton>
                        </div>
                      </ActionForm>
                    ) : null}
                  </div>
                ))}

                {can.manageBookings(staff) && bookable && rateCards.length ? (
                  <ActionForm action={createBookingAction} className="border-t border-border pt-4">
                    <input type="hidden" name="id" value={app.id} />
                    <p className="text-sm font-semibold text-foreground">New booking</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Rate card role" htmlFor="b-role">
                        <select id="b-role" name="role" className={adminInput} required>
                          {rateCards.map((r) => (
                            <option key={r.id} value={r.role}>
                              {r.role_label} — {money(r.worker_day_rate)}/day worker{showClient ? ` · ${money(r.client_day_rate)}/day client` : ""}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Booking type" htmlFor="b-type">
                        <select id="b-type" name="booking_type" className={adminInput}>
                          {BOOKING_TYPES.map((t) => (
                            <option key={t.id} value={t.id}>{t.label}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Start date" htmlFor="b-start">
                        <input id="b-start" name="start_date" type="date" required className={adminInput} />
                      </Field>
                      <Field label="End date" htmlFor="b-end">
                        <input id="b-end" name="end_date" type="date" required className={adminInput} />
                      </Field>
                      <Field label="Scheduled days (day / half-day)" htmlFor="b-days">
                        <input id="b-days" name="scheduled_days" type="number" min={0} defaultValue={0} className={adminInput} />
                      </Field>
                      <Field label="Retainer periods (weeks / months)" htmlFor="b-periods">
                        <input id="b-periods" name="retainer_periods" type="number" min={0} defaultValue={0} className={adminInput} />
                      </Field>
                      <Field label="Hours on site" htmlFor="b-hours">
                        <input id="b-hours" name="hours_on_site" type="number" min={0} step="0.25" defaultValue={0} className={adminInput} />
                      </Field>
                      <Field label="Overtime hours past 8" htmlFor="b-ot">
                        <input id="b-ot" name="overtime_hours" type="number" min={0} step="0.25" defaultValue={0} className={adminInput} />
                      </Field>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Totals are calculated from the active rate card: half-day 60%, overtime 1.5× (day ÷ 8), weekly 90% × 5 days, monthly 85% × 20 days. Rates are snapshotted on save.
                    </p>
                    <div>
                      <SubmitButton>Save draft booking</SubmitButton>
                    </div>
                  </ActionForm>
                ) : can.manageBookings(staff) && !bookable ? (
                  <p className="text-sm text-muted-foreground">Bookings open once the record is Campaign-Ready or Assigned / Active.</p>
                ) : null}
              </div>
            </Card>
          ) : null}

          <Card title="History">
            <ol className="flex flex-col gap-3">
              {events.map((e) => (
                <li key={e.id} className="flex flex-col gap-0.5 border-l-2 border-border pl-3 text-sm">
                  <p className="font-semibold text-foreground">
                    {e.event_type.replace(/_/g, " ")}
                    {e.to_stage ? ` → ${stageLabel(e.to_stage)}` : ""}
                  </p>
                  {e.detail ? <p className="text-muted-foreground">{e.detail}</p> : null}
                  <p className="text-xs text-muted-foreground">
                    {fmt(e.created_at)} · {e.actor}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="flex flex-col gap-6">
          <Card title="Stage, owner, next step">
            <ActionForm action={updateRecordAction}>
              <input type="hidden" name="id" value={app.id} />
              <Field label="Stage" htmlFor="status">
                <select id="status" name="status" defaultValue={app.status} disabled={!can.changeStage(staff)} className={adminInput}>
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label} — {s.hint}</option>
                  ))}
                </select>
              </Field>
              {!can.changeStage(staff) ? <input type="hidden" name="status" value={app.status} /> : null}
              {can.assignOwner(staff) ? (
                <Field label="Owner head" htmlFor="owner_head">
                  <select id="owner_head" name="owner_head" defaultValue={app.owner_head ?? ""} className={adminInput}>
                    <option value="">Unassigned</option>
                    {OWNER_HEADS.map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </Field>
              ) : null}
              <Field label="Next step (required)" htmlFor="next_step">
                <input id="next_step" name="next_step" required maxLength={300} defaultValue={app.next_step ?? ""} className={adminInput} />
              </Field>
              <Field label="Next-step date (required)" htmlFor="next_step_date">
                <input id="next_step_date" name="next_step_date" type="date" required defaultValue={app.next_step_date ?? today} className={adminInput} />
              </Field>
              <Field label="Reason (required for Not Now)" htmlFor="reason">
                <input id="reason" name="reason" maxLength={500} className={adminInput} />
              </Field>
              <div>
                <SubmitButton>Save</SubmitButton>
              </div>
            </ActionForm>
          </Card>

          {can.editNotes(staff) ? (
            <Card title="Notes (staff only)">
              <ActionForm action={saveNotesAction}>
                <input type="hidden" name="id" value={app.id} />
                <label htmlFor="notes" className="sr-only">Notes</label>
                <textarea id="notes" name="notes" rows={6} defaultValue={app.notes ?? ""} className={`${adminInput} h-auto py-2`} />
                <div>
                  <SubmitButton variant="outline">Save notes</SubmitButton>
                </div>
              </ActionForm>
            </Card>
          ) : app.notes ? (
            <Card title="Notes">
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">{app.notes}</p>
            </Card>
          ) : null}

          {can.manageDuplicates(staff) && (app.possible_duplicate || dupes.length) ? (
            <Card title="Duplicate review">
              <div className="flex flex-col gap-3 text-sm">
                {dupes.length ? (
                  <ul className="flex flex-col gap-1">
                    {dupes.map((d) => (
                      <li key={d.id}>
                        <Link href={`/admin/applications/${d.id}`} className="text-foreground underline underline-offset-4">
                          {d.confirmation_number ?? "draft"} — {d.legal_name ?? "(no name)"}
                        </Link>{" "}
                        <span className="text-muted-foreground">({stageLabel(d.status)})</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">Flagged on submit (same mobile/email matched an existing record and was merged into it).</p>
                )}
                <ActionForm action={resolveDuplicateAction}>
                  <input type="hidden" name="id" value={app.id} />
                  <input type="hidden" name="mode" value="clear" />
                  <div>
                    <SubmitButton variant="outline">Reviewed — keep this record</SubmitButton>
                  </div>
                </ActionForm>
                {dupes.length ? (
                  <ActionForm action={resolveDuplicateAction}>
                    <input type="hidden" name="id" value={app.id} />
                    <input type="hidden" name="mode" value="mark" />
                    <Field label="Mark this record as a duplicate of" htmlFor="primary_id">
                      <select id="primary_id" name="primary_id" className={adminInput}>
                        {dupes.map((d) => (
                          <option key={d.id} value={d.id}>{d.confirmation_number ?? d.id.slice(0, 8)} — {d.legal_name ?? ""}</option>
                        ))}
                      </select>
                    </Field>
                    <div>
                      <SubmitButton variant="outline">Mark duplicate</SubmitButton>
                    </div>
                  </ActionForm>
                ) : null}
              </div>
            </Card>
          ) : null}

          <Card title="HubSpot">
            <div className="flex flex-col gap-3 text-sm">
              <p className="text-muted-foreground">Last marked synced: {fmt(app.hubspot_synced_at)}</p>
              {can.markHubspot(staff) ? (
                <ActionForm action={markHubspotSyncedAction}>
                  <input type="hidden" name="id" value={app.id} />
                  <div>
                    <SubmitButton variant="outline">Mark imported to HubSpot</SubmitButton>
                  </div>
                </ActionForm>
              ) : null}
            </div>
          </Card>

          <Card title="Timestamps">
            <Dl
              items={[
                ["Started", fmt(app.started_at)],
                ["Submitted", fmt(app.submitted_at)],
                ["Kiosk", app.kiosk],
                ["Updated", fmt(app.updated_at)],
              ]}
            />
          </Card>
        </aside>
      </div>
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <h2 className="text-xs font-bold uppercase tracking-wider text-accent">{title}</h2>
      {children}
    </section>
  )
}

function Dl({ items }: { items: [string, unknown][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">{k}</dt>
          <dd className="whitespace-pre-wrap break-words text-sm text-foreground">{show(v)}</dd>
        </div>
      ))}
    </dl>
  )
}
