"use client"

import { Check, ListChecks, Loader2, Plus, Trash2 } from "lucide-react"
import { useMemo, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { addOnboardingTaskAction, deleteOnboardingTaskAction, toggleOnboardingTaskAction } from "@/app/hr-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { groupTasksByHire, type OnboardingTask } from "@/lib/hr-shared"

export function OnboardingPanel({ tasks }: { tasks: OnboardingTask[] }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [isAdding, startAdd] = useTransition()
  const groups = useMemo(() => groupTasksByHire(tasks), [tasks])
  const existingHires = useMemo(() => Array.from(new Set(tasks.map((t) => t.hire_name))), [tasks])

  function onSubmit(formData: FormData) {
    startAdd(async () => {
      const res = await addOnboardingTaskAction(formData)
      if (res.ok) {
        toast.success(res.message)
        formRef.current?.reset()
      } else {
        toast.error(res.message)
      }
    })
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-5">
        <h2 className="text-sm font-semibold text-foreground">New-hire onboarding</h2>
        {groups.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
            <ListChecks className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium text-foreground">No onboarding checklists yet</p>
            <p className="max-w-sm text-sm text-muted-foreground text-pretty">
              Add tasks for a new hire and track them to completion.
            </p>
          </div>
        ) : (
          groups.map((group) => <HireChecklist key={group.hire} hire={group.hire} tasks={group.tasks} />)
        )}
      </div>

      <Card className="h-fit lg:sticky lg:top-6">
        <CardContent className="py-5">
          <h3 className="text-sm font-semibold text-foreground">Add onboarding task</h3>
          <form ref={formRef} action={onSubmit} className="mt-4 flex flex-col gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="task-hire">New hire</Label>
              <Input id="task-hire" name="hire_name" list="hire-names" placeholder="Jordan Lee" required />
              <datalist id="hire-names">
                {existingHires.map((h) => (
                  <option key={h} value={h} />
                ))}
              </datalist>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="task-title">Task</Label>
              <Input id="task-title" name="title" placeholder="Sign offer letter" required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="task-desc">Notes (optional)</Label>
              <Textarea id="task-desc" name="description" rows={2} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="task-due">Due date (optional)</Label>
              <Input id="task-due" name="due_date" type="date" />
            </div>
            <Button type="submit" disabled={isAdding}>
              {isAdding ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              Add task
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function HireChecklist({ hire, tasks }: { hire: string; tasks: OnboardingTask[] }) {
  const done = tasks.filter((t) => t.is_complete).length
  const pct = Math.round((done / tasks.length) * 100)

  return (
    <Card>
      <CardContent className="py-5">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-medium text-foreground">{hire}</h3>
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {done}/{tasks.length} done
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-4 flex flex-col gap-1">
          {tasks.map((t) => (
            <TaskItem key={t.id} task={t} />
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function TaskItem({ task }: { task: OnboardingTask }) {
  const [isToggling, startToggle] = useTransition()
  const [isDeleting, startDelete] = useTransition()
  const [complete, setComplete] = useState(task.is_complete)

  function toggle() {
    const next = !complete
    setComplete(next)
    startToggle(async () => {
      const res = await toggleOnboardingTaskAction(task.id, next)
      if (!res.ok) {
        setComplete(!next)
        toast.error(res.message)
      }
    })
  }

  function remove() {
    startDelete(async () => {
      const res = await deleteOnboardingTaskAction(task.id)
      if (!res.ok) toast.error(res.message)
    })
  }

  return (
    <li className="group flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-secondary/50">
      <button
        type="button"
        onClick={toggle}
        disabled={isToggling}
        aria-pressed={complete}
        aria-label={complete ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors ${
          complete ? "border-accent bg-accent text-accent-foreground" : "border-input hover:border-accent"
        }`}
      >
        {complete && <Check className="size-3.5" aria-hidden="true" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`text-sm ${complete ? "text-muted-foreground line-through" : "text-foreground"}`}>
          {task.title}
        </p>
        {task.description && <p className="text-xs text-muted-foreground text-pretty">{task.description}</p>}
        {task.due_date && (
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Due {new Date(task.due_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={remove}
        disabled={isDeleting}
        aria-label={`Delete task "${task.title}"`}
        className="shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
      >
        {isDeleting ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 className="size-4" aria-hidden="true" />
        )}
      </button>
    </li>
  )
}
