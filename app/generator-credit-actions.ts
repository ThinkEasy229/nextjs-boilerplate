"use server"

import { randomBytes, randomUUID } from "node:crypto"
import { headers } from "next/headers"

import { getSessionUser } from "@/lib/auth"
import { CREDIT_CHECKOUT_KIND, walletIdForUser } from "@/lib/generator-credits"
import { getCreditPack, safeReturnPath } from "@/lib/generator-packs"
import { getStripe } from "@/lib/stripe"

function safeOrigin(value: string | null) {
  if (value && /^https?:\/\//.test(value)) return value
  return "https://app.thinkeasyagency.com"
}

export type CreditCheckoutState = { ok: boolean; message: string; url?: string; needsSignIn?: boolean }

export async function startCreditCheckoutAction(packId: string, returnPath: string): Promise<CreditCheckoutState> {
  const pack = getCreditPack(packId)
  if (!pack) return { ok: false, message: "That mockup pack is not available." }

  const user = await getSessionUser()
  if (!user) return { ok: false, needsSignIn: true, message: "Sign in to buy a mockup pack." }

  const origin = safeOrigin((await headers()).get("origin"))
  const back = safeReturnPath(returnPath)

  try {
    const session = await getStripe().checkout.sessions.create(
      {
        ui_mode: "hosted_page",
        mode: "payment",
        integration_identifier: `think_easy_${randomBytes(4).toString("hex")}`,
        customer_email: user.email ?? undefined,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: pack.priceInCents,
              product_data: {
                name: `Lab mockup pack: ${pack.name}`,
                description: `${pack.credits} Wrap Lab and Billboard Lab mockups`,
              },
            },
          },
        ],
        allow_promotion_codes: false,
        success_url: `${origin}/credits/return?session_id={CHECKOUT_SESSION_ID}&next=${encodeURIComponent(back)}`,
        cancel_url: `${origin}${back}`,
        metadata: { kind: CREDIT_CHECKOUT_KIND, pack_id: pack.id, wallet_id: walletIdForUser(user) },
      },
      { idempotencyKey: randomUUID() },
    )
    if (!session.url) throw new Error("Stripe did not return a checkout URL")
    return { ok: true, message: "Opening checkout.", url: session.url }
  } catch (err) {
    console.log("[v0] mockup pack checkout failed:", err instanceof Error ? err.message : err)
    return { ok: false, message: "Checkout couldn't start. Please try again in a moment." }
  }
}
