import { KeyRound } from "lucide-react"

import { RedeemForm } from "@/components/portal/redeem-form"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { requireUser } from "@/lib/auth"

export const dynamic = "force-dynamic"

export default async function RedeemPage() {
  // Must be signed in so we can attach the redeemed key to their account.
  await requireUser("/redeem")

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex max-w-lg flex-col px-4 py-12 sm:px-6">
        <div className="mb-6">
          <p className="text-sm font-medium text-accent">Employee access</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance">
            Redeem your login key
          </h1>
          <p className="mt-2 text-muted-foreground text-pretty">
            Use the one-time key from your HR team to unlock your employee portal.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="size-4 text-accent" aria-hidden="true" />
              Enter your key
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RedeemForm />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
