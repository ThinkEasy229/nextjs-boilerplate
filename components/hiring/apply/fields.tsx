"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { AlertCircle, Check } from "lucide-react"
import { cn } from "@/lib/utils"

const inputClass =
  "w-full rounded-md border border-input bg-card px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[invalid=true]:border-destructive"

function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-semibold leading-snug text-foreground">
        {label}
        {optional ? <span className="ml-1 font-normal text-muted-foreground">(optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  )
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-2 text-sm font-medium text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined

export function TextField(props: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  error?: string
  optional?: boolean
  type?: "text" | "email" | "tel" | "date" | "url"
  inputMode?: "text" | "numeric" | "tel" | "email" | "url"
  autoComplete?: string
  maxLength?: number
  min?: string
}) {
  const { id, label, value, onChange, hint, error, optional, type = "text", inputMode, autoComplete, maxLength = 200, min } = props
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <input
        id={id}
        name={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputClass, "h-12")}
      />
    </FieldShell>
  )
}

export function TextAreaField(props: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  error?: string
  optional?: boolean
  maxLength?: number
}) {
  const { id, label, value, onChange, hint, error, optional, maxLength = 1500 } = props
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <textarea
        id={id}
        name={id}
        rows={3}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputClass, "min-h-24 py-3 leading-relaxed")}
      />
    </FieldShell>
  )
}

export function YesNoField(props: {
  id: string
  label: string
  value: string
  onChange: (v: "yes" | "no") => void
  hint?: string
  error?: string
  optional?: boolean
}) {
  const { id, label, value, onChange, hint, error, optional } = props
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={describedBy(id, hint, error)}>
      <legend className="mb-2 text-base font-semibold leading-snug text-foreground">
        {label}
        {optional ? <span className="ml-1 font-normal text-muted-foreground">(optional)</span> : null}
      </legend>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        {(["yes", "no"] as const).map((opt) => (
          <label
            key={opt}
            className={cn(
              "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-md border text-base font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent",
              value === opt ? "border-accent bg-accent text-accent-foreground" : "border-input bg-card text-foreground",
              error && value !== opt ? "border-destructive" : null,
            )}
          >
            <input
              type="radio"
              name={id}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="sr-only"
            />
            {value === opt ? <Check className="size-4" aria-hidden="true" /> : null}
            {opt === "yes" ? "Yes" : "No"}
          </label>
        ))}
      </div>
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </fieldset>
  )
}

export function CheckboxCard(props: {
  id: string
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
  describedBy?: string
  invalid?: boolean
}) {
  const { id, checked, onChange, children, describedBy: db, invalid } = props
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-12 cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent",
        checked ? "border-accent bg-accent/10" : "border-input bg-card",
        invalid && !checked ? "border-destructive" : null,
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={db}
        aria-invalid={invalid && !checked ? true : undefined}
        className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
      />
      <span className="flex-1 text-base leading-snug text-foreground">{children}</span>
    </label>
  )
}

export function ErrorSummary({ message, errors, labels }: { message: string; errors: Record<string, string>; labels: Record<string, string> }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [message, errors])
  const keys = Object.keys(errors)
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="flex flex-col gap-2 rounded-md border border-destructive bg-destructive/10 p-4 focus:outline-none"
    >
      <p className="flex items-center gap-2 font-semibold text-foreground">
        <AlertCircle className="size-5 text-destructive" aria-hidden="true" />
        {message}
      </p>
      {keys.length ? (
        <ul className="flex flex-col gap-1 pl-7 text-sm text-foreground">
          {keys.map((k) => (
            <li key={k} className="list-disc">
              {labels[k] ? <strong className="font-semibold">{labels[k]}: </strong> : null}
              {errors[k]}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
