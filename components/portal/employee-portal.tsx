"use client"

import { BadgeDollarSign, Car, LayoutDashboard } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Employee } from "@/lib/employees-data"

interface EmployeePortalProps {
  employee: Employee
}

function formatDate(value: string | null): string {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
}

function formatPay(rate: number | null, type: string | null): string {
  if (rate == null) return "—"
  const amount = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(rate)
  const suffix = type === "salary" ? "/yr" : type === "per_delivery" ? "/delivery" : "/hr"
  return `${amount}${suffix}`
}

export function EmployeePortal({ employee }: EmployeePortalProps) {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <div className="overflow-x-auto">
        <TabsList className="h-auto flex-nowrap p-1">
          <TabsTrigger value="overview" className="gap-1.5 px-3 py-1.5">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="pay" className="gap-1.5 px-3 py-1.5">
            <BadgeDollarSign className="size-4" aria-hidden="true" />
            Pay & benefits
          </TabsTrigger>
          <TabsTrigger value="driving" className="gap-1.5 px-3 py-1.5">
            <Car className="size-4" aria-hidden="true" />
            Driving
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Overview */}
      <TabsContent value="overview" className="pt-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Name" value={employee.displayName} />
          <Field label="Job title" value={employee.jobTitle ?? "—"} />
          <Field label="Status" value={<Badge className="capitalize">{employee.employmentStatus}</Badge>} />
          <Field label="Hire date" value={formatDate(employee.hireDate)} />
          <Field label="Department" value={employee.department ?? "—"} />
          <Field label="Location" value={employee.location ?? "—"} />
          <Field label="Supervisor" value={employee.supervisor ?? "—"} />
          <Field label="Work email" value={employee.workEmail ?? "—"} />
          <Field label="Mobile" value={employee.mobilePhone ?? "—"} />
        </div>
      </TabsContent>

      {/* Pay & benefits */}
      <TabsContent value="pay" className="pt-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pay rate" value={formatPay(employee.payRate, employee.payType)} accent />
          <Field label="Pay type" value={<span className="capitalize">{employee.payType ?? "hourly"}</span>} />
        </div>
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line text-sm text-muted-foreground text-pretty">
              {employee.benefitsSummary?.trim()
                ? employee.benefitsSummary
                : "No benefits information on file yet. Contact HR if you believe this is missing."}
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Driving */}
      <TabsContent value="driving" className="pt-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Driver's license" value={employee.driversLicense ?? "—"} />
          <Field label="License state" value={employee.licenseState ?? "—"} />
          <Field label="License expiry" value={formatDate(employee.licenseExpiry)} />
          <Field label="Vehicle" value={employee.vehicleInfo ?? "—"} />
          <Field label="Emergency contact" value={employee.emergencyContact ?? "—"} />
        </div>
      </TabsContent>
    </Tabs>
  )
}

function Field({ label, value, accent }: { label: string; value: React.ReactNode; accent?: boolean }) {
  return (
    <Card className={accent ? "border-accent/40 bg-accent/5" : undefined}>
      <CardContent className="py-4">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="mt-1 text-base font-medium text-foreground">{value}</div>
      </CardContent>
    </Card>
  )
}


