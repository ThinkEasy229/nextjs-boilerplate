"use server"

import { revalidatePath } from "next/cache"

import { authorize } from "@/lib/auth"
import { EMPLOYEE_ROLES, type Role } from "@/lib/roles"
import {
  claimChallenge,
  createTask,
  deleteTask,
  requestRedemption,
  setTaskDone,
  type TaskPriority,
} from "@/lib/spark"

export type ActionState = { ok: boolean; message: string }

/** Everyone with a workspace: drivers + all internal staff. Applicants/clients excluded. */
const MEMBER_ROLES: Role[] = ["driver", ...EMPLOYEE_ROLES]

function str(v: FormDataEntryValue | null): string | null {
  if (typeof v !== "string") return null
  const t = v.trim()
  return t === "" ? null : t
}

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Please try again."
}

function revalidateWorkspaces() {
  revalidatePath("/portal")
  revalidatePath("/driver")
  revalidatePath("/owner")
}

export async function claimChallengeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(MEMBER_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const challengeId = str(formData.get("challenge_id"))
  if (!challengeId) return { ok: false, message: "Missing challenge." }

  try {
    const balance = await claimChallenge(auth.user, challengeId)
    revalidateWorkspaces()
    return { ok: true, message: `Nice work! Points added. New balance: ${balance}.` }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function requestRedemptionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(MEMBER_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const rewardId = str(formData.get("reward_id"))
  if (!rewardId) return { ok: false, message: "Missing reward." }

  try {
    await requestRedemption(auth.user, rewardId)
    revalidateWorkspaces()
    return { ok: true, message: "Reward requested! The owner will review and fulfill it." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function createTaskAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(MEMBER_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const title = str(formData.get("title"))
  if (!title) return { ok: false, message: "Add a task title." }

  const priorityRaw = str(formData.get("priority")) ?? "normal"
  const priority: TaskPriority = ["low", "normal", "high"].includes(priorityRaw)
    ? (priorityRaw as TaskPriority)
    : "normal"

  try {
    await createTask({
      clerkUserId: auth.user.userId,
      title,
      notes: str(formData.get("notes")),
      dueDate: str(formData.get("due_date")),
      priority,
    })
    revalidateWorkspaces()
    return { ok: true, message: "Task added." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function toggleTaskAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(MEMBER_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const taskId = str(formData.get("task_id"))
  const done = formData.get("done") === "true"
  if (!taskId) return { ok: false, message: "Missing task." }

  try {
    await setTaskDone(auth.user.userId, taskId, done)
    revalidateWorkspaces()
    return { ok: true, message: done ? "Task completed." : "Task reopened." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

export async function deleteTaskAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await authorize(MEMBER_ROLES)
  if (!auth.ok) return { ok: false, message: auth.error }

  const taskId = str(formData.get("task_id"))
  if (!taskId) return { ok: false, message: "Missing task." }

  try {
    await deleteTask(auth.user.userId, taskId)
    revalidateWorkspaces()
    return { ok: true, message: "Task removed." }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}
