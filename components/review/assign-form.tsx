"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { assignRecruiterAction, type ActionState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { StaffMember } from "@/lib/staff"

const INITIAL: ActionState = { ok: false, message: "" }
const UNASSIGNED = "__unassigned__"

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="outline" disabled={pending}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      Save assignment
    </Button>
  )
}

export function AssignForm({
  applicationId,
  recruiters,
  currentRecruiterId,
}: {
  applicationId: string
  recruiters: StaffMember[]
  currentRecruiterId: string | null
}) {
  const [state, action] = useActionState(assignRecruiterAction, INITIAL)
  const [value, setValue] = useState(currentRecruiterId ?? UNASSIGNED)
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
      <input type="hidden" name="recruiter_id" value={value === UNASSIGNED ? "" : value} />
      <div className="grid gap-2">
        <Label>Assigned recruiter</Label>
        <Select value={value} onValueChange={(v) => setValue(v ?? UNASSIGNED)}>
          <SelectTrigger>
            <SelectValue placeholder="Unassigned" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
            {recruiters.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
                {r.email ? ` (${r.email})` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {recruiters.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No recruiters found. Set a user&apos;s role to “recruiter” in Clerk to enable assignment.
          </p>
        )}
      </div>
      <div>
        <SaveButton />
      </div>
    </form>
  )
}
