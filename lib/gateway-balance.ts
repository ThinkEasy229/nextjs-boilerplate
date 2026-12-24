import "server-only"

import { gateway } from "ai"
import { BUSINESS } from "@/lib/business"
import { sendEmail } from "@/lib/notify"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export const LOW_BALANCE_THRESHOLD_USD = 2
const CHECK_INTERVAL_MS = 5 * 60 * 1000
const REMINDER_INTERVAL_MS = 12 * 60 * 60 * 1000
const STATE_ID = "ai_gateway"

interface AlertState {
  last_checked_at: string | null
  low_alert_sent_at: string | null
}

function olderThan(timestamp: string | null, ms: number): boolean {
  return !timestamp || Date.now() - new Date(timestamp).getTime() > ms
}

/**
 * Reads the AI Gateway credit balance and emails the owner when it drops below
 * the threshold. Runs in the background after generations, so it must never
 * throw or slow down a mockup.
 */
export async function checkGatewayBalance(options: { force?: boolean } = {}): Promise<void> {
  try {
    const db = getSupabaseAdmin()
    const { data: state } = await db
      .from("gateway_balance_alerts")
      .select("last_checked_at, low_alert_sent_at")
      .eq("id", STATE_ID)
      .maybeSingle<AlertState>()

    if (!options.force && !olderThan(state?.last_checked_at ?? null, CHECK_INTERVAL_MS)) return

    const credits = await gateway.getCredits()
    const balance = Number.parseFloat(credits.balance)
    if (!Number.isFinite(balance)) return

    const now = new Date().toISOString()
    let lowAlertSentAt = state?.low_alert_sent_at ?? null

    if (balance >= LOW_BALANCE_THRESHOLD_USD) {
      lowAlertSentAt = null
    } else if (olderThan(lowAlertSentAt, REMINDER_INTERVAL_MS)) {
      const mockupsLeft = Math.floor(balance / 0.067)
      const result = await sendEmail({
        to: BUSINESS.ownerEmail,
        skipOwnerCopy: true,
        subject: `AI Gateway balance is low: $${balance.toFixed(2)} left`,
        text: [
          `Your Vercel AI Gateway balance is $${balance.toFixed(2)}, below the $${LOW_BALANCE_THRESHOLD_USD.toFixed(2)} warning level.`,
          `That covers roughly ${mockupsLeft} more lab mockups. When it reaches $0, the Wrap Lab and Billboard Lab stop generating images.`,
          "",
          "Top up here: https://vercel.com/wrap-lab/~/ai",
          "",
          "You'll get a reminder every 12 hours while the balance stays low.",
        ].join("\n"),
      })
      if (result.sent) lowAlertSentAt = now
      else console.log("[v0] Low gateway balance email not sent:", result.reason)
    }

    await db
      .from("gateway_balance_alerts")
      .upsert({ id: STATE_ID, last_checked_at: now, last_balance: balance, low_alert_sent_at: lowAlertSentAt })
  } catch (error) {
    console.log("[v0] Gateway balance check failed:", error instanceof Error ? error.message : String(error))
  }
}
