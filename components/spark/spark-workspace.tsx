"use client"

import { useActionState, useEffect, useRef } from "react"
import { useFormStatus } from "react-dom"
import {
  CalendarClock,
  Check,
  Gift,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from "lucide-react"
import { toast } from "sonner"

import {
  claimChallengeAction,
  createTaskAction,
  deleteTaskAction,
  requestRedemptionAction,
  toggleTaskAction,
  type ActionState,
} from "@/app/spark-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import type {
  MemberSparkSummary,
  MemberTask,
  SparkChallenge,
  SparkRedemption,
  SparkReward,
  SparkTransaction,
} from "@/lib/spark"

const INITIAL: ActionState = { ok: false, message: "" }

/** Fires a toast whenever a server action returns a fresh result. */
function useActionToast(state: ActionState) {
  const last = useRef(state)
  useEffect(() => {
    if (state !== last.current && state.message) {
      toast[state.ok ? "success" : "error"](state.message)
      last.current = state
    }
  }, [state])
}

function cadenceWindowMs(cadence: string): number {
  if (cadence === "weekly") return 7 * 24 * 60 * 60 * 1000
  if (cadence === "monthly") return 30 * 24 * 60 * 60 * 1000
  return Number.POSITIVE_INFINITY // one_time
}

function formatDate(iso: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

const CADENCE_LABEL: Record<string, string> = {
  one_time: "One-time",
  weekly: "Weekly",
  monthly: "Monthly",
}

export function SparkWorkspace({ summary }: { summary: MemberSparkSummary }) {
  const { account, challenges, claimed, rewards, redemptions, transactions, tasks, rank, totalMembers } = summary
  const openTasks = tasks.filter((t) => !t.is_done).length

  return (
    <section aria-labelledby="spark-heading" className="flex flex-col gap-6">
      <PointsHeader
        balance={account.balance}
        lifetime={account.lifetime_earned}
        rank={rank}
        totalMembers={totalMembers}
      />

      <Tabs defaultValue="tasks" className="w-full">
        <div className="overflow-x-auto">
          <TabsList className="h-auto flex-nowrap p-1">
            <TabsTrigger value="tasks" className="gap-1.5 px-3 py-1.5">
              <CalendarClock className="size-4" aria-hidden="true" />
              Daily plan{openTasks > 0 ? ` (${openTasks})` : ""}
            </TabsTrigger>
            <TabsTrigger value="challenges" className="gap-1.5 px-3 py-1.5">
              <Target className="size-4" aria-hidden="true" />
              Challenges
            </TabsTrigger>
            <TabsTrigger value="rewards" className="gap-1.5 px-3 py-1.5">
              <Gift className="size-4" aria-hidden="true" />
              Rewards
            </TabsTrigger>
            <TabsTrigger value="activity" className="gap-1.5 px-3 py-1.5">
              <Sparkles className="size-4" aria-hidden="true" />
              Activity
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="tasks" className="pt-6">
          <TasksPanel tasks={tasks} />
        </TabsContent>

        <TabsContent value="challenges" className="pt-6">
          <ChallengesPanel challenges={challenges} claimed={claimed} />
        </TabsContent>

        <TabsContent value="rewards" className="pt-6">
          <RewardsPanel rewards={rewards} balance={account.balance} redemptions={redemptions} />
        </TabsContent>

        <TabsContent value="activity" className="pt-6">
          <ActivityPanel transactions={transactions} />
        </TabsContent>
      </Tabs>
    </section>
  )
}

/* ------------------------------ Points header ----------------------------- */

function PointsHeader({
  balance,
  lifetime,
  rank,
  totalMembers,
}: {
  balance: number
  lifetime: number
  rank: number
  totalMembers: number
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-accent/40 bg-gradient-to-br from-accent/15 via-accent/5 to-transparent">
      <div className="flex flex-wrap items-end justify-between gap-6 p-6">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Sparkles className="size-4" aria-hidden="true" />
            Spark Points
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-5xl font-bold tabular-nums tracking-tight text-foreground">
              {balance.toLocaleString()}
            </span>
            <span className="text-sm text-muted-foreground">points available</span>
          </div>
        </div>
        <dl className="flex gap-6">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Lifetime earned</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-lg font-semibold tabular-nums text-foreground">
              <Trophy className="size-4 text-accent" aria-hidden="true" />
              {lifetime.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Leaderboard</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">
              #{rank}
              <span className="text-sm font-normal text-muted-foreground"> / {totalMembers}</span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

/* -------------------------------- Tasks ----------------------------------- */

const PRIORITY_STYLES: Record<string, string> = {
  high: "border-destructive/40 bg-destructive/10 text-destructive",
  normal: "border-border bg-muted text-muted-foreground",
  low: "border-border bg-muted/60 text-muted-foreground",
}

function TasksPanel({ tasks }: { tasks: MemberTask[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <NewTaskForm />
      <div className="flex flex-col gap-3">
        {tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
            <p className="text-sm font-medium text-foreground">Your day is clear</p>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Add the tasks and goals you want to hit today. Staying on top of your plan keeps you eligible for streak
              challenges.
            </p>
          </div>
        ) : (
          tasks.map((task) => <TaskRow key={task.id} task={task} />)
        )}
      </div>
    </div>
  )
}

function NewTaskForm() {
  const [state, action] = useActionState(createTaskAction, INITIAL)
  const formRef = useRef<HTMLFormElement>(null)
  const last = useRef(state)
  useEffect(() => {
    if (state !== last.current && state.message) {
      toast[state.ok ? "success" : "error"](state.message)
      if (state.ok) formRef.current?.reset()
      last.current = state
    }
  }, [state])

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="text-base">Add to today&apos;s plan</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="task-title">Task</Label>
            <Input id="task-title" name="title" placeholder="e.g. Call 20 new leads" required maxLength={200} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="task-priority">Priority</Label>
              <select
                id="task-priority"
                name="priority"
                defaultValue="normal"
                className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="task-due">Due</Label>
              <Input id="task-due" name="due_date" type="date" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="task-notes">Notes (optional)</Label>
            <Textarea id="task-notes" name="notes" rows={2} placeholder="Any details to remember." maxLength={500} />
          </div>
          <AddButton />
        </form>
      </CardContent>
    </Card>
  )
}

function AddButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="w-fit">
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
      Add task
    </Button>
  )
}

function TaskRow({ task }: { task: MemberTask }) {
  const overdue =
    !task.is_done && task.due_date != null && new Date(task.due_date).getTime() < new Date().setHours(0, 0, 0, 0)

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-3 transition-colors ${
        task.is_done ? "border-border/60 bg-muted/30" : "border-border bg-card"
      }`}
    >
      <ToggleTaskButton taskId={task.id} done={task.is_done} />
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-medium text-pretty ${
            task.is_done ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {task.title}
        </p>
        {task.notes && <p className="mt-0.5 text-xs text-muted-foreground text-pretty">{task.notes}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={`text-[10px] capitalize ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
          </Badge>
          {task.due_date && (
            <span className={`text-xs ${overdue ? "font-medium text-destructive" : "text-muted-foreground"}`}>
              {overdue ? "Overdue · " : "Due "}
              {formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>
      <DeleteTaskButton taskId={task.id} />
    </div>
  )
}

function ToggleTaskButton({ taskId, done }: { taskId: string; done: boolean }) {
  const [state, action] = useActionState(toggleTaskAction, INITIAL)
  useActionToast(state)
  return (
    <form action={action}>
      <input type="hidden" name="task_id" value={taskId} />
      <input type="hidden" name="done" value={done ? "false" : "true"} />
      <ToggleSubmit done={done} />
    </form>
  )
}

function ToggleSubmit({ done }: { done: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={done ? "Mark task as not done" : "Mark task as done"}
      className={`mt-0.5 grid size-5 place-items-center rounded-full border transition-colors ${
        done
          ? "border-accent bg-accent text-accent-foreground"
          : "border-muted-foreground/40 text-transparent hover:border-accent"
      }`}
    >
      {pending ? (
        <Loader2 className="size-3 animate-spin text-muted-foreground" />
      ) : (
        <Check className="size-3" aria-hidden="true" />
      )}
    </button>
  )
}

function DeleteTaskButton({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(deleteTaskAction, INITIAL)
  useActionToast(state)
  return (
    <form action={action}>
      <input type="hidden" name="task_id" value={taskId} />
      <DeleteSubmit />
    </form>
  )
}

function DeleteSubmit() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label="Delete task"
      className="mt-0.5 text-muted-foreground/60 transition-colors hover:text-destructive"
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" aria-hidden="true" />}
    </button>
  )
}

/* ------------------------------ Challenges -------------------------------- */

function ChallengesPanel({
  challenges,
  claimed,
}: {
  challenges: SparkChallenge[]
  claimed: Record<string, string>
}) {
  if (challenges.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
        <p className="text-sm font-medium text-foreground">No active challenges right now</p>
        <p className="mt-1 text-sm text-muted-foreground">Check back soon — new goal games are added regularly.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {challenges.map((challenge) => {
        const lastClaim = claimed[challenge.id]
        const locked =
          !!lastClaim && Date.now() - new Date(lastClaim).getTime() < cadenceWindowMs(challenge.cadence)
        return <ChallengeCard key={challenge.id} challenge={challenge} locked={locked} />
      })}
    </div>
  )
}

function ChallengeCard({ challenge, locked }: { challenge: SparkChallenge; locked: boolean }) {
  return (
    <Card className="flex flex-col">
      <CardContent className="flex flex-1 flex-col gap-3 py-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold text-foreground text-pretty">{challenge.title}</h3>
          <Badge className="shrink-0 bg-accent/15 text-accent hover:bg-accent/15">+{challenge.points}</Badge>
        </div>
        {challenge.description && (
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{challenge.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {CADENCE_LABEL[challenge.cadence] ?? challenge.cadence}
          </span>
          <ClaimButton challengeId={challenge.id} locked={locked} cadence={challenge.cadence} />
        </div>
      </CardContent>
    </Card>
  )
}

function ClaimButton({
  challengeId,
  locked,
  cadence,
}: {
  challengeId: string
  locked: boolean
  cadence: string
}) {
  const [state, action] = useActionState(claimChallengeAction, INITIAL)
  useActionToast(state)

  if (locked) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
        <Check className="size-3.5" aria-hidden="true" />
        {cadence === "one_time" ? "Completed" : "Claimed"}
      </span>
    )
  }

  return (
    <form action={action}>
      <input type="hidden" name="challenge_id" value={challengeId} />
      <ClaimSubmit />
    </form>
  )
}

function ClaimSubmit() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="sm" variant="outline" disabled={pending}>
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      Mark complete
    </Button>
  )
}

/* -------------------------------- Rewards --------------------------------- */

const REDEMPTION_STYLES: Record<string, string> = {
  requested: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  approved: "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  fulfilled: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  denied: "border-border bg-muted text-muted-foreground",
}

function RewardsPanel({
  rewards,
  balance,
  redemptions,
}: {
  rewards: SparkReward[]
  balance: number
  redemptions: SparkRedemption[]
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rewards.length === 0 ? (
          <p className="text-sm text-muted-foreground">No rewards in the catalog yet.</p>
        ) : (
          rewards.map((reward) => (
            <RewardCard key={reward.id} reward={reward} balance={balance} />
          ))
        )}
      </div>

      {redemptions.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Your redemptions</h3>
          <div className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
            {redemptions.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 bg-card px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{r.reward_title}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.cost.toLocaleString()} pts · {formatDate(r.created_at)}
                    {r.note ? ` · ${r.note}` : ""}
                  </p>
                </div>
                <Badge variant="outline" className={`shrink-0 capitalize ${REDEMPTION_STYLES[r.status]}`}>
                  {r.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RewardCard({ reward, balance }: { reward: SparkReward; balance: number }) {
  const outOfStock = reward.inventory !== null && reward.inventory <= 0
  const affordable = balance >= reward.cost
  const disabled = outOfStock || !affordable

  return (
    <Card className="flex flex-col">
      <CardContent className="flex flex-1 flex-col gap-3 py-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold text-foreground text-pretty">{reward.title}</h3>
          <Badge variant="outline" className="shrink-0 tabular-nums">
            {reward.cost.toLocaleString()} pts
          </Badge>
        </div>
        {reward.description && (
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{reward.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="text-xs text-muted-foreground">
            {reward.inventory === null ? "Unlimited" : outOfStock ? "Out of stock" : `${reward.inventory} left`}
          </span>
          <RedeemButton rewardId={reward.id} disabled={disabled} affordable={affordable} outOfStock={outOfStock} />
        </div>
      </CardContent>
    </Card>
  )
}

function RedeemButton({
  rewardId,
  disabled,
  affordable,
  outOfStock,
}: {
  rewardId: string
  disabled: boolean
  affordable: boolean
  outOfStock: boolean
}) {
  const [state, action] = useActionState(requestRedemptionAction, INITIAL)
  useActionToast(state)

  if (disabled) {
    return (
      <span className="text-xs font-medium text-muted-foreground">
        {outOfStock ? "Unavailable" : !affordable ? "Not enough points" : ""}
      </span>
    )
  }

  return (
    <form action={action}>
      <input type="hidden" name="reward_id" value={rewardId} />
      <RedeemSubmit />
    </form>
  )
}

function RedeemSubmit() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Gift className="size-3.5" />}
      Redeem
    </Button>
  )
}

/* -------------------------------- Activity -------------------------------- */

function ActivityPanel({ transactions }: { transactions: SparkTransaction[] }) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
        <p className="text-sm font-medium text-foreground">No points activity yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete a challenge or a streak to start earning Spark Points.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
      {transactions.map((tx) => (
        <div key={tx.id} className="flex items-center justify-between gap-3 bg-card px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{tx.reason ?? tx.kind}</p>
            <p className="text-xs capitalize text-muted-foreground">
              {tx.kind} · {formatDate(tx.created_at)}
            </p>
          </div>
          <span
            className={`shrink-0 text-sm font-semibold tabular-nums ${
              tx.delta >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"
            }`}
          >
            {tx.delta >= 0 ? "+" : ""}
            {tx.delta.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  )
}
