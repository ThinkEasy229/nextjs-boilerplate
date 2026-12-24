"use client"

import { CheckCircle2, FileText, ShieldCheck } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { acceptPoliciesAction } from "@/app/compliance-actions"
import { PolicyDocument } from "@/components/legal/policy-document"
import { Button } from "@/components/ui/button"
import type { PolicyAcceptanceStatus } from "@/lib/compliance-data"

export function PolicyAcceptance({
  audience,
  items,
  allAccepted,
}: {
  audience: "driver" | "client"
  items: PolicyAcceptanceStatus[]
  allAccepted: boolean
}) {
  const [accepted, setAccepted] = useState(allAccepted)
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [pending, startTransition] = useTransition()

  const outstanding = items.filter((i) => !i.accepted)
  const allChecked = outstanding.every((i) => checked[i.policy.slug])

  function submit() {
    if (!allChecked) {
      toast.error("Please check each box to confirm you have read and agree.")
      return
    }
    startTransition(async () => {
      const res = await acceptPoliciesAction(
        audience,
        items.map((i) => i.policy.slug),
      )
      if (!res.ok) {
        toast.error(res.error ?? "Something went wrong.")
        return
      }
      toast.success(res.message ?? "Recorded.")
      setAccepted(true)
    })
  }

  if (accepted) {
    return (
      <div className="border border-accent/40 bg-accent/5 p-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-6 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-xl font-black">Agreements accepted</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Thank you — your current {audience} agreements are on file. You can review them any time in our{" "}
              <a href="/legal" className="font-semibold text-accent underline-offset-2 hover:underline">
                Legal Center
              </a>
              .
            </p>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
          {items.map((i) => (
            <li key={i.policy.slug} className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-accent" aria-hidden="true" />
              {i.policy.title}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="border-2 border-accent bg-card p-6">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 size-6 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h3 className="font-serif text-2xl font-black">Action needed: review &amp; accept your agreements</h3>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Before we go further, please read and accept the {audience} agreements below. This protects both you and{" "}
            {audience === "driver" ? "the brands you carry" : "your campaign"}. Your acceptance is recorded with a
            timestamp.
          </p>
        </div>
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {items.map((item) => {
          const isOpen = openSlug === item.policy.slug
          return (
            <li key={item.policy.slug} className="border border-border bg-background">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <label className="flex flex-1 items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]"
                    checked={item.accepted || Boolean(checked[item.policy.slug])}
                    disabled={item.accepted}
                    onChange={(e) => setChecked((prev) => ({ ...prev, [item.policy.slug]: e.target.checked }))}
                  />
                  <span>
                    <span className="font-semibold text-foreground">{item.policy.title}</span>
                    {item.accepted && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-accent">
                        <CheckCircle2 className="size-3.5" /> accepted
                      </span>
                    )}
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {item.policy.summary}
                    </span>
                  </span>
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenSlug(isOpen ? null : item.policy.slug)}
                >
                  {isOpen ? "Hide" : "Read"}
                </Button>
              </div>
              {isOpen && (
                <div className="max-h-80 overflow-y-auto border-t border-border bg-card p-4">
                  <PolicyDocument policy={item.policy} compact />
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="button" size="lg" className="font-bold" disabled={pending || !allChecked} onClick={submit}>
          {pending ? "Recording…" : "I agree to all of the above"}
        </Button>
        <p className="text-xs text-muted-foreground">
          By clicking, you confirm you have read and agree to these terms.
        </p>
      </div>
    </div>
  )
}
