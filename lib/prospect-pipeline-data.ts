import "server-only"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import {
  PROSPECTS,
  PROSPECT_STATUSES,
  prospectsByPriority,
  type PipelineProspect,
  type ProspectStatus,
} from "@/lib/prospects"

// Re-export the client-safe pipeline types/values so existing server-side
// importers (server actions) keep working from this module too.
export {
  PROSPECT_STATUSES,
  PROSPECT_STATUS_LABELS,
  type PipelineProspect,
  type ProspectStatus,
} from "@/lib/prospects"

const TABLE = "sales_prospects"

/** Mutable pipeline state stored in the DB, keyed by the catalog prospect id. */
export interface ProspectState {
  prospect_id: string
  status: ProspectStatus
  notes: string | null
  assigned_to: string | null
  updated_by: string | null
  updated_at: string | null
}

function isStatus(value: string): value is ProspectStatus {
  return (PROSPECT_STATUSES as readonly string[]).includes(value)
}

/** Load all pipeline state rows, keyed by prospect_id. */
async function loadStateMap(): Promise<Map<string, ProspectState>> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from(TABLE)
    .select("prospect_id, status, notes, assigned_to, updated_by, updated_at")

  if (error) throw new Error(`Failed to load prospect pipeline: ${error.message}`)

  const map = new Map<string, ProspectState>()
  for (const row of data ?? []) {
    map.set(row.prospect_id as string, row as ProspectState)
  }
  return map
}

/**
 * Merge the code catalog with DB pipeline state, highest-fit first.
 * Prospects with no DB row default to "new" with no notes.
 */
export async function listPipelineProspects(): Promise<PipelineProspect[]> {
  const stateMap = await loadStateMap()
  return prospectsByPriority().map((p) => {
    const state = stateMap.get(p.id)
    return {
      ...p,
      status: state?.status ?? "new",
      notes: state?.notes ?? null,
      assigned_to: state?.assigned_to ?? null,
      updated_at: state?.updated_at ?? null,
    }
  })
}

const VALID_IDS = new Set(PROSPECTS.map((p) => p.id))

/**
 * Upsert pipeline state for a single prospect. Only known catalog ids are
 * accepted so the table can't be polluted with arbitrary keys.
 */
export async function upsertProspectState(input: {
  prospect_id: string
  status: string
  notes?: string | null
  assigned_to?: string | null
  updated_by?: string | null
}): Promise<void> {
  if (!VALID_IDS.has(input.prospect_id)) {
    throw new Error("Unknown prospect")
  }
  if (!isStatus(input.status)) {
    throw new Error("Invalid status")
  }

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from(TABLE).upsert(
    {
      prospect_id: input.prospect_id,
      status: input.status,
      notes: input.notes ?? null,
      assigned_to: input.assigned_to ?? null,
      updated_by: input.updated_by ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "prospect_id" },
  )

  if (error) throw new Error(`Failed to save prospect: ${error.message}`)
}
