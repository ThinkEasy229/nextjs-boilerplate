"use client"

import { CONSENT_TEXT, DAY_RATE_NOTE, HIRING_ROLES, REFERRAL_SOURCES, rolePayText } from "@/lib/hiring/config"
import type { GeneralForm } from "@/lib/hiring/schema"
import { CheckboxCard, FieldError, TextAreaField, TextField, YesNoField } from "./fields"

export const GENERAL_LABELS: Record<string, string> = {
  legal_name: "Full legal name",
  preferred_name: "Preferred name",
  mobile: "Mobile phone",
  text_ok: "OK to text",
  email: "Email",
  city: "City",
  zip: "ZIP code",
  roles: "Roles",
  other_interest: "Other interest",
  avail_weekdays: "Availability",
  overnight_travel: "Overnight travel",
  earliest_start: "Earliest start date",
  transportation: "Reliable transportation",
  referral_source: "How you heard about us",
  referral_detail: "Name or event",
  why_think_easy: "Why Think Easy",
  consent: "Agreement",
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 border-t border-border pt-6 first:border-t-0 first:pt-0">
      <h2 className="text-sm font-bold uppercase tracking-wider text-accent">{title}</h2>
      {children}
    </section>
  )
}

export function GeneralStep({
  value,
  onChange,
  errors,
}: {
  value: GeneralForm
  onChange: (patch: Partial<GeneralForm>) => void
  errors: Record<string, string>
}) {
  const toggleRole = (id: string, on: boolean) =>
    onChange({ roles: on ? [...value.roles, id] : value.roles.filter((r) => r !== id) })
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="flex flex-col gap-8">
      <Section title="About you">
        <TextField id="legal_name" label="Full legal name" autoComplete="name" value={value.legal_name} onChange={(v) => onChange({ legal_name: v })} error={errors.legal_name} maxLength={120} />
        <TextField id="preferred_name" label="Preferred name" optional hint="What should we call you?" autoComplete="nickname" value={value.preferred_name} onChange={(v) => onChange({ preferred_name: v })} error={errors.preferred_name} maxLength={60} />
        <TextField id="mobile" label="Mobile phone" type="tel" inputMode="tel" autoComplete="tel" value={value.mobile} onChange={(v) => onChange({ mobile: v })} error={errors.mobile} maxLength={20} />
        <YesNoField id="text_ok" label="Is it OK to text you at this number?" value={value.text_ok} onChange={(v) => onChange({ text_ok: v })} error={errors.text_ok} />
        <TextField id="email" label="Email" type="email" inputMode="email" autoComplete="email" value={value.email} onChange={(v) => onChange({ email: v })} error={errors.email} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[2fr_1fr]">
          <TextField id="city" label="City" autoComplete="address-level2" value={value.city} onChange={(v) => onChange({ city: v })} error={errors.city} maxLength={80} />
          <TextField id="zip" label="ZIP code" inputMode="numeric" autoComplete="postal-code" value={value.zip} onChange={(v) => onChange({ zip: v.replace(/\D/g, "").slice(0, 5) })} error={errors.zip} maxLength={5} />
        </div>
      </Section>

      <Section title="Roles you want">
        <fieldset className="flex flex-col gap-3" aria-describedby={errors.roles ? "roles-error" : "roles-hint"}>
          <legend className="mb-1 text-base font-semibold text-foreground">Pick every role that interests you.</legend>
          <p id="roles-hint" className="text-sm leading-relaxed text-muted-foreground">
            {"You'll answer a few short questions for each one."}
          </p>
          {HIRING_ROLES.map((role) => {
            const pay = rolePayText(role)
            return (
              <CheckboxCard key={role.id} id={`role-${role.id}`} checked={value.roles.includes(role.id)} onChange={(on) => toggleRole(role.id, on)} invalid={!!errors.roles}>
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">{role.label}</span>
                  <span className="text-sm text-muted-foreground">{role.blurb}</span>
                  {pay ? <span className="text-sm font-semibold text-accent">{pay}</span> : null}
                </span>
              </CheckboxCard>
            )
          })}
          {errors.roles ? <FieldError id="roles-error">{errors.roles}</FieldError> : null}
          <p className="text-sm leading-relaxed text-muted-foreground">{DAY_RATE_NOTE}</p>
        </fieldset>
        {value.roles.includes("other") ? (
          <TextField id="other_interest" label="What other role interests you?" value={value.other_interest} onChange={(v) => onChange({ other_interest: v })} error={errors.other_interest} maxLength={300} />
        ) : null}
      </Section>

      <Section title="Availability">
        <fieldset className="flex flex-col gap-3" aria-describedby={errors.avail_weekdays ? "avail_weekdays-error" : undefined}>
          <legend className="mb-1 text-base font-semibold text-foreground">When can you work?</legend>
          <CheckboxCard id="avail_weekdays" checked={value.avail_weekdays} onChange={(v) => onChange({ avail_weekdays: v })} invalid={!!errors.avail_weekdays}>Weekdays</CheckboxCard>
          <CheckboxCard id="avail_evenings" checked={value.avail_evenings} onChange={(v) => onChange({ avail_evenings: v })} invalid={!!errors.avail_weekdays}>Evenings</CheckboxCard>
          <CheckboxCard id="avail_weekends" checked={value.avail_weekends} onChange={(v) => onChange({ avail_weekends: v })} invalid={!!errors.avail_weekdays}>Weekends</CheckboxCard>
          {errors.avail_weekdays ? <FieldError id="avail_weekdays-error">{errors.avail_weekdays}</FieldError> : null}
        </fieldset>
        <YesNoField id="overnight_travel" label="Can you travel overnight?" value={value.overnight_travel} onChange={(v) => onChange({ overnight_travel: v })} error={errors.overnight_travel} />
        <TextField id="earliest_start" label="Earliest date you could start" type="date" min={today} value={value.earliest_start} onChange={(v) => onChange({ earliest_start: v })} error={errors.earliest_start} hint="This helps us plan. It is not a promised start date." />
        <YesNoField id="transportation" label="Do you have reliable transportation?" value={value.transportation} onChange={(v) => onChange({ transportation: v })} error={errors.transportation} />
      </Section>

      <Section title="A little more">
        <div className="flex flex-col gap-2">
          <label htmlFor="referral_source" className="text-base font-semibold text-foreground">How did you hear about Think Easy?</label>
          <select
            id="referral_source"
            value={value.referral_source}
            onChange={(e) => onChange({ referral_source: e.target.value })}
            aria-invalid={errors.referral_source ? true : undefined}
            aria-describedby={errors.referral_source ? "referral_source-error" : undefined}
            className="h-12 w-full rounded-md border border-input bg-card px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[invalid=true]:border-destructive"
          >
            <option value="">Choose one</option>
            {REFERRAL_SOURCES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          {errors.referral_source ? <FieldError id="referral_source-error">{errors.referral_source}</FieldError> : null}
        </div>
        {value.referral_source ? (
          <TextField
            id="referral_detail"
            label={value.referral_source === "referral" ? "Who referred you?" : value.referral_source === "event" ? "Which event?" : "Tell us where"}
            optional
            value={value.referral_detail}
            onChange={(v) => onChange({ referral_detail: v })}
            error={errors.referral_detail}
            maxLength={120}
          />
        ) : null}
        <TextAreaField id="why_think_easy" label="Why Think Easy?" hint="Two or three sentences is perfect." value={value.why_think_easy} onChange={(v) => onChange({ why_think_easy: v })} error={errors.why_think_easy} maxLength={800} />
      </Section>

      <Section title="Agreement">
        <CheckboxCard id="consent" checked={value.consent} onChange={(v) => onChange({ consent: v })} invalid={!!errors.consent} describedBy={errors.consent ? "consent-error" : undefined}>
          <span className="text-sm leading-relaxed">{CONSENT_TEXT}</span>
        </CheckboxCard>
        {errors.consent ? <FieldError id="consent-error">{errors.consent}</FieldError> : null}
      </Section>
    </div>
  )
}
