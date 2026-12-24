"use client"

import { useActionState, type ReactNode } from "react"
import { useFormStatus } from "react-dom"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ActionState } from "@/app/admin/applications/actions"

export function ActionForm({
  action,
  children,
  className,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  children: ReactNode
  className?: string
}) {
  const [state, formAction] = useActionState(action, null)
  return (
    <form action={formAction} className={cn("flex flex-col gap-4", className)}>
      {children}
      {state ? (
        <p role="status" className={cn("text-sm font-medium", state.ok ? "text-accent" : "text-destructive")}>
          {state.message}
        </p>
      ) : null}
    </form>
  )
}

export function SubmitButton({ children, variant = "primary" }: { children: ReactNode; variant?: "primary" | "outline" }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-opacity disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        variant === "primary" ? "bg-accent text-accent-foreground hover:opacity-90" : "border border-input text-foreground hover:bg-muted",
      )}
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  )
}

export const adminInput =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}
