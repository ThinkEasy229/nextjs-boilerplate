"use client"

import { useTransition } from "react"
import { toast } from "sonner"

import { updateLeadStatusAction } from "@/app/lead-actions"
import { ReviewRequestForm } from "@/components/reviews/review-request-form"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LEAD_STATUS_LABELS, LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/types"

const INTEREST_LABELS: Record<string, string> = {
  wrap: "Wrap",
  billboard: "Billboard",
  both: "Wrap + Billboard",
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: "bg-accent/15 text-accent border-accent/30",
  contacted: "bg-primary/10 text-primary border-primary/30",
  won: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
  lost: "bg-muted text-muted-foreground border-border",
}

function LeadRow({ lead }: { lead: Lead }) {
  const [pending, startTransition] = useTransition()

  function onStatusChange(status: string | null) {
    if (!status) return
    startTransition(async () => {
      const res = await updateLeadStatusAction(lead.id, status)
      if (res.ok) toast.success(res.message)
      else toast.error(res.message)
    })
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-card-foreground">{lead.name}</p>
          {lead.business_name && (
            <span className="text-sm text-muted-foreground">· {lead.business_name}</span>
          )}
          <Badge variant="outline" className="text-xs">
            {INTEREST_LABELS[lead.interest] ?? lead.interest}
          </Badge>
          {lead.source === "referral" && (
            <Badge variant="outline" className="border-accent/30 bg-accent/15 text-xs text-accent">
              Referral
            </Badge>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {lead.phone && (
            <a href={`tel:${lead.phone}`} className="hover:text-foreground hover:underline">
              {lead.phone}
            </a>
          )}
          {lead.email && (
            <a href={`mailto:${lead.email}`} className="hover:text-foreground hover:underline">
              {lead.email}
            </a>
          )}
          {lead.city && <span>{lead.city}</span>}
          <span>· {timeAgo(lead.created_at)}</span>
        </div>
        {(lead.vehicle_count || lead.campaign_budget) && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {lead.vehicle_count && (
              <Badge variant="outline" className="text-xs font-normal">
                Fleet: {lead.vehicle_count}
              </Badge>
            )}
            {lead.campaign_budget && (
              <Badge variant="outline" className="text-xs font-normal">
                Budget: {lead.campaign_budget}
              </Badge>
            )}
          </div>
        )}
        {lead.message && <p className="mt-2 text-sm text-foreground text-pretty">“{lead.message}”</p>}

        {lead.referrer_name && (
          <div className="mt-2 rounded-lg border border-accent/20 bg-accent/5 px-3 py-2 text-xs">
            <span className="font-medium text-accent">Referred by {lead.referrer_name}</span>
            <span className="ml-1 text-muted-foreground">
              {lead.referrer_email && `· ${lead.referrer_email}`}
              {lead.referrer_phone && ` · ${lead.referrer_phone}`}
              {" — reward this person when the lead is marked Won."}
            </span>
          </div>
        )}

        {lead.status === "won" && (
          <div className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
            <p className="mb-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Won — ask for a Google review
            </p>
            <ReviewRequestForm
              compact
              defaultName={lead.name}
              defaultPhone={lead.phone ?? ""}
              leadId={lead.id}
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Badge variant="outline" className={STATUS_STYLES[lead.status]}>
          {LEAD_STATUS_LABELS[lead.status]}
        </Badge>
        <Select defaultValue={lead.status} onValueChange={onStatusChange} disabled={pending}>
          <SelectTrigger className="w-[130px]" aria-label={`Update status for ${lead.name}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAD_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {LEAD_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export function LeadsTable({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <p className="font-medium text-foreground">No leads yet</p>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          Leads from the free-mockup page will appear here as they come in.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {leads.map((lead) => (
        <LeadRow key={lead.id} lead={lead} />
      ))}
    </div>
  )
}
