"use client"

import { useMemo, useState } from "react"
import { Calculator, Copy, PhoneCall, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatMoney, OUTDOOR_OFFERS } from "@/lib/revenue-offers"

const SCRIPT = `Hi [Name], this is [Your Name] with Think Easy Agency. I noticed [specific business observation], and I had one quick idea that could help you turn more local attention into qualified inquiries. Did I catch you with 30 seconds?

We help regional businesses make their marketing easier to understand and easier to act on—from campaign strategy and content to vehicle wraps and billboard placement. Based on what I saw, I would start with [specific opportunity], because it could improve [business outcome] without scattering your budget.

Rather than pitch a package before understanding the numbers, we offer a focused $250 strategy consultation. We map the audience, offer, channels, and practical budget, then give you written next steps. If you book a project of $2,500 or more within 90 days, the full $250 is credited back.

Would [day/time option one] or [day/time option two] be better for a 15-minute fit call?`

const OBJECTIONS = [
  ["We already have someone", "That makes sense. We can complement an existing team with campaign strategy, production capacity, or local out-of-home execution. Would a quick gap review be useful before you decide there is no overlap?"],
  ["Marketing is too expensive", "I agree that unfocused marketing is expensive. The consultation exists to identify the smallest responsible move, define a measurable goal, and avoid paying for channels that do not fit."],
  ["Send me information", "Absolutely. To keep it relevant, which is the bigger priority right now: more qualified leads, stronger local visibility, or more consistent content? I will tailor what I send and follow up on [specific date]."],
  ["We are not ready", "Understood. What would need to become true—budget, timing, staffing, or clarity—for this to move into consideration? I can follow up around that milestone instead of chasing you."],
]

export function SalesToolkit({ paidRevenue, activeRetainers, clientCount }: { paidRevenue: number; activeRetainers: number; clientCount: number }) {
  const [hardCost, setHardCost] = useState(1200)
  const [hours, setHours] = useState(20)
  const [hourlyCost, setHourlyCost] = useState(55)
  const [overhead, setOverhead] = useState(15)
  const [margin, setMargin] = useState(45)
  const pricing = useMemo(() => {
    const direct = hardCost + hours * hourlyCost
    const loaded = direct * (1 + overhead / 100)
    const price = margin >= 95 ? loaded : loaded / (1 - margin / 100)
    return { direct, loaded, price, deposit: price * 0.5, profit: price - loaded }
  }, [hardCost, hours, hourlyCost, overhead, margin])
  const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value)

  return <div className="flex flex-col gap-8">
    <div className="grid gap-4 sm:grid-cols-3"><Metric label="Recorded paid revenue" value={money(paidRevenue / 100)} /><Metric label="Active retainers" value={String(activeRetainers)} /><Metric label="Client accounts" value={String(clientCount)} /></div>
    <Card><CardHeader><CardTitle>Approved outdoor quote floors</CardTitle><p className="text-sm leading-relaxed text-muted-foreground">Begin at these agency fees, then add verified pass-through costs and check the margin calculator before sending a quote.</p></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{OUTDOOR_OFFERS.map((offer) => <div key={offer.id} className="border border-border bg-secondary/40 p-4"><p className="text-sm font-semibold">{offer.name}</p><p className="mt-2 text-xl font-black">{offer.id === "campaign-coordination" ? "From " : ""}{formatMoney(offer.startingPriceInCents)}{offer.cadence === "month" && <span className="text-xs font-normal text-muted-foreground">/mo</span>}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{offer.excludedCosts}</p></div>)}</CardContent></Card>
    <div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
      <Card><CardHeader><div className="flex items-center gap-3"><Calculator className="size-5 text-accent" /><CardTitle>Margin-safe quote calculator</CardTitle></div><p className="text-sm leading-relaxed text-muted-foreground">Build quotes from delivery cost—not guesswork. The suggested price preserves the selected gross margin before taxes.</p></CardHeader><CardContent className="flex flex-col gap-5">
        <Field label="Hard vendor and media cost" value={hardCost} setValue={setHardCost} /><Field label="Estimated labor hours" value={hours} setValue={setHours} /><Field label="Loaded internal hourly cost" value={hourlyCost} setValue={setHourlyCost} /><Field label="Overhead allowance (%)" value={overhead} setValue={setOverhead} /><Field label="Target gross margin (%)" value={margin} setValue={setMargin} />
        <div className="grid gap-3 border-t border-border pt-5 sm:grid-cols-2"><Result label="Minimum project price" value={money(pricing.price)} accent /><Result label="50% deposit" value={money(pricing.deposit)} /><Result label="Estimated gross profit" value={money(pricing.profit)} /><Result label="Loaded delivery cost" value={money(pricing.loaded)} /></div>
        {margin < 35 && <p className="border border-destructive/40 bg-destructive/10 p-3 text-sm">Margin is below the recommended 35% floor. Increase price or reduce scope before quoting.</p>}
      </CardContent></Card>
      <div className="flex flex-col gap-6"><Card><CardHeader><div className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><PhoneCall className="size-5 text-accent" /><CardTitle>Owner-only cold call script</CardTitle></div><Button type="button" size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(SCRIPT)}><Copy />Copy</Button></div></CardHeader><CardContent><pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">{SCRIPT}</pre></CardContent></Card><Card><CardHeader><CardTitle>Objection responses</CardTitle></CardHeader><CardContent className="flex flex-col gap-4">{OBJECTIONS.map(([title, response]) => <div key={title} className="border-l-2 border-accent pl-4"><p className="font-semibold">“{title}”</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{response}</p></div>)}</CardContent></Card></div>
    </div>
    <Card className="border-accent/40 bg-accent/5"><CardContent className="flex gap-4 py-5"><TrendingUp className="size-6 shrink-0 text-accent" /><div><p className="font-semibold">Pricing guardrails</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Use a 35% gross-margin floor, target 45–55% for strategy and creative work, collect a 50% deposit before production, and never discount without reducing scope. Consultation credit applies only to projects of $2,500+ booked within 90 days.</p></div></CardContent></Card>
  </div>
}

function Field({ label, value, setValue }: { label: string; value: number; setValue: (value: number) => void }) { return <div className="grid gap-2"><Label>{label}</Label><Input type="number" min="0" value={value} onChange={(event) => setValue(Number(event.target.value) || 0)} /></div> }
function Result({ label, value, accent }: { label: string; value: string; accent?: boolean }) { return <div className={accent ? "border border-accent/40 bg-accent/10 p-4" : "bg-secondary p-4"}><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 text-xl font-black">{value}</p></div> }
function Metric({ label, value }: { label: string; value: string }) { return <Card><CardContent className="py-5"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-black">{value}</p></CardContent></Card> }
