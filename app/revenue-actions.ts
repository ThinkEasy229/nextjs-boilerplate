"use server"

import { randomBytes, randomUUID } from "node:crypto"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { authorize, requireRole } from "@/lib/auth"
import { ensureClient } from "@/lib/client-revenue"
import { getRevenueOffer } from "@/lib/revenue-offers"
import { getStripe } from "@/lib/stripe"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

function safeOrigin(value: string | null) {
  if (value && /^https?:\/\//.test(value)) return value
  return "https://app.thinkeasyagency.com"
}

export async function startOfferCheckout(formData: FormData) {
  const offerId = String(formData.get("offerId") ?? "")
  const offer = getRevenueOffer(offerId)
  if (!offer) throw new Error("That offer is not available.")

  const authResult = await authorize(["applicant", "client", "employee", "recruiter", "design", "hr_admin", "owner"])
  if (!authResult.ok) redirect(`/sign-in?redirect_url=${encodeURIComponent(`/consultation?offer=${offerId}`)}`)

  const client = await ensureClient(authResult.user)
  const stripe = getStripe()
  const supabase = getSupabaseAdmin()
  const requestHeaders = await headers()
  const origin = safeOrigin(requestHeaders.get("origin"))
  const idempotencyKey = randomUUID()

  let customerId = client.stripe_customer_id as string | null
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: client.email,
      name: client.name ?? undefined,
      metadata: { clerk_user_id: authResult.user.userId, client_id: client.id },
    }, { idempotencyKey: `customer-${authResult.user.userId}` })
    customerId = customer.id
    await supabase.from("clients").update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() }).eq("id", client.id)
  }

  const { data: intent, error } = await supabase.from("checkout_intents").insert({
    clerk_user_id: authResult.user.userId,
    client_id: client.id,
    offer_id: offer.id,
    idempotency_key: idempotencyKey,
    amount_cents: offer.priceInCents,
    mode: offer.mode,
  }).select().single()
  if (error) throw new Error(error.message)

  const suffix = randomBytes(4).toString("hex")
  const session = await stripe.checkout.sessions.create({
    ui_mode: "hosted_page",
    customer: customerId,
    mode: offer.mode,
    integration_identifier: `think_easy_${suffix}`,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: offer.priceInCents,
        product_data: { name: offer.name, description: offer.description },
        ...(offer.mode === "subscription" ? { recurring: { interval: "month" as const } } : {}),
      },
    }],
    allow_promotion_codes: false,
    billing_address_collection: "auto",
    success_url: `${origin}/client?checkout=success`,
    cancel_url: `${origin}/consultation?checkout=cancelled`,
    metadata: { checkout_intent_id: intent.id, client_id: client.id, offer_id: offer.id },
    subscription_data: offer.mode === "subscription" ? { metadata: { client_id: client.id, offer_id: offer.id } } : undefined,
  }, { idempotencyKey })

  await supabase.from("checkout_intents").update({ stripe_session_id: session.id, updated_at: new Date().toISOString() }).eq("id", intent.id)
  if (!session.url) throw new Error("Stripe did not return a checkout URL.")
  redirect(session.url)
}

export async function openBillingPortal() {
  const user = await requireRole(["client"], "/client")
  const client = await ensureClient(user)
  if (!client.stripe_customer_id) redirect("/consultation")
  const requestHeaders = await headers()
  const origin = safeOrigin(requestHeaders.get("origin"))
  const session = await getStripe().billingPortal.sessions.create({ customer: client.stripe_customer_id, return_url: `${origin}/client` })
  redirect(session.url)
}
