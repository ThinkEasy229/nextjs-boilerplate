"use client"

import {
  BadgeDollarSign,
  BriefcaseBusiness,
  FileSignature,
  Megaphone,
  Rocket,
  Send,
  Sparkles,
  Users2,
} from "lucide-react"
import type { ReactNode } from "react"

import { EnterpriseOutreach } from "@/components/owner/enterprise-outreach"
import { SalesToolkit } from "@/components/owner/sales-toolkit"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Employee } from "@/lib/employees-data"
import type { EnterpriseProspect, OutreachDraft } from "@/lib/enterprise-outreach"

interface OwnerConsoleProps {
  employees: Employee[]
  roleSlot: ReactNode
  documentsSlot: ReactNode
  sparkSlot: ReactNode
  growthSlot: ReactNode
  revenue: { paidRevenue: number; activeRetainers: number; clientCount: number }
  outreach: { prospects: EnterpriseProspect[]; drafts: OutreachDraft[] }
}

function formatPay(rate: number | null, type: string | null): string {
  if (rate == null) return "—"
  const amount = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(rate)
  const suffix = type === "salary" ? "/yr" : type === "per_delivery" ? "/delivery" : "/hr"
  return `${amount}${suffix}`
}

export function OwnerConsole({
  employees,
  roleSlot,
  documentsSlot,
  sparkSlot,
  growthSlot,
  revenue,
  outreach,
}: OwnerConsoleProps) {
  const totalMonthlyEstimate = employees.reduce((sum, e) => {
    if (e.payRate == null) return sum
    if (e.payType === "salary") return sum + e.payRate / 12
    if (e.payType === "hourly") return sum + e.payRate * 160 // ~full-time month
    return sum
  }, 0)

  return (
    <Tabs defaultValue="campaigns" className="w-full">
      <div className="overflow-x-auto">
        <TabsList className="h-auto flex-nowrap p-1">
          <TabsTrigger value="campaigns" className="gap-1.5 px-3 py-1.5">
            <Megaphone className="size-4" aria-hidden="true" />
            Campaigns
          </TabsTrigger>
          <TabsTrigger value="payroll" className="gap-1.5 px-3 py-1.5">
            <BadgeDollarSign className="size-4" aria-hidden="true" />
            Payroll
          </TabsTrigger>
          <TabsTrigger value="sales" className="gap-1.5 px-3 py-1.5">
            <BriefcaseBusiness className="size-4" aria-hidden="true" />
            Pricing & sales
          </TabsTrigger>
          <TabsTrigger value="outreach" className="gap-1.5 px-3 py-1.5">
            <Send className="size-4" aria-hidden="true" />
            Enterprise outreach
          </TabsTrigger>
          <TabsTrigger value="rewards" className="gap-1.5 px-3 py-1.5">
            <Sparkles className="size-4" aria-hidden="true" />
            Rewards & incentives
          </TabsTrigger>
          <TabsTrigger value="growth" className="gap-1.5 px-3 py-1.5">
            <Rocket className="size-4" aria-hidden="true" />
            Growth hub
          </TabsTrigger>
          <TabsTrigger value="documents" className="gap-1.5 px-3 py-1.5">
            <FileSignature className="size-4" aria-hidden="true" />
            Contracts
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-1.5 px-3 py-1.5">
            <Users2 className="size-4" aria-hidden="true" />
            Roles & access
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Campaigns shortcut */}
      <TabsContent value="campaigns" className="pt-8">
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Employees" value={String(employees.length)} accent />
            <Stat label="Active clients" value={String(revenue.clientCount)} />
            <Stat label="Active retainers" value={String(revenue.activeRetainers)} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Campaign operations</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-start gap-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Set up campaigns, assign drivers and vehicles, capture wrap and package details, toggle go-live, and
                review completion photos in the campaign operations console.
              </p>
              <a
                href="/ops/campaigns"
                className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
              >
                <Megaphone className="size-4" aria-hidden="true" />
                Open campaign console
              </a>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* Payroll */}
      <TabsContent value="payroll" className="pt-8">
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Employees" value={String(employees.length)} />
          <Stat
            label="Est. monthly payroll"
            value={new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
              totalMonthlyEstimate,
            )}
            accent
          />
          <Stat label="With pay on file" value={String(employees.filter((e) => e.payRate != null).length)} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Compensation (owner-only)</CardTitle>
          </CardHeader>
          <CardContent>
            {employees.length === 0 ? (
              <p className="text-sm text-muted-foreground">No employees yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Employee</th>
                      <th className="py-2 pr-4 font-medium">Title</th>
                      <th className="py-2 pr-4 font-medium">Status</th>
                      <th className="py-2 pr-4 font-medium">Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((e) => (
                      <tr key={e.id} className="border-b border-border/60">
                        <td className="py-2 pr-4 font-medium text-foreground">{e.displayName}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{e.jobTitle ?? "—"}</td>
                        <td className="py-2 pr-4">
                          <Badge variant="outline" className="capitalize">
                            {e.employmentStatus}
                          </Badge>
                        </td>
                        <td className="py-2 pr-4 tabular-nums text-foreground">{formatPay(e.payRate, e.payType)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="sales" className="pt-8">
        <SalesToolkit {...revenue} />
      </TabsContent>

      <TabsContent value="outreach" className="pt-8">
        <EnterpriseOutreach {...outreach} />
      </TabsContent>

      <TabsContent value="rewards" className="pt-8">
        {sparkSlot}
      </TabsContent>

      <TabsContent value="growth" className="pt-8">
        {growthSlot}
      </TabsContent>

      <TabsContent value="documents" className="pt-8">
        {documentsSlot}
      </TabsContent>

      {/* Roles */}
      <TabsContent value="roles" className="pt-8">
        {roleSlot}
      </TabsContent>
    </Tabs>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <Card className={accent ? "border-accent/40 bg-accent/5" : undefined}>
      <CardContent className="py-4">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="mt-1 text-xl font-semibold text-foreground text-balance">{value}</div>
      </CardContent>
    </Card>
  )
}


