"use client"

import { useTransition } from "react"
import { toast } from "sonner"

import { sendReviewRequestAction } from "@/app/review-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function ReviewRequestForm({
  defaultName = "",
  defaultPhone = "",
  leadId,
  compact = false,
}: {
  defaultName?: string
  defaultPhone?: string
  leadId?: string
  compact?: boolean
}) {
  const [pending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const res = await sendReviewRequestAction(formData)
      if (res.ok) {
        toast.success(res.message)
        if (!compact) form.reset()
      } else {
        toast.error(res.message)
      }
    })
  }

  if (compact) {
    return (
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
        <input type="hidden" name="customer_name" value={defaultName} />
        {leadId ? <input type="hidden" name="lead_id" value={leadId} /> : null}
        <div className="flex flex-col gap-1">
          <Label htmlFor={`rev-phone-${leadId ?? "x"}`} className="text-xs">
            Phone for review text
          </Label>
          <Input
            id={`rev-phone-${leadId ?? "x"}`}
            name="phone"
            type="tel"
            required
            defaultValue={defaultPhone}
            placeholder="(229) 555-0123"
            className="h-9 w-44"
          />
        </div>
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          {pending ? "Sending…" : "Text review link"}
        </Button>
      </form>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {leadId ? <input type="hidden" name="lead_id" value={leadId} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="rev-name">Customer name *</Label>
          <Input id="rev-name" name="customer_name" required defaultValue={defaultName} placeholder="Jordan Smith" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="rev-phone">Mobile phone *</Label>
          <Input
            id="rev-phone"
            name="phone"
            type="tel"
            required
            defaultValue={defaultPhone}
            placeholder="(229) 555-0123"
            autoComplete="tel"
          />
        </div>
      </div>
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Sending…" : "Send Google review request"}
      </Button>
    </form>
  )
}
