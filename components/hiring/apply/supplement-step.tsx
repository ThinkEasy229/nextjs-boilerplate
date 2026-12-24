"use client"

import { SUPPLEMENTS, fieldsForTrack, roleById, roleLabel, type Track } from "@/lib/hiring/config"
import type { SupplementValues } from "@/lib/hiring/schema"
import { CheckboxCard, FieldError, TextAreaField, TextField, YesNoField } from "./fields"

export function supplementLabels(tracks: Track[], roles: string[]): Record<string, string> {
  const labels: Record<string, string> = {}
  for (const t of tracks) for (const f of fieldsForTrack(t, roles)) labels[`${t}.${f.key}`] = f.label
  return labels
}

export function SupplementStep({
  tracks,
  roles,
  value,
  onChange,
  errors,
}: {
  tracks: Track[]
  roles: string[]
  value: Partial<Record<Track, SupplementValues>>
  onChange: (track: Track, key: string, v: string | boolean) => void
  errors: Record<string, string>
}) {
  return (
    <div className="flex flex-col gap-8">
      {tracks.map((track) => {
        const values = value[track] ?? {}
        const forRoles = roles.filter((r) => roleById(r)?.track === track)
        return (
          <section key={track} className="flex flex-col gap-5 border-t border-border pt-6 first:border-t-0 first:pt-0">
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-bold uppercase tracking-wider text-accent">{SUPPLEMENTS[track].title}</h2>
              <p className="sr-only">For roles: {forRoles.map(roleLabel).join(", ")}</p>
            </div>
            {fieldsForTrack(track, roles).map((f) => {
              const id = `${track}.${f.key}`
              const domId = `${track}-${f.key}`
              const str = typeof values[f.key] === "string" ? (values[f.key] as string) : ""
              switch (f.type) {
                case "yesno":
                  return <YesNoField key={id} id={domId} label={f.label} hint={f.hint} optional={f.optional} value={str} onChange={(v) => onChange(track, f.key, v)} error={errors[id]} />
                case "textarea":
                  return <TextAreaField key={id} id={domId} label={f.label} hint={f.hint} optional={f.optional} value={str} onChange={(v) => onChange(track, f.key, v)} error={errors[id]} />
                case "ack":
                  return (
                    <div key={id} className="flex flex-col gap-2">
                      <CheckboxCard id={domId} checked={values[f.key] === true} onChange={(v) => onChange(track, f.key, v)} invalid={!!errors[id]} describedBy={errors[id] ? `${domId}-error` : undefined}>
                        {f.label}
                      </CheckboxCard>
                      {errors[id] ? <FieldError id={`${domId}-error`}>{errors[id]}</FieldError> : null}
                    </div>
                  )
                default:
                  return (
                    <TextField
                      key={id}
                      id={domId}
                      label={f.label}
                      hint={f.hint}
                      optional={f.optional}
                      type={f.type === "url" ? "url" : "text"}
                      inputMode={f.type === "number" ? "numeric" : f.type === "url" ? "url" : "text"}
                      maxLength={f.type === "number" ? 6 : f.type === "url" ? 300 : 200}
                      value={str}
                      onChange={(v) => onChange(track, f.key, f.type === "number" ? v.replace(/\D/g, "") : v)}
                      error={errors[id]}
                    />
                  )
              }
            })}
          </section>
        )
      })}
    </div>
  )
}
