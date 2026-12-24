"use client"

import { useActionState, useEffect, useRef } from "react"
import { useFormStatus } from "react-dom"
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { syncBambooHRAction, type ActionState } from "@/app/actions"
import { Button } from "@/components/ui/button"

const INITIAL: ActionState = { ok: false, message: "" }

function SyncButton({ retry }: { retry: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="sm" variant={retry ? "outline" : "default"} disabled={pending}>
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : retry ? (
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
      ) : (
        <UserPlus className="h-4 w-4" aria-hidden="true" />
      )}
      {retry ? "Retry" : "Add to directory"}
    </Button>
  )
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
}

/**
 * HR-only onboarding panel. Creates an in-house employee record from the
 * approved application and shows the durable state (created / failed / not yet
 * created) with a retry-safe action. Only onboarding-safe details are used.
 */
export function OnboardingSyncPanel({
  applicationId,
  employeeId,
  syncedAt,
  syncError,
}: {
  applicationId: string
  employeeId: string | null
  syncedAt: string | null
  syncError: string | null
}) {
  const [state, action] = useActionState(syncBambooHRAction, INITIAL)
  const last = useRef(state)

  useEffect(() => {
    if (state !== last.current && state.message) {
      toast[state.ok ? "success" : "error"](state.message)
      last.current = state
    }
  }, [state])

  const synced = Boolean(employeeId)
  const syncedOn = formatDate(syncedAt)

  return (
    <div className="flex flex-col gap-4">
      {synced ? (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-secondary p-3">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-medium text-foreground">Added to the employee directory</p>
            <p className="text-muted-foreground">
              Onboarding started{syncedOn ? ` · ${syncedOn}` : ""}
            </p>
          </div>
        </div>
      ) : syncError ? (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-medium text-foreground">Last attempt failed</p>
            <p className="text-muted-foreground text-pretty">{syncError}</p>
            <p className="mt-1 text-muted-foreground">Retrying is safe — no duplicate record is created.</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-pretty">
          Add this approved ambassador to your employee directory to start onboarding. Only legal name,
          email, phone, home market, the Brand Ambassador role, and a start-date placeholder are used —
          never documents or verification materials.
        </p>
      )}

      {!synced && (
        <form action={action}>
          <input type="hidden" name="application_id" value={applicationId} />
          <SyncButton retry={Boolean(syncError)} />
        </form>
      )}
    </div>
  )
}
