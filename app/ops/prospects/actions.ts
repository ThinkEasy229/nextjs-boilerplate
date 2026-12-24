"use server"

import { revalidatePath } from "next/cache"

import { authorize } from "@/lib/auth"
import { PROSPECT_STATUSES, upsertProspectState } from "@/lib/prospect-pipeline-data"

export type SaveProspectResult = { ok: true } | { ok: false; error: string }

/**
 * Save pipeline state (status / notes) for a single prospect.
 * Gated to recruiter + HR (Owner always allowed via authorize()).
 */
export async function saveProspectState(input: {
  prospect_id: string
  status: string
  notes: string
}): Promise<SaveProspectResult> {
  const auth = await authorize(["recruiter", "hr_admin"])
  if (!auth.ok) return { ok: false, error: auth.error }

  const status = input.status
  if (!(PROSPECT_STATUSES as readonly string[]).includes(status)) {
    return { ok: false, error: "Invalid status." }
  }

  // Trim + cap notes to keep the field sane.
  const notes = input.notes.trim().slice(0, 2000)

  try {
    await upsertProspectState({
      prospect_id: input.prospect_id,
      status,
      notes: notes.length > 0 ? notes : null,
      updated_by: auth.user.email ?? auth.user.userId,
    })
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save." }
  }

  revalidatePath("/ops/prospects")
  return { ok: true }
}
