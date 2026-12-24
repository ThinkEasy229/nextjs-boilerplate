"use client"

import { useActionState, useEffect, useRef } from "react"
import { RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { resetMyApplicationAction, type ActionState } from "@/app/actions"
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
 * Lets an applicant delete their current application and start a fresh one —
 * the escape hatch for someone who applied for the wrong position. Guarded by a
 * confirmation dialog since it permanently removes their submission and files.
 */
export function ResetApplication({ currentPosition }: { currentPosition?: string | null }) {
  const [state, formAction] = useActionState(resetMyApplicationAction, INITIAL)
  const last = useRef(state)

  // On success the action redirects to a fresh /apply, so only failures ever
  // return here — surface those as an error toast.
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
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Wrong position? Start over
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Start a new application?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            This permanently deletes your current
            {currentPosition ? ` ${currentPosition}` : ""} application, including any uploaded documents and its
            status history. You&apos;ll be taken to a fresh application where you can choose the correct position.
            This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep my application</AlertDialogCancel>
          <form action={formAction}>
            <AlertDialogAction type="submit">Delete and start over</AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
