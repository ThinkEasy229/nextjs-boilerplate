"use client"

import { CalendarClock, FileText, KeyRound, LayoutDashboard, ListChecks, UserRound, Users } from "lucide-react"
import type { ReactNode } from "react"

import { EmployeeDirectory } from "@/components/hr/employee-directory"
import { DocumentsPanel } from "@/components/hr/documents-panel"
import { LoginKeysPanel } from "@/components/hr/login-keys-panel"
import { OnboardingPanel } from "@/components/hr/onboarding-panel"
import { TimeOffPanel } from "@/components/hr/time-off-panel"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Employee, TimeOffRequest } from "@/lib/employees-data"
import type { CompanyDocument, OnboardingTask } from "@/lib/hr-shared"
import type { LoginKey } from "@/lib/login-keys"
import type { DocumentTemplate, SignatureEnvelope } from "@/lib/signature-documents"

export interface HrDashboardStats {
  headcount: number
  pendingTimeOff: number
  openApplications: number
  documents: number
  onboardingIncomplete: number
  onboardingTotal: number
}

interface HrPortalProps {
  stats: HrDashboardStats
  employees: Employee[]
  employeesError: string | null
  timeOff: TimeOffRequest[]
  timeOffError: string | null
  documents: CompanyDocument[]
  signatures: SignatureEnvelope[]
  templates: DocumentTemplate[]
  tasks: OnboardingTask[]
  loginKeys: LoginKey[]
  isOwner: boolean
  applicantsSlot: ReactNode
  roleSlot: ReactNode
}

export function HrPortal({
  stats,
  employees,
  employeesError,
  timeOff,
  timeOffError,
  documents,
  signatures,
  templates,
  tasks,
  loginKeys,
  isOwner,
  applicantsSlot,
  roleSlot,
}: HrPortalProps) {
  return (
    <Tabs defaultValue="dashboard" className="w-full">
      <div className="overflow-x-auto">
        <TabsList className="h-auto flex-nowrap p-1">
          <TabsTrigger value="dashboard" className="gap-1.5 px-3 py-1.5">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="directory" className="gap-1.5 px-3 py-1.5">
            <Users className="size-4" aria-hidden="true" />
            Directory
          </TabsTrigger>
          <TabsTrigger value="timeoff" className="gap-1.5 px-3 py-1.5">
            <CalendarClock className="size-4" aria-hidden="true" />
            Time off
            {stats.pendingTimeOff > 0 && (
              <Badge className="ml-1 h-5 min-w-5 justify-center px-1 tabular-nums">{stats.pendingTimeOff}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="applicants" className="gap-1.5 px-3 py-1.5">
            <UserRound className="size-4" aria-hidden="true" />
            Applicants
          </TabsTrigger>
          <TabsTrigger value="documents" className="gap-1.5 px-3 py-1.5">
            <FileText className="size-4" aria-hidden="true" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="onboarding" className="gap-1.5 px-3 py-1.5">
            <ListChecks className="size-4" aria-hidden="true" />
            Onboarding
          </TabsTrigger>
          <TabsTrigger value="keys" className="gap-1.5 px-3 py-1.5">
            <KeyRound className="size-4" aria-hidden="true" />
            Login keys
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Dashboard */}
      <TabsContent value="dashboard" className="pt-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Team headcount" value={stats.headcount} hint="Employees in your directory" accent />
          <StatCard label="Pending time-off" value={stats.pendingTimeOff} hint="Awaiting your decision" />
          <StatCard label="Open applications" value={stats.openApplications} hint="Submitted or under review" />
          <StatCard label="Company documents" value={stats.documents} hint="Policies, handbooks & forms" />
          <StatCard
            label="Onboarding in progress"
            value={stats.onboardingIncomplete}
            hint={`${stats.onboardingTotal - stats.onboardingIncomplete}/${stats.onboardingTotal} tasks done`}
          />
        </div>
        <p className="mt-6 max-w-prose text-sm text-muted-foreground text-pretty">
          This portal is restricted to HR Admins. Use the tabs above to manage the employee directory, review
          time-off requests, move applicants through hiring, publish company documents, and track new-hire onboarding.
        </p>
      </TabsContent>

      {/* Directory */}
      <TabsContent value="directory" className="pt-8">
        <EmployeeDirectory employees={employees} error={employeesError} />
      </TabsContent>

      {/* Time off */}
      <TabsContent value="timeoff" className="pt-8">
        <TimeOffPanel requests={timeOff} error={timeOffError} />
      </TabsContent>

      {/* Applicants + role management */}
      <TabsContent value="applicants" className="pt-8">
        <div className="flex flex-col gap-10">
          <section>
            <h2 className="mb-3 text-sm font-semibold text-foreground">Driver applications</h2>
            {applicantsSlot}
          </section>
          <section>{roleSlot}</section>
        </div>
      </TabsContent>

      {/* Documents */}
      <TabsContent value="documents" className="pt-8">
        <DocumentsPanel documents={documents} signatures={signatures} templates={templates} />
      </TabsContent>

      {/* Onboarding */}
      <TabsContent value="onboarding" className="pt-8">
        <OnboardingPanel tasks={tasks} />
      </TabsContent>

      {/* Login keys */}
      <TabsContent value="keys" className="pt-8">
        <LoginKeysPanel keys={loginKeys} employees={employees} isOwner={isOwner} />
      </TabsContent>
    </Tabs>
  )
}

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string
  value: number
  hint?: string
  accent?: boolean
}) {
  return (
    <Card className={accent ? "border-accent/40 bg-accent/5" : undefined}>
      <CardContent className="py-5">
        <div className="text-3xl font-semibold tabular-nums text-foreground">{value}</div>
        <div className="mt-1 text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="mt-0.5 text-xs text-muted-foreground text-pretty">{hint}</div>}
      </CardContent>
    </Card>
  )
}
