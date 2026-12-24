"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import { Loader2, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { updateUserRoleAction, type RoleActionState } from "@/app/hr/role-actions"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ROLE_LABELS, ROLES, type Role } from "@/lib/roles"
import type { DirectoryUser } from "@/lib/staff"

const INITIAL: RoleActionState = { ok: false, message: "" }

function SaveButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="sm" variant="outline" disabled={disabled || pending}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      Save
    </Button>
  )
}

function UserRow({ user, isSelf }: { user: DirectoryUser; isSelf: boolean }) {
  const [state, action] = useActionState(updateUserRoleAction, INITIAL)
  const [role, setRole] = useState<Role>(user.role)
  const last = useRef(state)

  useEffect(() => {
    if (state !== last.current && state.message) {
      toast[state.ok ? "success" : "error"](state.message)
      last.current = state
    }
  }, [state])

  const dirty = role !== user.role

  return (
    <form
      action={action}
      className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-3">
        {user.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.imageUrl || "/placeholder.svg"} alt="" className="size-9 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-semibold text-accent">
            {user.name.slice(0, 2).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-sm font-medium text-foreground">
            {user.name}
            {isSelf && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                <ShieldCheck className="size-3" aria-hidden="true" /> You
              </span>
            )}
          </p>
          {user.email && <p className="truncate text-xs text-muted-foreground">{user.email}</p>}
        </div>
      </div>

      <input type="hidden" name="userId" value={user.id} />
      <input type="hidden" name="role" value={role} />
      <div className="flex items-center gap-2">
        <Select value={role} onValueChange={(v) => setRole((v as Role) ?? user.role)} disabled={isSelf}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <SaveButton disabled={isSelf || !dirty} />
      </div>
    </form>
  )
}

export function RoleManager({ users, currentUserId }: { users: DirectoryUser[]; currentUserId: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-foreground">Team access</h2>
        <p className="text-sm text-muted-foreground text-pretty">
          Assign roles to control what each person sees. Changes take effect the next time they sign in. You can&apos;t
          change your own role or remove the last HR admin.
        </p>
      </div>

      <div className="mt-4">
        {users.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No users found yet.</p>
        ) : (
          users.map((u) => <UserRow key={u.id} user={u} isSelf={u.id === currentUserId} />)
        )}
      </div>
    </div>
  )
}
