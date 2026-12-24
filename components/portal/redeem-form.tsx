"use client"

import { Loader2 } from "lucide-react"
import { useActionState, useEffect } from "react"
import { toast } from "sonner"

import { redeemLoginKeyAction, type KeyActionState } from "@/app/login-key-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function RedeemForm() {
  const [state, formAction, pending] = useActionState<KeyActionState | null, FormData>(redeemLoginKeyAction, null)

  useEffect(() => {
    if (state?.ok) toast.success(state.message)
    else if (state && !state.ok) toast.error(state.message)
  }, [state])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="code">Login key</Label>
        <Input
          id="code"
          name="code"
          placeholder="TEA-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          className="font-mono tracking-wide"
          required
        />
        <p className="text-xs text-muted-foreground">
          Enter the key your HR team shared with you. It can only be used once.
        </p>
      </div>

      <Button type="submit" disabled={pending} className="gap-2">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        Set up my portal
      </Button>

      {state?.ok && (
        <p className="rounded-md border border-accent/40 bg-accent/5 p-3 text-sm text-foreground">{state.message}</p>
      )}
    </form>
  )
}
