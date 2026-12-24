"use client"

import { Check, Copy, KeyRound, Loader2, Ban } from "lucide-react"
import { useActionState, useEffect, useState } from "react"
import { toast } from "sonner"

import { generateLoginKeyAction, revokeLoginKeyAction, type KeyActionState } from "@/app/login-key-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Employee } from "@/lib/employees-data"
import type { LoginKey } from "@/lib/login-keys"
import { ROLE_LABELS } from "@/lib/roles"

interface LoginKeysPanelProps {
  keys: LoginKey[]
  employees: Employee[]
  /** Only the owner can mint elevated-role keys. */
  isOwner: boolean
}

const STATUS_VARIANT: Record<LoginKey["status"], "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  used: "secondary",
  revoked: "destructive",
  expired: "outline",
}

export function LoginKeysPanel({ keys, employees, isOwner }: LoginKeysPanelProps) {
  const [state, formAction, pending] = useActionState<KeyActionState | null, FormData>(generateLoginKeyAction, null)
  const [lastCode, setLastCode] = useState<string | null>(null)

  useEffect(() => {
    if (state?.ok && state.code) {
      setLastCode(state.code)
      toast.success("Login key generated. Copy it and share it with the employee.")
    } else if (state && !state.ok) {
      toast.error(state.message)
    }
  }, [state])

  const roleOptions = isOwner
    ? (["employee", "recruiter", "design", "hr_admin", "owner"] as const)
    : (["employee"] as const)

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4 text-accent" aria-hidden="true" />
            Generate a login key
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="employee_id">Employee</Label>
              <Select name="employee_id">
                <SelectTrigger id="employee_id">
                  <SelectValue placeholder="Link to an employee (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {employees.length === 0 && (
                    <SelectItem value="none" disabled>
                      No employees yet
                    </SelectItem>
                  )}
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.displayName}
                      {e.jobTitle ? ` — ${e.jobTitle}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role">Grants role</Label>
              <Select name="role" defaultValue="employee">
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="expires_in_days">Expires in (days)</Label>
              <Input id="expires_in_days" name="expires_in_days" type="number" min={1} placeholder="No expiry" />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note">Note (optional)</Label>
              <Input id="note" name="note" placeholder="e.g. New driver, Cleveland" />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={pending} className="gap-2">
                {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                Generate key
              </Button>
            </div>
          </form>

          {lastCode && <NewCodeCallout code={lastCode} />}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-foreground">Issued keys</h3>
        {keys.length === 0 ? (
          <p className="text-sm text-muted-foreground">No login keys yet. Generate one above to invite an employee.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {keys.map((k) => (
              <KeyRow key={k.id} loginKey={k} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function NewCodeCallout({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="mt-4 flex flex-col gap-2 rounded-lg border border-accent/40 bg-accent/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-medium text-muted-foreground">New login key — share this with the employee</p>
        <p className="font-mono text-lg font-semibold tracking-wide text-foreground">{code}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          setCopied(true)
          toast.success("Copied to clipboard")
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  )
}

function KeyRow({ loginKey }: { loginKey: LoginKey }) {
  const [revoking, setRevoking] = useState(false)

  async function handleRevoke() {
    setRevoking(true)
    const res = await revokeLoginKeyAction(loginKey.id)
    setRevoking(false)
    if (res.ok) toast.success("Key revoked.")
    else toast.error(res.message)
  }

  async function copyCode() {
    await navigator.clipboard.writeText(loginKey.code)
    toast.success("Copied to clipboard")
  }

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3">
      <button
        type="button"
        onClick={copyCode}
        className="font-mono text-sm font-semibold text-foreground hover:text-accent"
        title="Copy code"
      >
        {loginKey.code}
      </button>
      <Badge variant={STATUS_VARIANT[loginKey.status]} className="capitalize">
        {loginKey.status}
      </Badge>
      <span className="text-sm text-muted-foreground">{ROLE_LABELS[loginKey.role]}</span>
      {loginKey.employeeName && <span className="text-sm text-foreground">· {loginKey.employeeName}</span>}
      {loginKey.note && <span className="text-sm text-muted-foreground italic">· {loginKey.note}</span>}
      <div className="ml-auto">
        {loginKey.status === "active" && (
          <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={handleRevoke} disabled={revoking}>
            {revoking ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Ban className="size-4" aria-hidden="true" />}
            Revoke
          </Button>
        )}
      </div>
    </li>
  )
}
