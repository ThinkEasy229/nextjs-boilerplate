import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth"
import { CREDIT_CHECKOUT_KIND, grantCreditsFromSession, walletIdForUser } from "@/lib/generator-credits"
import { safeReturnPath } from "@/lib/generator-packs"
import { getStripe } from "@/lib/stripe"

export const metadata: Metadata = {
  title: "Mockup pack | Think Easy Agency",
  robots: { index: false },
}

type Outcome = { title: string; body: string }

async function confirmPurchase(sessionId: string | undefined): Promise<Outcome> {
  const failed: Outcome = {
    title: "We couldn't confirm that purchase",
    body: "If you were charged, your mockups will appear shortly. Contact us if they don't.",
  }
  if (!sessionId || !sessionId.startsWith("cs_")) return failed

  const user = await getSessionUser()
  if (!user) return { title: "Sign in to see your mockups", body: "Your pack is attached to the account you bought it with." }

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId)
    if (session.metadata?.kind !== CREDIT_CHECKOUT_KIND || session.metadata.wallet_id !== walletIdForUser(user)) {
      return failed
    }
    const result = await grantCreditsFromSession(session)
    if (result.status === "unpaid") {
      return { title: "Payment is still processing", body: "Your mockups will be added as soon as the payment clears." }
    }
    return { title: "Your mockups are ready", body: `${result.credits} mockups were added to your account. Happy designing.` }
  } catch (err) {
    console.log("[v0] mockup pack confirmation failed:", err instanceof Error ? err.message : err)
    return failed
  }
}

export default async function CreditReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; next?: string }>
}) {
  const { session_id, next } = await searchParams
  const outcome = await confirmPurchase(session_id)
  const back = safeReturnPath(next)

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-6 text-foreground">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <h1 className="text-balance text-3xl font-bold">{outcome.title}</h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">{outcome.body}</p>
        <Button render={<Link href={back} />} nativeButton={false}>
          Back to the lab
        </Button>
      </div>
    </main>
  )
}
