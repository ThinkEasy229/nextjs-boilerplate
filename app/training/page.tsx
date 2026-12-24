import type { Metadata } from "next"
import { GraduationCap } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { TrainingHub } from "@/components/training/training-hub"
import { requireRole } from "@/lib/auth"
import { canManageHr, EMPLOYEE_ROLES } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Training Hub | Think Easy Agency",
  description:
    "Front-to-back training for the Think Easy Agency platform: full site tutorial, employee handbook, backend tools reference, and a video walkthrough. A shareable resource for HR and employee onboarding.",
}

export default async function TrainingPage() {
  // Training is for employees only. Site tutorial and Backend tools inside the
  // hub are further restricted to HR Admin (owner).
  const user = await requireRole(EMPLOYEE_ROLES, "/training")
  const isHrAdmin = canManageHr(user.role)

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-accent">
            <GraduationCap className="size-5" aria-hidden="true" />
            <p className="text-sm font-medium">Training & onboarding</p>
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground text-balance">
            Think Easy Agency Training Hub
          </h1>
          <p className="mt-3 text-lg text-muted-foreground text-pretty">
            Everything you and your team need to operate and navigate the entire platform, front to back —
            the employee handbook, a video walkthrough, and, for HR, the full site tutorial and backend tools.
            This hub is for employees only.
          </p>
        </div>

        <TrainingHub isHrAdmin={isHrAdmin} />
      </main>
    </div>
  )
}
