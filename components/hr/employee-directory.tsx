"use client"

import { AlertCircle, ChevronDown, Loader2, Mail, MapPin, Phone, Plus, Search, Trash2, User } from "lucide-react"
import { useMemo, useState, useTransition } from "react"
import { toast } from "sonner"

import { createEmployeeAction, deleteEmployeeAction, getEmployeeDetailAction } from "@/app/hr-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Employee } from "@/lib/employees-data"

export function EmployeeDirectory({
  employees,
  error,
}: {
  employees: Employee[]
  error: string | null
}) {
  const [query, setQuery] = useState("")
  const [showAdd, setShowAdd] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return employees
    return employees.filter((e) =>
      [e.displayName, e.jobTitle, e.department, e.location, e.workEmail]
        .filter(Boolean)
        .some((f) => (f as string).toLowerCase().includes(q)),
    )
  }, [employees, query])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, title, department…"
            className="pl-9"
            aria-label="Search employees"
          />
        </div>
        <Button type="button" onClick={() => setShowAdd((v) => !v)}>
          <Plus className="size-4" aria-hidden="true" />
          Add employee
        </Button>
      </div>

      {showAdd && <AddEmployeeForm onDone={() => setShowAdd(false)} />}

      {error && <EmptyState icon={AlertCircle} title="Directory unavailable" body={error} />}

      {!error && employees.length === 0 && !showAdd && (
        <EmptyState
          icon={User}
          title="No employees yet"
          body="Add your first team member with the button above. Everything lives in your own secure database."
        />
      )}

      {!error && employees.length > 0 && (
        <>
          <p className="text-xs text-muted-foreground">
            {filtered.length} of {employees.length} employees
          </p>
          <div className="grid gap-3">
            {filtered.map((e) => (
              <EmployeeRow key={e.id} employee={e} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function AddEmployeeForm({ onDone }: { onDone: () => void }) {
  const [isPending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await createEmployeeAction(formData)
      if (res.ok) {
        toast.success(res.message)
        onDone()
      } else {
        toast.error(res.message)
      }
    })
  }

  return (
    <Card>
      <CardContent className="p-5">
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="first_name" label="First name" required />
            <TextField name="last_name" label="Last name" required />
            <TextField name="job_title" label="Job title" />
            <TextField name="department" label="Department" />
            <TextField name="work_email" label="Work email" type="email" />
            <TextField name="mobile_phone" label="Mobile phone" />
            <TextField name="location" label="Location" />
            <TextField name="supervisor" label="Supervisor" />
            <TextField name="hire_date" label="Hire date" type="date" />
          </div>

          <div className="border-t border-border pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Pay &amp; benefits
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="pay_rate" label="Pay rate (USD)" type="number" />
              <div className="grid gap-1.5">
                <Label htmlFor="ef-pay_type">Pay type</Label>
                <select
                  id="ef-pay_type"
                  name="pay_type"
                  defaultValue="hourly"
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
                >
                  <option value="hourly">Hourly</option>
                  <option value="salary">Salary</option>
                  <option value="per_delivery">Per delivery</option>
                </select>
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="ef-benefits_summary">Benefits summary</Label>
                <textarea
                  id="ef-benefits_summary"
                  name="benefits_summary"
                  rows={2}
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                  placeholder="Health, PTO, mileage reimbursement…"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Driving &amp; delivery
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="drivers_license" label="Driver's license #" />
              <TextField name="license_state" label="License state" />
              <TextField name="license_expiry" label="License expiry" type="date" />
              <TextField name="vehicle_info" label="Vehicle (make/model/plate)" />
              <TextField name="emergency_contact" label="Emergency contact" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Save employee
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function TextField({
  name,
  label,
  type = "text",
  required,
}: {
  name: string
  label: string
  type?: string
  required?: boolean
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={`ef-${name}`}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input id={`ef-${name}`} name={name} type={type} required={required} />
    </div>
  )
}

function EmployeeRow({ employee }: { employee: Employee }) {
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState<Employee | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isDeleting, startDelete] = useTransition()

  function toggle() {
    const next = !open
    setOpen(next)
    if (next && !detail && !isPending) {
      startTransition(async () => {
        const res = await getEmployeeDetailAction(employee.id)
        if (res.ok) setDetail(res.employee)
        else setDetailError(res.message)
      })
    }
  }

  function onDelete() {
    if (!confirm(`Remove ${employee.displayName} from the directory?`)) return
    startDelete(async () => {
      const res = await deleteEmployeeAction(employee.id)
      if (res.ok) toast.success(res.message)
      else toast.error(res.message)
    })
  }

  const initials = employee.displayName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center gap-1 pr-2">
          <button
            type="button"
            onClick={toggle}
            className="flex flex-1 items-center gap-4 rounded-xl px-4 py-3 text-left transition-colors hover:bg-secondary/50"
            aria-expanded={open}
          >
            <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-accent/15 text-sm font-semibold text-accent">
              {employee.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={employee.photoUrl || "/placeholder.svg"} alt="" className="size-full object-cover" />
              ) : (
                initials || <User className="size-5" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-foreground">{employee.displayName}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {[employee.jobTitle, employee.department].filter(Boolean).join(" · ") || "—"}
              </span>
            </span>
            <ChevronDown
              className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            disabled={isDeleting}
            aria-label={`Remove ${employee.displayName}`}
          >
            {isDeleting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
          </Button>
        </div>

        {open && (
          <div className="border-t border-border px-4 py-4">
            {isPending && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading profile…
              </p>
            )}
            {detailError && <p className="text-sm text-destructive">{detailError}</p>}
            {detail && (
              <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <Field icon={Mail} label="Work email" value={detail.workEmail} isEmail />
                <Field icon={Phone} label="Mobile" value={detail.mobilePhone} />
                <Field icon={MapPin} label="Location" value={detail.location} />
                <Field label="Department" value={detail.department} />
                <Field label="Division" value={detail.division} />
                <Field label="Job title" value={detail.jobTitle} />
                <Field label="Hire date" value={detail.hireDate} />
                <Field label="Status" value={detail.employmentStatus} />
                <Field label="Supervisor" value={detail.supervisor} />
                <Field
                  label="Pay rate"
                  value={detail.payRate != null ? `$${detail.payRate} (${detail.payType ?? "hourly"})` : null}
                />
                <Field label="License" value={detail.driversLicense} />
                <Field label="Vehicle" value={detail.vehicleInfo} />
              </dl>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Field({
  icon: Icon,
  label,
  value,
  isEmail,
}: {
  icon?: typeof Mail
  label: string
  value: string | null
  isEmail?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {Icon && <Icon className="size-3" aria-hidden="true" />}
        {label}
      </dt>
      <dd className="text-sm text-foreground">
        {value ? (
          isEmail ? (
            <a href={`mailto:${value}`} className="text-accent hover:underline">
              {value}
            </a>
          ) : (
            value
          )
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </dd>
    </div>
  )
}

function EmptyState({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof User
  title: string
  body: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
      <Icon className="size-8 text-muted-foreground" aria-hidden="true" />
      <p className="font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground text-pretty">{body}</p>
    </div>
  )
}
