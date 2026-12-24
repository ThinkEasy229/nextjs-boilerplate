"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { updateStatusAction, type ActionState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/types"

const INITIAL: ActionState = { ok: false, message: "" }

// Draft is applicant-only; staff choose from the review states.
const REVIEW_STATUSES: ApplicationStatus[] = APPLICATION_STATUSES.filter((s) => s !== "draft")

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      Update status
    </Button>
  )
}

export function StatusForm({
  applicationId,
  currentStatus,
}: {
  applicationId: string
  currentStatus: ApplicationStatus
}) {
  const [state, action] = useActionState(updateStatusAction, INITIAL)
  const [status, setStatus] = useState<ApplicationStatus>(
    currentStatus === "draft" ? "under_review" : currentStatus,
  )
  const last = useRef(state)

  useEffect(() => {
    if (state !== last.current && state.message) {
      toast[state.ok ? "success" : "error"](state.message)
      last.current = state
    }
  }, [state])

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="application_id" value={applicationId} />
      <input type="hidden" name="status" value={status} />
      <div className="grid gap-2">
        <Label>Decision</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as ApplicationStatus)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REVIEW_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="note">Note (visible to the applicant on status changes)</Label>
        <Textarea id="note" name="note" rows={3} placeholder="Add context for this decision." />
      </div>
      <div>
        <SaveButton />
      </div>
    </form>
  )
}
