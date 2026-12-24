import { ShieldX } from "lucide-react"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth"
import { ROLE_LABELS } from "@/lib/roles"

export default async function DeniedPage() {
  const user = await getSessionUser()

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 px-4 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-destructive/12 text-destructive">
          <ShieldX className="h-7 w-7" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            You don&apos;t have access to this area
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            {user
              ? `Your account role is ${ROLE_LABELS[user.role]}. This section requires a different role. If you believe this is a mistake, contact your HR administrator.`
              : "Please sign in with an authorized account to continue."}
          </p>
        </div>
        <div className="flex gap-3">
          <Button render={<Link href="/" />} nativeButton={false} variant="outline">
            Back home
          </Button>
          {user?.role === "applicant" && (
            <Button render={<Link href="/dashboard" />} nativeButton={false}>
              Go to my application
            </Button>
          )}
        </div>
      </main>
    </div>
  )
}
