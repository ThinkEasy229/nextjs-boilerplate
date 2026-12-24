"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { submitLeadAction } from "@/app/lead-actions"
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

const VEHICLE_COUNTS = ["1", "2–5", "6–10", "11–25", "26–50", "50+"]
const CAMPAIGN_BUDGETS = ["Under $2,500", "$2,500–$5,000", "$5,000–$10,000", "$10,000–$25,000", "$25,000+"]

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

export function LeadForm({ source = "free-mockup" }: { source?: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [interest, setInterest] = useState<LeadInterest>("wrap")

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set("interest", interest)
    formData.set("source", source)

    startTransition(async () => {
      const res = await submitLeadAction(formData)
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(res.message)
      form.reset()
      // Route straight into the Wrap Lab (or Billboard Lab) to design now.
      router.push(interest === "billboard" ? "/billboards" : "/studio")
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {/* Honeypot — hidden from humans, catches bots */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-name">Your name *</Label>
          <Input id="lead-name" name="name" required placeholder="Jordan Smith" autoComplete="name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-business">Business name</Label>
          <Input id="lead-business" name="business_name" placeholder="Smith Plumbing Co." autoComplete="organization" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-phone">Phone</Label>
          <Input id="lead-phone" name="phone" type="tel" placeholder="(229) 555-0123" autoComplete="tel" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-email">Email</Label>
          <Input id="lead-email" name="email" type="email" placeholder="you@business.com" autoComplete="email" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="lead-city">City</Label>
        <Input id="lead-city" name="city" placeholder="Your town" autoComplete="address-level2" />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">What are you interested in?</span>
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

      {(interest === "wrap" || interest === "both") && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-vehicles">Approximate number of vehicles (optional)</Label>
          <select id="lead-vehicles" name="vehicle_count" defaultValue="" className={selectClass}>
            <option value="">Select a range</option>
            {VEHICLE_COUNTS.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>
      )}

      {(interest === "billboard" || interest === "both") && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lead-budget">Approximate campaign budget (optional)</Label>
          <select id="lead-budget" name="campaign_budget" defaultValue="" className={selectClass}>
            <option value="">Select a range</option>
            {CAMPAIGN_BUDGETS.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="lead-message">Tell us about your idea (optional)</Label>
        <Textarea
          id="lead-message"
          name="message"
          rows={3}
          placeholder="e.g. Wrap for my box truck with our logo and phone number, bold and easy to read."
        />
      </div>

      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Sending…" : "Get my free mockup"}
      </Button>
      <p className="text-center text-xs text-muted-foreground text-pretty">
        No cost, no obligation. We&apos;ll take you straight into our design lab to preview your idea.
      </p>
    </form>
  )
}
