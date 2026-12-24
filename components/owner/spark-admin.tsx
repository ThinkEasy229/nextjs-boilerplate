"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import { Award, Check, Gift, Loader2, Target, Trophy, X } from "lucide-react"
import { toast } from "sonner"

import {
  awardPointsAction,
  createChallengeAction,
  createRewardAction,
  decideRedemptionAction,
  toggleChallengeAction,
  toggleRewardAction,
  type ActionState,
} from "@/app/owner/spark-admin-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import type { SparkAccount, SparkChallenge, SparkRedemption, SparkReward } from "@/lib/spark"

const INITIAL: ActionState = { ok: false, message: "" }

function useActionToast(state: ActionState) {
  const last = useRef(state)
  useEffect(() => {
    if (state !== last.current && state.message) {
      toast[state.ok ? "success" : "error"](state.message)
      last.current = state
    }
  }, [state])
}

function pointsFmt(n: number): string {
  return new Intl.NumberFormat().format(n)
}

export interface SparkAdminData {
  accounts: SparkAccount[]
  challenges: SparkChallenge[]
  rewards: SparkReward[]
  pendingRedemptions: SparkRedemption[]
  recentRedemptions: SparkRedemption[]
}

export function SparkAdmin({ data }: { data: SparkAdminData }) {
  const { accounts, challenges, rewards, pendingRedemptions, recentRedemptions } = data
  const totalOutstanding = accounts.reduce((s, a) => s + a.balance, 0)
  const totalAwarded = accounts.reduce((s, a) => s + a.lifetime_earned, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Team members" value={String(accounts.length)} />
        <Stat label="Points outstanding" value={pointsFmt(totalOutstanding)} accent />
        <Stat label="Lifetime awarded" value={pointsFmt(totalAwarded)} />
        <Stat label="Pending redemptions" value={String(pendingRedemptions.length)} />
      </div>

      <Tabs defaultValue="leaderboard" className="w-full">
        <div className="overflow-x-auto">
          <TabsList className="h-auto flex-nowrap p-1">
            <TabsTrigger value="leaderboard" className="gap-1.5 px-3 py-1.5">
              <Trophy className="size-4" aria-hidden="true" />
              Leaderboard
            </TabsTrigger>
            <TabsTrigger value="redemptions" className="gap-1.5 px-3 py-1.5">
              <Gift className="size-4" aria-hidden="true" />
              Redemptions
              {pendingRedemptions.length > 0 && (
                <Badge className="ml-1 h-5 px-1.5">{pendingRedemptions.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="challenges" className="gap-1.5 px-3 py-1.5">
              <Target className="size-4" aria-hidden="true" />
              Challenges
            </TabsTrigger>
            <TabsTrigger value="rewards" className="gap-1.5 px-3 py-1.5">
              <Gift className="size-4" aria-hidden="true" />
              Reward catalog
            </TabsTrigger>
            <TabsTrigger value="award" className="gap-1.5 px-3 py-1.5">
              <Award className="size-4" aria-hidden="true" />
              Award points
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="leaderboard" className="pt-6">
          <Leaderboard accounts={accounts} />
        </TabsContent>
        <TabsContent value="redemptions" className="pt-6">
          <Redemptions pending={pendingRedemptions} recent={recentRedemptions} />
        </TabsContent>
        <TabsContent value="challenges" className="pt-6">
          <Challenges challenges={challenges} />
        </TabsContent>
        <TabsContent value="rewards" className="pt-6">
          <Rewards rewards={rewards} />
        </TabsContent>
        <TabsContent value="award" className="pt-6">
          <AwardPoints accounts={accounts} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Leaderboard({ accounts }: { accounts: SparkAccount[] }) {
  const ranked = [...accounts].sort((a, b) => b.lifetime_earned - a.lifetime_earned)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Spark Points leaderboard</CardTitle>
      </CardHeader>
      <CardContent>
        {ranked.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No members yet. Points appear here once employees and drivers start earning.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">#</th>
                  <th className="py-2 pr-4 font-medium">Member</th>
                  <th className="py-2 pr-4 font-medium">Role</th>
                  <th className="py-2 pr-4 font-medium text-right">Balance</th>
                  <th className="py-2 pr-4 font-medium text-right">Lifetime</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((a, i) => (
                  <tr key={a.id} className="border-b border-border/60">
                    <td className="py-2 pr-4 tabular-nums text-muted-foreground">{i + 1}</td>
                    <td className="py-2 pr-4 font-medium text-foreground">{a.display_name ?? "Unknown"}</td>
                    <td className="py-2 pr-4">
                      <Badge variant="outline" className="capitalize">
                        {a.role}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 text-right tabular-nums font-semibold text-foreground">
                      {pointsFmt(a.balance)}
                    </td>
                    <td className="py-2 pr-4 text-right tabular-nums text-muted-foreground">
                      {pointsFmt(a.lifetime_earned)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Redemptions({ pending, recent }: { pending: SparkRedemption[]; recent: SparkRedemption[] }) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending redemptions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No redemptions waiting. You&apos;re all caught up.</p>
          ) : (
            pending.map((r) => <RedemptionRow key={r.id} redemption={r} decidable />)
          )}
        </CardContent>
      </Card>

      {recent.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent decisions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recent.map((r) => (
              <RedemptionRow key={r.id} redemption={r} />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function RedemptionRow({ redemption, decidable }: { redemption: SparkRedemption; decidable?: boolean }) {
  const [state, action] = useActionState(decideRedemptionAction, INITIAL)
  useActionToast(state)

  const statusColor =
    redemption.status === "denied"
      ? "text-destructive"
      : redemption.status === "requested"
        ? "text-accent"
        : "text-foreground"

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-foreground">{redemption.reward_title}</p>
        <p className="text-sm text-muted-foreground">
          {redemption.member_name ?? "Member"} · {pointsFmt(redemption.cost)} pts ·{" "}
          <span className={`capitalize ${statusColor}`}>{redemption.status}</span>
        </p>
      </div>
      {decidable && (
        <div className="flex flex-wrap gap-2">
          <DecideButton action={action} id={redemption.id} status="fulfilled" label="Fulfill" variant="default" />
          <DecideButton action={action} id={redemption.id} status="approved" label="Approve" variant="outline" />
          <DecideButton action={action} id={redemption.id} status="denied" label="Deny" variant="outline" />
        </div>
      )}
    </div>
  )
}

function DecideButton({
  action,
  id,
  status,
  label,
  variant,
}: {
  action: (fd: FormData) => void
  id: string
  status: string
  label: string
  variant: "default" | "outline"
}) {
  return (
    <form action={action}>
      <input type="hidden" name="redemption_id" value={id} />
      <input type="hidden" name="status" value={status} />
      <PendingButton size="sm" variant={variant}>
        {status === "denied" ? <X className="size-3.5" aria-hidden="true" /> : <Check className="size-3.5" aria-hidden="true" />}
        {label}
      </PendingButton>
    </form>
  )
}

function Challenges({ challenges }: { challenges: SparkChallenge[] }) {
  const [createState, createAction] = useActionState(createChallengeAction, INITIAL)
  useActionToast(createState)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">New challenge</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createAction} className="flex flex-col gap-3">
            <div>
              <Label htmlFor="ch-title">Title</Label>
              <Input id="ch-title" name="title" required placeholder="Book 5 consultations" />
            </div>
            <div>
              <Label htmlFor="ch-desc">Description</Label>
              <Textarea id="ch-desc" name="description" rows={2} placeholder="What must they do to earn it?" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label htmlFor="ch-points">Points</Label>
                <Input id="ch-points" name="points" type="number" min={1} required placeholder="250" />
              </div>
              <div>
                <Label htmlFor="ch-cadence">Cadence</Label>
                <select
                  id="ch-cadence"
                  name="cadence"
                  className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm"
                  defaultValue="one_time"
                >
                  <option value="one_time">One-time</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <Label htmlFor="ch-audience">Audience</Label>
                <select
                  id="ch-audience"
                  name="audience"
                  className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm"
                  defaultValue="all"
                >
                  <option value="all">Everyone</option>
                  <option value="employee">Employees</option>
                  <option value="driver">Drivers</option>
                </select>
              </div>
            </div>
            <PendingButton className="mt-1 w-full">Create challenge</PendingButton>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All challenges ({challenges.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {challenges.length === 0 ? (
            <p className="text-sm text-muted-foreground">No challenges yet.</p>
          ) : (
            challenges.map((c) => <ToggleRow key={c.id} kind="challenge" item={c} />)
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Rewards({ rewards }: { rewards: SparkReward[] }) {
  const [createState, createAction] = useActionState(createRewardAction, INITIAL)
  useActionToast(createState)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">New reward</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createAction} className="flex flex-col gap-3">
            <div>
              <Label htmlFor="rw-title">Title</Label>
              <Input id="rw-title" name="title" required placeholder="$25 Gift Card" />
            </div>
            <div>
              <Label htmlFor="rw-desc">Description</Label>
              <Textarea id="rw-desc" name="description" rows={2} placeholder="What the member gets." />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="rw-cost">Cost (points)</Label>
                <Input id="rw-cost" name="cost" type="number" min={1} required placeholder="500" />
              </div>
              <div>
                <Label htmlFor="rw-inv">Inventory</Label>
                <Input id="rw-inv" name="inventory" type="number" min={0} placeholder="Unlimited" />
              </div>
            </div>
            <PendingButton className="mt-1 w-full">Add reward</PendingButton>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Catalog ({rewards.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {rewards.length === 0 ? (
            <p className="text-sm text-muted-foreground">No rewards yet.</p>
          ) : (
            rewards.map((r) => <ToggleRow key={r.id} kind="reward" item={r} />)
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function ToggleRow({
  kind,
  item,
}: {
  kind: "challenge" | "reward"
  item: SparkChallenge | SparkReward
}) {
  const [state, action] = useActionState(kind === "challenge" ? toggleChallengeAction : toggleRewardAction, INITIAL)
  useActionToast(state)
  const isChallenge = kind === "challenge"
  const amount = isChallenge ? (item as SparkChallenge).points : (item as SparkReward).cost

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
        <p className="text-xs text-muted-foreground">
          {pointsFmt(amount)} pts{isChallenge ? ` · ${(item as SparkChallenge).audience}` : ""}
          {!item.is_active && " · inactive"}
        </p>
      </div>
      <form action={action}>
        <input type="hidden" name={isChallenge ? "challenge_id" : "reward_id"} value={item.id} />
        <input type="hidden" name="is_active" value={item.is_active ? "false" : "true"} />
        <PendingButton size="sm" variant="outline">
          {item.is_active ? "Pause" : "Activate"}
        </PendingButton>
      </form>
    </div>
  )
}

function AwardPoints({ accounts }: { accounts: SparkAccount[] }) {
  const [state, action] = useActionState(awardPointsAction, INITIAL)
  useActionToast(state)
  const formRef = useRef<HTMLFormElement>(null)
  const [selected, setSelected] = useState("")

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset()
      setSelected("")
    }
  }, [state])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Award or adjust points</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="flex flex-col gap-3">
          <div>
            <Label htmlFor="aw-member">Team member</Label>
            <select
              id="aw-member"
              name="clerk_user_id"
              required
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm"
            >
              <option value="" disabled>
                Select a member…
              </option>
              {accounts.map((a) => (
                <option key={a.id} value={a.clerk_user_id}>
                  {a.display_name ?? a.clerk_user_id} ({pointsFmt(a.balance)} pts)
                </option>
              ))}
            </select>
            {accounts.length === 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Members appear here after they first open their portal.
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="aw-amount">Points (use negative to deduct)</Label>
              <Input id="aw-amount" name="amount" type="number" required placeholder="100" />
            </div>
            <div>
              <Label htmlFor="aw-reason">Reason</Label>
              <Input id="aw-reason" name="reason" placeholder="Great client save" />
            </div>
          </div>
          <PendingButton className="mt-1 w-full">Apply points</PendingButton>
        </form>
      </CardContent>
    </Card>
  )
}

function PendingButton({
  children,
  className,
  size,
  variant = "default",
}: {
  children: React.ReactNode
  className?: string
  size?: "sm" | "default"
  variant?: "default" | "outline"
}) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className={className} size={size} variant={variant}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </Button>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <Card className={accent ? "border-accent/40 bg-accent/5" : undefined}>
      <CardContent className="py-4">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="mt-1 text-xl font-semibold text-foreground text-balance">{value}</div>
      </CardContent>
    </Card>
  )
}
