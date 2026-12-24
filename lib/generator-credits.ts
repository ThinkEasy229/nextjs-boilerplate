import "server-only"

import { randomUUID } from "node:crypto"
import { cookies } from "next/headers"
import type Stripe from "stripe"

import type { SessionUser } from "@/lib/auth"
import { FREE_GENERATIONS, getCreditPack } from "@/lib/generator-packs"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

const WALLET_COOKIE = "te_gen_wallet"
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export const CREDIT_CHECKOUT_KIND = "generator_credits"

/** Only the Owner generates free without limits for now. Other roles can be added here later. */
export function isGeneratorExempt(user: SessionUser | null): boolean {
  return user?.role === "owner"
}

export function walletIdForUser(user: SessionUser): string {
  return `user:${user.userId}`
}

/**
 * Signed-in visitors use an account wallet; anonymous visitors get a wallet
 * keyed to an HttpOnly cookie. Cookies can only be set from server actions.
 */
async function resolveWalletId(user: SessionUser | null, create: boolean): Promise<string | null> {
  if (user) return walletIdForUser(user)
  const store = await cookies()
  const existing = store.get(WALLET_COOKIE)?.value
  if (existing && UUID_PATTERN.test(existing)) return `anon:${existing}`
  if (!create) return null
  const id = randomUUID()
  store.set(WALLET_COOKIE, id, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  })
  return `anon:${id}`
}

export type GenerationCharge = { walletId: string | null; kind: "owner" | "free" | "paid" | "unmetered" }
export type ChargeResult = { ok: true; charge: GenerationCharge } | { ok: false }

/** Uses one free try or one paid credit for a single lab image. */
export async function chargeGeneration(user: SessionUser | null): Promise<ChargeResult> {
  if (isGeneratorExempt(user)) return { ok: true, charge: { walletId: null, kind: "owner" } }

  const walletId = await resolveWalletId(user, true)
  if (!walletId) return { ok: false }

  const { data, error } = await getSupabaseAdmin().rpc("consume_generator_credit", {
    p_wallet: walletId,
    p_free: FREE_GENERATIONS,
  })
  if (error) {
    // Keep the labs working if the credit ledger is briefly unreachable.
    console.log("[v0] consume_generator_credit failed:", error.message)
    return { ok: true, charge: { walletId, kind: "unmetered" } }
  }
  if (data === "free" || data === "paid") return { ok: true, charge: { walletId, kind: data } }
  return { ok: false }
}

/** Gives back the try or credit when the render engine fails, so failed images are never billed. */
export async function refundGeneration(charge: GenerationCharge): Promise<void> {
  if (!charge.walletId || (charge.kind !== "free" && charge.kind !== "paid")) return
  const { error } = await getSupabaseAdmin().rpc("refund_generator_credit", {
    p_wallet: charge.walletId,
    p_kind: charge.kind,
  })
  if (error) console.log("[v0] refund_generator_credit failed:", error.message)
}

export type CreditGrantResult =
  | { status: "granted" | "already_granted"; credits: number }
  | { status: "unpaid" }

/**
 * Credits a paid mockup-pack checkout. Prices come from the server catalog and
 * the database records each Stripe session once, so webhook retries and the
 * return-page check can both call this safely.
 */
export async function grantCreditsFromSession(session: Stripe.Checkout.Session): Promise<CreditGrantResult> {
  if (session.metadata?.kind !== CREDIT_CHECKOUT_KIND) throw new Error("Not a mockup pack checkout")
  if (session.payment_status !== "paid") return { status: "unpaid" }

  const pack = getCreditPack(session.metadata.pack_id)
  const walletId = session.metadata.wallet_id
  if (!pack || !walletId?.startsWith("user:")) throw new Error("Invalid mockup pack metadata")
  if (session.amount_total !== pack.priceInCents) throw new Error("Mockup pack amount mismatch")

  const { data, error } = await getSupabaseAdmin().rpc("grant_generator_credits", {
    p_session: session.id,
    p_wallet: walletId,
    p_pack: pack.id,
    p_credits: pack.credits,
    p_amount: pack.priceInCents,
  })
  if (error) throw new Error(error.message)
  return { status: data ? "granted" : "already_granted", credits: pack.credits }
}
