"use server"

import { revalidatePath } from "next/cache"

import { authorize } from "@/lib/auth"
import {
  createChallenge,
  createReward,
  decideRedemption,
  postTransaction,
  updateChallenge,
  updateReward,
  type ChallengeAudience,
  type ChallengeCadence,
  type RedemptionStatus,
} from "@/lib/spark"

export type ActionState = { ok: boolean; message: string }

function str(v: FormDataEntryValue | null): string | null {
  if (typeof v !== "string") return null
  const t = v.trim()
  return t === "" ? null : t
}

function int(v: FormDataEntryValue | null): number | null {
  const s = str(v)
  if (s === null) return null
  const n = Number.parseInt(s, 10)
  return Number.isFinite(n) ? n : null
}

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Please try again."
}

function revalidateAll() {
  revalidatePath("/owner")
  revalidatePath("/portal")
  revalidatePath("/driver")
}

/** Owner awards (or deducts) points directly to a member. */
export async function awardPointsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(["owner"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const target = str(formData.get("clerk_user_id"))
  const amount = int(formData.get("amount"))
  const reason = str(formData.get("reason"))
  if (!target) return { ok: false, message: "Choose a team member." }
  if (amount === null || amount === 0) return { ok: false, message: "Enter a non-zero point amount." }

  try {
    const balance = await postTransaction({
      clerkUserId: target,
      delta: amount,
      kind: "award",
      reason: reason ?? (amount > 0 ? "Owner award" : "Owner adjustment"),
      actorClerkId: auth.user.userId,
    })
    revalidateAll()
    return { ok: true, message: `${amount > 0 ? "Awarded" : "Deducted"} ${Math.abs(amount)} points. New balance: ${balance}.` }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function createChallengeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(["owner"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const title = str(formData.get("title"))
  const points = int(formData.get("points"))
  if (!title) return { ok: false, message: "Add a challenge title." }
  if (points === null || points <= 0) return { ok: false, message: "Enter a positive point value." }

  const cadenceRaw = str(formData.get("cadence")) ?? "one_time"
  const cadence: ChallengeCadence = ["one_time", "weekly", "monthly"].includes(cadenceRaw)
    ? (cadenceRaw as ChallengeCadence)
    : "one_time"
  const audienceRaw = str(formData.get("audience")) ?? "all"
  const audience: ChallengeAudience = ["all", "employee", "driver"].includes(audienceRaw)
    ? (audienceRaw as ChallengeAudience)
    : "all"

  try {
    await createChallenge({
      title,
      description: str(formData.get("description")),
      points,
      cadence,
      audience,
      actorClerkId: auth.user.userId,
    })
    revalidateAll()
    return { ok: true, message: "Challenge created." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function toggleChallengeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(["owner"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const id = str(formData.get("challenge_id"))
  const active = formData.get("is_active") === "true"
  if (!id) return { ok: false, message: "Missing challenge." }

  try {
    await updateChallenge(id, { is_active: active })
    revalidateAll()
    return { ok: true, message: active ? "Challenge activated." : "Challenge paused." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function createRewardAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(["owner"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const title = str(formData.get("title"))
  const cost = int(formData.get("cost"))
  if (!title) return { ok: false, message: "Add a reward title." }
  if (cost === null || cost <= 0) return { ok: false, message: "Enter a positive point cost." }

  // Empty inventory = unlimited.
  const inventory = int(formData.get("inventory"))

  try {
    await createReward({
      title,
      description: str(formData.get("description")),
      cost,
      inventory,
      actorClerkId: auth.user.userId,
    })
    revalidateAll()
    return { ok: true, message: "Reward added to the catalog." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function toggleRewardAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(["owner"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const id = str(formData.get("reward_id"))
  const active = formData.get("is_active") === "true"
  if (!id) return { ok: false, message: "Missing reward." }

  try {
    await updateReward(id, { is_active: active })
    revalidateAll()
    return { ok: true, message: active ? "Reward activated." : "Reward hidden." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function decideRedemptionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(["owner"])
  if (!auth.ok) return { ok: false, message: auth.error }

  const id = str(formData.get("redemption_id"))
  const statusRaw = str(formData.get("status"))
  if (!id) return { ok: false, message: "Missing redemption." }
  if (!statusRaw || !["approved", "fulfilled", "denied"].includes(statusRaw)) {
    return { ok: false, message: "Invalid decision." }
  }

  try {
    await decideRedemption(auth.user, id, statusRaw as RedemptionStatus, str(formData.get("note")))
    revalidateAll()
    const verb = statusRaw === "denied" ? "denied and points refunded" : statusRaw
    return { ok: true, message: `Redemption ${verb}.` }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}
