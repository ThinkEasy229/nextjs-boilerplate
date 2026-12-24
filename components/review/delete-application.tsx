"use client"

import { useActionState, useEffect, useRef } from "react"
import { Loader2, Trash2 } from "lucide-react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"

import { deleteApplicationAction, type ActionState } from "@/app/actions"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

const INITIAL: ActionState = { ok: false, message: "" }

/**
 * Staff control to permanently delete an application — used to clear a
 * submission filed for the wrong position so the applicant can re-apply.
 * `redirectTo` is used after a successful delete (e.g. back to the review list).
 */
export function DeleteApplication({
  applicationId,
  applicantName,
  redirectTo,
}: {
  applicationId: string
  applicantName?: string | null
  redirectTo?: string
}) {
  const [state, formAction] = useActionState(deleteApplicationAction, INITIAL)
  const last = useRef(state)

  // On success the action redirects server-side, so only failures return here.
  useEffect(() => {
    if (state !== last.current && state.message && !state.ok) {
      toast.error(state.message)
      last.current = state
    }
  }, [state])

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="outline" size="sm" nativeButton={false}>
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this application?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            This permanently removes {applicantName?.trim() ? `${applicantName}'s` : "this"} application, its uploaded
            documents, and its history. Use this to clear a submission filed for the wrong position so the applicant
            can start fresh. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <form action={formAction}>
            <input type="hidden" name="application_id" value={applicationId} />
            {redirectTo && <input type="hidden" name="redirect_to" value={redirectTo} />}
            <SubmitButton />
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <AlertDialogAction type="submit" disabled={pending}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      Delete application
    </AlertDialogAction>
  )
}
