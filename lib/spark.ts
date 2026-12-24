import "server-only"

import { getSupabaseAdmin } from "./supabase/admin"
import type { SessionUser } from "./auth"

/**
 * Spark Points — the employee & driver incentive system. Points are earned by
 * completing goal challenges and via owner awards, and spent on rewards.
 *
 * Integrity model: `spark_transactions` is an immutable ledger and the single
 * source of truth. `spark_accounts.balance` / `lifetime_earned` are a
 * denormalized cache that we always recompute from the ledger after any change,
 * so the cache can never drift from the sum of deltas. All access goes through
 * the service-role admin client and is gated by Clerk auth + role checks in the
 * calling server action.
 */

export type MemberKind = "employee" | "driver"
export type ChallengeCadence = "one_time" | "weekly" | "monthly"
export type ChallengeAudience = "all" | "employee" | "driver"
export type RedemptionStatus = "requested" | "approved" | "fulfilled" | "denied"
export type TaskPriority = "low" | "normal" | "high"

export interface SparkAccount {
  id: string
  clerk_user_id: string
  display_name: string | null
  role: string
  balance: number
  lifetime_earned: number
  created_at: string
  updated_at: string
}

export interface SparkTransaction {
  id: string
  clerk_user_id: string
  delta: number
  kind: string
  reason: string | null
  challenge_id: string | null
  reward_id: string | null
  redemption_id: string | null
  created_by_clerk_id: string | null
  created_at: string
}

export interface SparkChallenge {
  id: string
  title: string
  description: string | null
  points: number
  cadence: ChallengeCadence
  audience: ChallengeAudience
  is_active: boolean
  created_by_clerk_id: string | null
  created_at: string
  updated_at: string
}

export interface SparkReward {
  id: string
  title: string
  description: string | null
  cost: number
  inventory: number | null
  is_active: boolean
  created_by_clerk_id: string | null
  created_at: string
  updated_at: string
}

export interface SparkRedemption {
  id: string
  clerk_user_id: string
  member_name: string | null
  reward_id: string | null
  reward_title: string
  cost: number
  status: RedemptionStatus
  note: string | null
  decided_by_clerk_id: string | null
  decided_at: string | null
  created_at: string
}

export interface MemberTask {
  id: string
  clerk_user_id: string
  title: string
  notes: string | null
  due_date: string | null
  priority: TaskPriority
  is_done: boolean
  created_at: string
  updated_at: string
}

/** Drivers see driver + all challenges; every other member is "employee". */
export function memberKind(role: string): MemberKind {
  return role === "driver" ? "driver" : "employee"
}

/* ------------------------------- Accounts --------------------------------- */

export async function getOrCreateAccount(user: SessionUser): Promise<SparkAccount> {
  const supabase = getSupabaseAdmin()
  const { data: existing, error } = await supabase
    .from("spark_accounts")
    .select("*")
    .eq("clerk_user_id", user.userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (existing) {
    // Keep display fields fresh without touching points.
    if (existing.display_name !== user.fullName || existing.role !== user.role) {
      const { data: updated } = await supabase
        .from("spark_accounts")
        .update({ display_name: user.fullName, role: user.role, updated_at: new Date().toISOString() })
        .eq("id", existing.id)
        .select("*")
        .single()
      return (updated as SparkAccount) ?? (existing as SparkAccount)
    }
    return existing as SparkAccount
  }

  const { data, error: insErr } = await supabase
    .from("spark_accounts")
    .insert({ clerk_user_id: user.userId, display_name: user.fullName, role: user.role })
    .select("*")
    .single()
  if (insErr) throw new Error(insErr.message)
  return data as SparkAccount
}

/** Recompute the cached balance + lifetime from the immutable ledger. */
async function recomputeAccount(clerkUserId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_transactions")
    .select("delta")
    .eq("clerk_user_id", clerkUserId)
  if (error) throw new Error(error.message)

  const rows = (data as { delta: number }[]) ?? []
  const balance = rows.reduce((sum, r) => sum + r.delta, 0)
  const lifetime = rows.reduce((sum, r) => (r.delta > 0 ? sum + r.delta : sum), 0)

  const { error: upErr } = await supabase
    .from("spark_accounts")
    .update({ balance, lifetime_earned: lifetime, updated_at: new Date().toISOString() })
    .eq("clerk_user_id", clerkUserId)
  if (upErr) throw new Error(upErr.message)
}

/**
 * Append a ledger entry and refresh the account cache. Ensures an account row
 * exists first. Returns the new balance.
 */
export async function postTransaction(input: {
  clerkUserId: string
  displayName?: string | null
  role?: string | null
  delta: number
  kind: string
  reason?: string | null
  challengeId?: string | null
  rewardId?: string | null
  redemptionId?: string | null
  actorClerkId?: string | null
}): Promise<number> {
  return (await postLedgerEntry(input)).balance
}

/** Same as postTransaction, but also returns the new ledger row ID so callers can reconcile races. */
async function postLedgerEntry(input: Parameters<typeof postTransaction>[0]): Promise<{ id: string; balance: number }> {
  const supabase = getSupabaseAdmin()

  // Ensure an account exists (award targets may not have visited the portal yet).
  const { data: acct } = await supabase
    .from("spark_accounts")
    .select("id")
    .eq("clerk_user_id", input.clerkUserId)
    .maybeSingle()
  if (!acct) {
    await supabase.from("spark_accounts").insert({
      clerk_user_id: input.clerkUserId,
      display_name: input.displayName ?? null,
      role: input.role ?? "employee",
    })
  }

  const { data: row, error } = await supabase
    .from("spark_transactions")
    .insert({
      clerk_user_id: input.clerkUserId,
      delta: input.delta,
      kind: input.kind,
      reason: input.reason ?? null,
      challenge_id: input.challengeId ?? null,
      reward_id: input.rewardId ?? null,
      redemption_id: input.redemptionId ?? null,
      created_by_clerk_id: input.actorClerkId ?? null,
    })
    .select("id")
    .single()
  if (error || !row) throw new Error(error?.message ?? "Could not record points.")

  await recomputeAccount(input.clerkUserId)
  const { data } = await supabase
    .from("spark_accounts")
    .select("balance")
    .eq("clerk_user_id", input.clerkUserId)
    .single()
  return { id: (row as { id: string }).id, balance: (data as { balance: number } | null)?.balance ?? 0 }
}

export async function listTransactions(clerkUserId: string, limit = 20): Promise<SparkTransaction[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_transactions")
    .select("*")
    .eq("clerk_user_id", clerkUserId)
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data as SparkTransaction[]) ?? []
}

export async function listAccounts(): Promise<SparkAccount[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_accounts")
    .select("*")
    .order("lifetime_earned", { ascending: false })
  if (error) throw new Error(error.message)
  return (data as SparkAccount[]) ?? []
}

/* ------------------------------ Challenges -------------------------------- */

export async function listActiveChallengesFor(kind: MemberKind): Promise<SparkChallenge[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_challenges")
    .select("*")
    .eq("is_active", true)
    .in("audience", ["all", kind])
    .order("points", { ascending: false })
  if (error) throw new Error(error.message)
  return (data as SparkChallenge[]) ?? []
}

export async function listAllChallenges(): Promise<SparkChallenge[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_challenges")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data as SparkChallenge[]) ?? []
}

export async function getChallenge(id: string): Promise<SparkChallenge | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("spark_challenges").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as SparkChallenge) ?? null
}

export async function createChallenge(input: {
  title: string
  description: string | null
  points: number
  cadence: ChallengeCadence
  audience: ChallengeAudience
  actorClerkId: string
}): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("spark_challenges").insert({
    title: input.title,
    description: input.description,
    points: input.points,
    cadence: input.cadence,
    audience: input.audience,
    created_by_clerk_id: input.actorClerkId,
  })
  if (error) throw new Error(error.message)
}

export async function updateChallenge(
  id: string,
  patch: Partial<Pick<SparkChallenge, "title" | "description" | "points" | "cadence" | "audience" | "is_active">>,
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("spark_challenges")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw new Error(error.message)
}

/**
 * Returns the set of challenge ids the member has already claimed within the
 * current cadence window (one_time = ever). Used to disable re-claiming.
 */
export async function claimedChallengeIds(clerkUserId: string): Promise<Record<string, string>> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_transactions")
    .select("challenge_id, created_at")
    .eq("clerk_user_id", clerkUserId)
    .eq("kind", "challenge")
    .not("challenge_id", "is", null)
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  const map: Record<string, string> = {}
  for (const row of (data as { challenge_id: string; created_at: string }[]) ?? []) {
    if (!map[row.challenge_id]) map[row.challenge_id] = row.created_at
  }
  return map
}

function withinWindow(iso: string, cadence: ChallengeCadence): boolean {
  if (cadence === "one_time") return true
  const then = new Date(iso).getTime()
  const now = Date.now()
  const days = cadence === "weekly" ? 7 : 30
  return now - then < days * 24 * 60 * 60 * 1000
}

/** Claim a challenge, awarding its points if not already claimed this window. */
export async function claimChallenge(user: SessionUser, challengeId: string): Promise<number> {
  const challenge = await getChallenge(challengeId)
  if (!challenge) throw new Error("Challenge not found.")
  if (!challenge.is_active) throw new Error("This challenge is no longer active.")

  const kind = memberKind(user.role)
  if (challenge.audience !== "all" && challenge.audience !== kind) {
    throw new Error("This challenge isn't available for your role.")
  }

  const claimed = await claimedChallengeIds(user.userId)
  const lastClaim = claimed[challengeId]
  if (lastClaim && withinWindow(lastClaim, challenge.cadence)) {
    throw new Error(
      challenge.cadence === "one_time"
        ? "You've already completed this challenge."
        : `You've already claimed this ${challenge.cadence} challenge. Check back next period.`,
    )
  }

  const posted = await postLedgerEntry({
    clerkUserId: user.userId,
    displayName: user.fullName,
    role: user.role,
    delta: challenge.points,
    kind: "challenge",
    reason: `Completed: ${challenge.title}`,
    challengeId: challenge.id,
    actorClerkId: user.userId,
  })

  // Two simultaneous claims can both pass the check above. The earliest ledger row wins;
  // any later claim inside the same window is reversed so points are only awarded once.
  const supabase = getSupabaseAdmin()
  const { data: claims, error } = await supabase
    .from("spark_transactions")
    .select("id, created_at")
    .eq("clerk_user_id", user.userId)
    .eq("kind", "challenge")
    .eq("challenge_id", challenge.id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true })
  if (error) throw new Error(error.message)
  const rows = (claims as { id: string; created_at: string }[]) ?? []
  const mine = rows.findIndex((r) => r.id === posted.id)
  const windowMs = challenge.cadence === "weekly" ? 7 * 864e5 : challenge.cadence === "monthly" ? 30 * 864e5 : Infinity
  const duplicate =
    mine > 0 &&
    rows.slice(0, mine).some((r) => new Date(rows[mine].created_at).getTime() - new Date(r.created_at).getTime() < windowMs)
  if (duplicate) {
    await postTransaction({
      clerkUserId: user.userId,
      delta: -challenge.points,
      kind: "reversal",
      reason: `Duplicate claim reversed: ${challenge.title}`,
      actorClerkId: user.userId,
    })
    throw new Error("You've already claimed this challenge.")
  }
  return posted.balance
}

/* -------------------------------- Rewards --------------------------------- */

export async function listActiveRewards(): Promise<SparkReward[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_rewards")
    .select("*")
    .eq("is_active", true)
    .order("cost", { ascending: true })
  if (error) throw new Error(error.message)
  return (data as SparkReward[]) ?? []
}

export async function listAllRewards(): Promise<SparkReward[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_rewards")
    .select("*")
    .order("cost", { ascending: true })
  if (error) throw new Error(error.message)
  return (data as SparkReward[]) ?? []
}

export async function getReward(id: string): Promise<SparkReward | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("spark_rewards").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as SparkReward) ?? null
}

export async function createReward(input: {
  title: string
  description: string | null
  cost: number
  inventory: number | null
  actorClerkId: string
}): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("spark_rewards").insert({
    title: input.title,
    description: input.description,
    cost: input.cost,
    inventory: input.inventory,
    created_by_clerk_id: input.actorClerkId,
  })
  if (error) throw new Error(error.message)
}

export async function updateReward(
  id: string,
  patch: Partial<Pick<SparkReward, "title" | "description" | "cost" | "inventory" | "is_active">>,
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("spark_rewards")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) throw new Error(error.message)
}

/* ------------------------------ Redemptions ------------------------------- */

export async function listMyRedemptions(clerkUserId: string): Promise<SparkRedemption[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("spark_redemptions")
    .select("*")
    .eq("clerk_user_id", clerkUserId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data as SparkRedemption[]) ?? []
}

export async function listRedemptions(status?: RedemptionStatus): Promise<SparkRedemption[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase.from("spark_redemptions").select("*").order("created_at", { ascending: false })
  if (status) query = query.eq("status", status)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data as SparkRedemption[]) ?? []
}

/**
 * Member requests a reward. Validates balance and inventory server-side,
 * deducts the points immediately (so they can't be double-spent), decrements
 * inventory, and records a pending redemption for the owner to fulfill.
 */
export async function requestRedemption(user: SessionUser, rewardId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const reward = await getReward(rewardId)
  if (!reward || !reward.is_active) throw new Error("That reward is not available.")
  if (reward.inventory !== null && reward.inventory <= 0) throw new Error("That reward is out of stock.")

  const account = await getOrCreateAccount(user)
  if (account.balance < reward.cost) {
    throw new Error(`You need ${reward.cost - account.balance} more points to redeem this.`)
  }

  const { data: redemption, error } = await supabase
    .from("spark_redemptions")
    .insert({
      clerk_user_id: user.userId,
      member_name: user.fullName,
      reward_id: reward.id,
      reward_title: reward.title,
      cost: reward.cost,
      status: "requested",
    })
    .select("id")
    .single()
  if (error) throw new Error(error.message)
  const redemptionId = (redemption as { id: string }).id

  const cancel = async (message: string): Promise<never> => {
    await supabase
      .from("spark_redemptions")
      .update({ status: "denied", updated_at: new Date().toISOString() })
      .eq("id", redemptionId)
    throw new Error(message)
  }

  // Reserve one unit with a compare-and-swap so two requests can't take the last item.
  let reservedFrom: number | null = null
  if (reward.inventory !== null) {
    for (let attempt = 0; attempt < 3 && reservedFrom === null; attempt++) {
      const fresh = await getReward(reward.id)
      if (!fresh || fresh.inventory === null || fresh.inventory <= 0) break
      const { data: took } = await supabase
        .from("spark_rewards")
        .update({ inventory: fresh.inventory - 1, updated_at: new Date().toISOString() })
        .eq("id", reward.id)
        .eq("inventory", fresh.inventory)
        .select("id")
      if (took && took.length > 0) reservedFrom = fresh.inventory
    }
    if (reservedFrom === null) await cancel("That reward is out of stock.")
  }

  const releaseInventory = async () => {
    if (reservedFrom === null) return
    for (let attempt = 0; attempt < 3; attempt++) {
      const fresh = await getReward(reward.id)
      if (!fresh || fresh.inventory === null) return
      const { data: put } = await supabase
        .from("spark_rewards")
        .update({ inventory: fresh.inventory + 1, updated_at: new Date().toISOString() })
        .eq("id", reward.id)
        .eq("inventory", fresh.inventory)
        .select("id")
      if (put && put.length > 0) return
    }
  }

  // Deduct points now; refunded automatically if the owner denies it.
  const posted = await postLedgerEntry({
    clerkUserId: user.userId,
    displayName: user.fullName,
    role: user.role,
    delta: -reward.cost,
    kind: "redeem",
    reason: `Redeemed: ${reward.title}`,
    rewardId: reward.id,
    redemptionId,
    actorClerkId: user.userId,
  })

  // Concurrent redemptions can each pass the balance check; undo this one if it overspent.
  if (posted.balance < 0) {
    await postTransaction({
      clerkUserId: user.userId,
      delta: reward.cost,
      kind: "refund",
      reason: `Refunded (insufficient points): ${reward.title}`,
      rewardId: reward.id,
      redemptionId,
      actorClerkId: user.userId,
    })
    await releaseInventory()
    await cancel("You don't have enough points for this reward.")
  }
}

/**
 * Owner decides a redemption. Denying refunds the member's points and restocks
 * inventory; approving/fulfilling simply advances the status.
 */
export async function decideRedemption(
  actor: SessionUser,
  redemptionId: string,
  status: RedemptionStatus,
  note: string | null,
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data: current, error } = await supabase
    .from("spark_redemptions")
    .select("*")
    .eq("id", redemptionId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  const redemption = current as SparkRedemption | null
  if (!redemption) throw new Error("Redemption not found.")

  if (status === "denied" && redemption.status !== "denied") {
    // Refund the points and restock the reward.
    await postTransaction({
      clerkUserId: redemption.clerk_user_id,
      delta: redemption.cost,
      kind: "adjust",
      reason: `Refund: ${redemption.reward_title} redemption denied`,
      rewardId: redemption.reward_id,
      redemptionId: redemption.id,
      actorClerkId: actor.userId,
    })
    if (redemption.reward_id) {
      const reward = await getReward(redemption.reward_id)
      if (reward && reward.inventory !== null) {
        await supabase
          .from("spark_rewards")
          .update({ inventory: reward.inventory + 1, updated_at: new Date().toISOString() })
          .eq("id", reward.id)
      }
    }
  }

  const { error: upErr } = await supabase
    .from("spark_redemptions")
    .update({
      status,
      note: note ?? redemption.note,
      decided_by_clerk_id: actor.userId,
      decided_at: new Date().toISOString(),
    })
    .eq("id", redemptionId)
  if (upErr) throw new Error(upErr.message)
}

/* ------------------------------ Member tasks ------------------------------ */

export async function listMyTasks(clerkUserId: string): Promise<MemberTask[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("member_tasks")
    .select("*")
    .eq("clerk_user_id", clerkUserId)
    .order("is_done", { ascending: true })
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data as MemberTask[]) ?? []
}

export async function createTask(input: {
  clerkUserId: string
  title: string
  notes: string | null
  dueDate: string | null
  priority: TaskPriority
}): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("member_tasks").insert({
    clerk_user_id: input.clerkUserId,
    title: input.title,
    notes: input.notes,
    due_date: input.dueDate,
    priority: input.priority,
  })
  if (error) throw new Error(error.message)
}

export async function setTaskDone(clerkUserId: string, taskId: string, done: boolean): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("member_tasks")
    .update({ is_done: done, updated_at: new Date().toISOString() })
    .eq("id", taskId)
    .eq("clerk_user_id", clerkUserId) // ownership scope
  if (error) throw new Error(error.message)
}

export async function deleteTask(clerkUserId: string, taskId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("member_tasks")
    .delete()
    .eq("id", taskId)
    .eq("clerk_user_id", clerkUserId) // ownership scope
  if (error) throw new Error(error.message)
}

/* ------------------------------- Summaries -------------------------------- */

export interface MemberSparkSummary {
  account: SparkAccount
  challenges: SparkChallenge[]
  claimed: Record<string, string>
  rewards: SparkReward[]
  redemptions: SparkRedemption[]
  transactions: SparkTransaction[]
  tasks: MemberTask[]
  rank: number
  totalMembers: number
}

/** Everything a member's portal needs about Spark Points in one call. */
export async function getMemberSparkSummary(user: SessionUser): Promise<MemberSparkSummary> {
  const account = await getOrCreateAccount(user)
  const kind = memberKind(user.role)
  const [challenges, claimed, rewards, redemptions, transactions, tasks, accounts] = await Promise.all([
    listActiveChallengesFor(kind),
    claimedChallengeIds(user.userId),
    listActiveRewards(),
    listMyRedemptions(user.userId),
    listTransactions(user.userId, 12),
    listMyTasks(user.userId),
    listAccounts(),
  ])

  const rank = accounts.findIndex((a) => a.clerk_user_id === user.userId) + 1

  return {
    account,
    challenges,
    claimed,
    rewards,
    redemptions,
    transactions,
    tasks,
    rank: rank > 0 ? rank : accounts.length + 1,
    totalMembers: accounts.length,
  }
}

export interface SparkAdminData {
  accounts: SparkAccount[]
  challenges: SparkChallenge[]
  rewards: SparkReward[]
  pendingRedemptions: SparkRedemption[]
  recentRedemptions: SparkRedemption[]
}

/** Everything the owner's Rewards & Incentives console needs in one call. */
export async function getSparkAdminData(): Promise<SparkAdminData> {
  const [accounts, challenges, rewards, allRedemptions] = await Promise.all([
    listAccounts(),
    listAllChallenges(),
    listAllRewards(),
    listRedemptions(),
  ])

  const pendingRedemptions = allRedemptions.filter((r) => r.status === "requested" || r.status === "approved")
  const recentRedemptions = allRedemptions
    .filter((r) => r.status === "fulfilled" || r.status === "denied")
    .slice(0, 10)

  return { accounts, challenges, rewards, pendingRedemptions, recentRedemptions }
}
