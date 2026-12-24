"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { submitReferralAction } from "@/app/lead-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { LeadInterest } from "@/lib/types"

const INTERESTS: { value: LeadInterest; label: string }[] = [
  { value: "wrap", label: "Vehicle wrap" },
  { value: "billboard", label: "Billboard" },
  { value: "both", label: "Both" },
]

export function ReferralForm() {
  const [pending, startTransition] = useTransition()
  const [interest, setInterest] = useState<LeadInterest>("wrap")
  const [done, setDone] = useState(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set("interest", interest)

    startTransition(async () => {
      const res = await submitReferralAction(formData)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
      form.reset()
      setDone(true)
    })
  }

  if (done) {
    return (
      <div className="rounded-xl border border-accent/30 bg-accent/5 p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground">Referral received — thank you!</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground text-pretty">
          We&apos;ll reach out to the business you referred. When they launch their first campaign with us,
          we&apos;ll contact you to arrange your referral reward.
        </p>
        <Button variant="outline" className="mt-5" onClick={() => setDone(false)}>
          Refer another business
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {/* Honeypot */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className="text-sm font-semibold text-foreground">Who are you referring?</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-name">Their name *</Label>
            <Input id="ref-name" name="name" required placeholder="Jordan Smith" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-business">Their business</Label>
            <Input id="ref-business" name="business_name" placeholder="Smith Plumbing Co." />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-phone">Their phone</Label>
            <Input id="ref-phone" name="phone" type="tel" placeholder="(229) 555-0123" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-email">Their email</Label>
            <Input id="ref-email" name="email" type="email" placeholder="them@business.com" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ref-city">Their city</Label>
          <Input id="ref-city" name="city" placeholder="Their town" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">What might they want?</span>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((opt) => {
              const active = interest === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInterest(opt.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-accent/50 hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ref-message">Anything we should know? (optional)</Label>
          <Textarea id="ref-message" name="message" rows={2} placeholder="e.g. They run a food truck and mentioned wanting a wrap." />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-accent/30 bg-accent/5 p-4">
        <legend className="px-1 text-sm font-semibold text-accent">Your details (so we can reward you)</legend>
        <div className="grid gap-4 sm:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-your-name">Your name *</Label>
            <Input id="ref-your-name" name="referrer_name" required placeholder="Your full name" autoComplete="name" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-your-phone">Your phone</Label>
            <Input id="ref-your-phone" name="referrer_phone" type="tel" placeholder="(229) 555-0123" autoComplete="tel" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ref-your-email">Your email</Label>
            <Input id="ref-your-email" name="referrer_email" type="email" placeholder="you@email.com" autoComplete="email" />
          </div>
        </div>
      </fieldset>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Sending…" : "Submit referral"}
      </Button>
      <p className="text-center text-xs text-muted-foreground text-pretty">
        We&apos;ll reach out to them and reward you when they launch their first campaign.
      </p>
    </form>
  )
}
