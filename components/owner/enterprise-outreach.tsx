'use client'

import { useState, useTransition } from "react"
import { Ban, Building2, Check, Mail, PhoneCall, Plus, Send, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { approveDraft, createProspect, generateOutreachDraft, sendApprovedDraft, suppressProspect } from "@/app/owner/outreach-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { EnterpriseProspect, OutreachDraft, ProspectSegment } from "@/lib/enterprise-outreach"

const SEGMENTS: { id: ProspectSegment; label: string; guidance: string }[] = [
  { id: "regional_fleet", label: "Regional fleets", guidance: "Prioritize measurable local pilots and operationally realistic fleet rollouts." },
  { id: "delivery_platform", label: "Delivery platforms", guidance: "Target partnerships, local-market growth, brand, and driver/community teams—not executives without context." },
  { id: "national_retailer", label: "National retailers", guidance: "Lead with a market pilot and a procurement-friendly scope before proposing national expansion." },
]

export function EnterpriseOutreach({ prospects, drafts }: { prospects: EnterpriseProspect[]; drafts: OutreachDraft[] }) {
  const [showForm, setShowForm] = useState(false)
  const [pending, startTransition] = useTransition()
  const act = (action: () => Promise<void>, success: string) => startTransition(async () => {
    try { await action(); toast.success(success) } catch (error) { toast.error(error instanceof Error ? error.message : "Action failed.") }
  })

  return <div className="flex flex-col gap-6">
    <Card className="border-accent/40 bg-accent/5"><CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">Human-approved enterprise outreach</p><p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">Research public sources, prepare a local-market campaign hypothesis, and approve each email individually. This workspace never places calls or sends unapproved outreach.</p></div><Button type="button" onClick={() => setShowForm((value) => !value)}><Plus />Add prospect</Button></CardContent></Card>

    {showForm && <Card><CardHeader><CardTitle>Qualify a public business lead</CardTitle><p className="text-sm leading-relaxed text-muted-foreground">Use a company or procurement source. Do not add scraped personal data or unverified private contact details.</p></CardHeader><CardContent><form action={(formData) => act(() => createProspect(formData), "Prospect added." )} className="grid gap-4 md:grid-cols-2">
      <Field label="Company name" name="companyName" required /><div className="grid gap-2"><Label htmlFor="segment">Buyer segment</Label><select id="segment" name="segment" className="h-9 border border-input bg-background px-3 text-sm" defaultValue="regional_fleet"><option value="regional_fleet">Regional fleet</option><option value="delivery_platform">Delivery platform</option><option value="national_retailer">National retailer</option></select></div>
      <Field label="Company website" name="website" type="url" /><Field label="Public source URL" name="sourceUrl" type="url" required />
      <Field label="Contact name (verified only)" name="contactName" /><Field label="Contact role" name="contactRole" />
      <Field label="Business email (verified only)" name="contactEmail" type="email" /><Field label="Business phone" name="contactPhone" type="tel" />
      <Area label="Why this company fits" name="fitRationale" required /><Area label="Pilot campaign hypothesis" name="campaignHypothesis" required />
      <div className="md:col-span-2"><Button disabled={pending} type="submit">Save qualified prospect</Button></div>
    </form></CardContent></Card>}

    <Tabs defaultValue="regional_fleet">
      <div className="overflow-x-auto"><TabsList className="h-auto flex-nowrap">{SEGMENTS.map((segment) => <TabsTrigger key={segment.id} value={segment.id}>{segment.label}<Badge variant="secondary">{prospects.filter((item) => item.segment === segment.id).length}</Badge></TabsTrigger>)}</TabsList></div>
      {SEGMENTS.map((segment) => <TabsContent key={segment.id} value={segment.id} className="pt-5"><p className="mb-4 text-sm text-muted-foreground">{segment.guidance}</p><div className="grid gap-5">{prospects.filter((item) => item.segment === segment.id).map((prospect) => <ProspectCard key={prospect.id} prospect={prospect} drafts={drafts.filter((draft) => draft.prospect_id === prospect.id)} pending={pending} act={act} />)}{!prospects.some((item) => item.segment === segment.id) && <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">No qualified prospects in this segment yet.</CardContent></Card>}</div></TabsContent>)}
    </Tabs>
  </div>
}

function ProspectCard({ prospect, drafts, pending, act }: { prospect: EnterpriseProspect; drafts: OutreachDraft[]; pending: boolean; act: (action: () => Promise<void>, success: string) => void }) {
  const emailDraft = drafts.find((draft) => draft.channel === "email")
  const callBrief = drafts.find((draft) => draft.channel === "call_brief")
  return <Card className={prospect.do_not_contact ? "opacity-70" : undefined}><CardHeader><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="flex gap-3"><Building2 className="mt-1 size-5 shrink-0 text-accent" /><div><CardTitle>{prospect.company_name}</CardTitle><div className="mt-2 flex flex-wrap gap-2"><Badge variant="outline" className="capitalize">{prospect.stage.replaceAll("_", " ")}</Badge>{prospect.do_not_contact && <Badge variant="destructive">Do not contact</Badge>}</div></div></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={pending || prospect.do_not_contact} onClick={() => act(() => generateOutreachDraft(prospect.id), "Outreach package drafted.")}><Sparkles />Draft package</Button><Button type="button" variant="ghost" disabled={pending || prospect.do_not_contact} onClick={() => act(() => suppressProspect(prospect.id), "Prospect suppressed.")}><Ban />Suppress</Button></div></div></CardHeader><CardContent className="flex flex-col gap-5">
    <div className="grid gap-4 text-sm md:grid-cols-2"><Summary label="Why it fits" value={prospect.fit_rationale} /><Summary label="Pilot hypothesis" value={prospect.campaign_hypothesis} /></div>
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">{prospect.source_url && <a className="font-medium text-accent underline-offset-4 hover:underline" href={prospect.source_url} target="_blank" rel="noreferrer">Public source</a>}{prospect.contact_email && <span><Mail className="mr-1 inline size-4" />{prospect.contact_email}</span>}{prospect.contact_phone && <a href={`tel:${prospect.contact_phone}`}><PhoneCall className="mr-1 inline size-4" />{prospect.contact_phone}</a>}</div>
    {emailDraft && <div className="border border-border bg-secondary/40 p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Email · {emailDraft.status}</p><p className="mt-1 font-semibold">{emailDraft.subject}</p></div><div className="flex gap-2">{emailDraft.status === "draft" && <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => act(() => approveDraft(emailDraft.id), "Exact email approved.")}><Check />Approve</Button>}{emailDraft.status === "approved" && <Button type="button" size="sm" disabled={pending} onClick={() => act(() => sendApprovedDraft(emailDraft.id), "Approved email sent.")}><Send />Send approved email</Button>}</div></div><pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">{emailDraft.body}</pre></div>}
    {callBrief && <details className="border border-border p-4"><summary className="cursor-pointer font-semibold">Human-led call brief</summary><pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">{callBrief.body}</pre></details>}
  </CardContent></Card>
}

function Field({ label, name, type = "text", required }: { label: string; name: string; type?: string; required?: boolean }) { return <div className="grid gap-2"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} required={required} /></div> }
function Area({ label, name, required }: { label: string; name: string; required?: boolean }) { return <div className="grid gap-2"><Label htmlFor={name}>{label}</Label><textarea id={name} name={name} required={required} rows={4} className="border border-input bg-background px-3 py-2 text-sm leading-relaxed" /></div> }
function Summary({ label, value }: { label: string; value: string | null }) { return <div><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 leading-relaxed">{value || "Not recorded."}</p></div> }
