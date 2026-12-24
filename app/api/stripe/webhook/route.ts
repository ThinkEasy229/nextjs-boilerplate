import { NextResponse } from "next/server"
import type Stripe from "stripe"
import { CREDIT_CHECKOUT_KIND, grantCreditsFromSession } from "@/lib/generator-credits"
import { getStripe } from "@/lib/stripe"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature")
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!signature || !secret) return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 })

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret)
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()
  const { data: seen, error: seenError } = await supabase.from("stripe_webhook_events").select("stripe_event_id").eq("stripe_event_id", event.id).maybeSingle()
  if (seenError) return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 })
  if (seen) return NextResponse.json({ received: true })

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      await fulfillCheckout(event.data.object as Stripe.Checkout.Session)
    } else if (event.type.startsWith("customer.subscription.")) {
      await syncSubscription(event.data.object as Stripe.Subscription)
    } else if (event.type === "invoice.paid") {
      await recordInvoice(event.data.object as Stripe.Invoice)
    }
    must(await supabase.from("stripe_webhook_events").insert({ stripe_event_id: event.id, event_type: event.type }))
  } catch {
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 })
  }
  return NextResponse.json({ received: true })
}

async function fulfillCheckout(session: Stripe.Checkout.Session) {
  if (session.metadata?.kind === CREDIT_CHECKOUT_KIND) {
    await grantCreditsFromSession(session)
    return
  }
  if (session.payment_status !== "paid" && session.mode === "payment") return
  const supabase = getSupabaseAdmin()
  const intentId = session.metadata?.checkout_intent_id
  const clientId = session.metadata?.client_id
  const offerId = session.metadata?.offer_id
  if (!intentId || !clientId || !offerId) throw new Error("Missing checkout metadata")
  const { data: intent, error: intentError } = await supabase.from("checkout_intents").select("*").eq("id", intentId).single()
  if (intentError || !intent) throw new Error("Checkout intent not found")
  if (intent.client_id && intent.client_id !== clientId) throw new Error("Checkout metadata mismatch")
  must(await supabase.from("checkout_intents").update({ status: "paid", updated_at: new Date().toISOString() }).eq("id", intentId))
  if (session.mode === "payment") {
    const { data: payment, error: paymentError } = await supabase.from("client_payments").upsert({
      client_id: clientId, checkout_intent_id: intentId, stripe_payment_intent_id: String(session.payment_intent),
      amount_cents: session.amount_total ?? intent.amount_cents, status: "paid", description: offerId === "strategy-consultation" ? "Paid Strategy Consultation" : offerId,
      paid_at: new Date().toISOString(),
    }, { onConflict: "stripe_payment_intent_id" }).select().single()
    if (paymentError || !payment) throw new Error("Could not record payment")
    if (offerId === "strategy-consultation") {
      must(await supabase.from("consultation_credits").upsert({ client_id: clientId, payment_id: payment.id, amount_cents: 25000 }, { onConflict: "payment_id" }))
    }
  }
}

/** Throws on a failed Supabase write so Stripe retries instead of the event being marked done. */
function must(result: { error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message)
}

async function syncSubscription(subscription: Stripe.Subscription) {
  const clientId = subscription.metadata.client_id
  const offerId = subscription.metadata.offer_id
  if (!clientId || !offerId) return
  const periodEnd = subscription.items.data[0]?.current_period_end
  must(await getSupabaseAdmin().from("client_subscriptions").upsert({
    client_id: clientId, offer_id: offerId, stripe_subscription_id: subscription.id, status: subscription.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null, updated_at: new Date().toISOString(),
  }, { onConflict: "stripe_subscription_id" }))
}

async function recordInvoice(invoice: Stripe.Invoice) {
  const subscriptionId = typeof invoice.parent?.subscription_details?.subscription === "string" ? invoice.parent.subscription_details.subscription : invoice.parent?.subscription_details?.subscription?.id
  if (!subscriptionId) return
  const supabase = getSupabaseAdmin()
  const { data: subscription, error: subError } = await supabase.from("client_subscriptions").select("client_id, offer_id").eq("stripe_subscription_id", subscriptionId).maybeSingle()
  if (subError) throw new Error(subError.message)
  // The subscription row may not exist yet if events arrive out of order; retry later.
  if (!subscription) throw new Error("Subscription not recorded yet")
  must(await supabase.from("client_payments").upsert({ client_id: subscription.client_id, stripe_invoice_id: invoice.id, amount_cents: invoice.amount_paid, status: "paid", description: `${subscription.offer_id} monthly retainer`, paid_at: new Date().toISOString() }, { onConflict: "stripe_invoice_id" }))
}
