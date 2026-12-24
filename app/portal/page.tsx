import Link from "next/link"

import { EmployeePortal } from "@/components/portal/employee-portal"
import { SparkWorkspace } from "@/components/spark/spark-workspace"
import { SiteHeader } from "@/components/site-header"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireUser } from "@/lib/auth"
import { getEmployeeByClerkId } from "@/lib/employees-data"
import { getMemberSparkSummary } from "@/lib/spark"

export const dynamic = "force-dynamic"

export default async function PortalPage() {
  const user = await requireUser("/portal")
  const employee = await getEmployeeByClerkId(user.userId)
  const spark = await getMemberSparkSummary(user)

  const firstName = employee?.firstName ?? user.fullName?.split(" ")[0] ?? "there"

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Employee portal</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Welcome, {firstName}
          </h1>
          <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
            Your daily home base — plan your day, chase goals, earn Spark Points, and see your role details.
          </p>
        </div>

        <div className="mb-10">
          <SparkWorkspace summary={spark} />
        </div>

        {employee ? (
          <EmployeePortal employee={employee} />
        ) : (
          // Spark works day one, but HR details need the employee record linked.
          <Card className="border-accent/40 bg-accent/5">
            <CardContent className="flex flex-col items-start gap-4 py-8">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-foreground text-balance">
                  Link your HR profile
                </h2>
                <p className="mt-2 max-w-prose text-muted-foreground text-pretty">
                  Your Spark Points, goals, and daily planner are ready to use now. To also see your hire details,
                  pay, benefits, and driving info, redeem the one-time login key your HR team gave you.
                </p>
              </div>
              <Link href="/redeem" className={buttonVariants()}>
                Redeem a login key
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
