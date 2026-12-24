import { ArrowRight, Check, MonitorSmartphone, ShieldCheck } from "lucide-react"
import { startOfferCheckout } from "@/app/revenue-actions"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DIGITAL_ROOFTOP_FORMATS } from "@/lib/packages"
import { formatMoney, OUTDOOR_OFFERS, REVENUE_OFFERS } from "@/lib/revenue-offers"

export const metadata = { title: "Consultation & Pricing | Think Easy Agency", description: "Book a paid strategy consultation or explore monthly marketing retainers." }

export default function ConsultationPage() {
  const consultation = REVENUE_OFFERS[0]
  const retainers = REVENUE_OFFERS.slice(1)
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:py-24">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Strategy before spend</p>
              <h1 className="mt-4 max-w-3xl text-balance font-serif text-5xl font-black tracking-tight sm:text-6xl">A profitable campaign starts with a clear decision.</h1>
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">Book a focused working session to define your audience, offer, channels, budget, and next best move—before you commit to production.</p>
              <div className="mt-8 flex items-center gap-3 text-sm text-muted-foreground"><ShieldCheck className="size-5 text-accent" aria-hidden="true" /><span>Secure payment through Stripe. No hidden fees or automatic enrollment.</span></div>
            </div>
            <Card id="strategy-consultation" className="border-accent/50 bg-accent/5">
              <CardHeader><p className="text-sm font-semibold text-accent">60-minute strategy consultation</p><CardTitle className="font-serif text-4xl">{formatMoney(consultation.priceInCents)}</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-6">
                <p className="leading-relaxed text-muted-foreground">{consultation.description}</p>
                <ul className="flex flex-col gap-3">{consultation.features.map((feature) => <li key={feature} className="flex gap-3 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />{feature}</li>)}</ul>
                <form action={startOfferCheckout}><input type="hidden" name="offerId" value={consultation.id} /><Button type="submit" size="lg" className="w-full">Book and pay securely<ArrowRight data-icon="inline-end" /></Button></form>
                <p className="text-xs leading-relaxed text-muted-foreground">The credit applies to a project of $2,500 or more booked within 90 days. Campaign availability and outcomes are not guaranteed.</p>
              </CardContent>
            </Card>
          </div>
        </section>
        <section className="border-b border-border bg-secondary/30">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="max-w-3xl"><p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Outdoor campaign starting rates</p><h2 className="mt-3 text-balance font-serif text-4xl font-black">Clear agency fees. Variable placement costs stay separate.</h2><p className="mt-4 leading-relaxed text-muted-foreground">These starting rates cover Think Easy&apos;s strategy, launch, or management scope. We quote media, vehicles, printing, installation, permitting, and production separately after confirming the market and inventory.</p></div>
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{OUTDOOR_OFFERS.map((offer) => <Card key={offer.id}><CardHeader><CardTitle className="font-serif text-2xl">{offer.name}</CardTitle><p className="text-2xl font-black">{offer.id === "campaign-coordination" ? "From " : "Starting at "}{formatMoney(offer.startingPriceInCents)}{offer.cadence === "month" && <span className="text-sm font-normal text-muted-foreground">/month</span>}</p></CardHeader><CardContent className="flex flex-col gap-4"><p className="text-sm leading-relaxed text-muted-foreground">{offer.description}</p><p className="border-t border-border pt-4 text-xs font-semibold leading-relaxed text-foreground">{offer.excludedCosts}</p></CardContent></Card>)}</div>
            <div className="mt-8"><a href="#strategy-consultation" className="inline-flex h-10 items-center justify-center gap-2 border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-secondary">Scope an outdoor campaign<ArrowRight className="size-4" aria-hidden="true" /></a></div>
          </div>
        </section>
        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Digital rooftop displays</p>
              <h2 className="mt-3 text-balance font-serif text-4xl font-black">Lit LED car-tops that turn every mile into impressions.</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">Double-sided illuminated rooftop screens on our ambassador fleet, layered on top of any wrap campaign. Because hardware, install, and media vary by market and flight, digital rooftop displays are quote-based—we scope them with you.</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">{DIGITAL_ROOFTOP_FORMATS.map((format) => <Card key={format.name}><CardHeader><div className="flex items-center gap-2 text-accent"><MonitorSmartphone className="size-5" aria-hidden="true" /><span className="text-sm font-bold uppercase tracking-wide">Quote-based</span></div><CardTitle className="mt-2 font-serif text-2xl">{format.name}</CardTitle></CardHeader><CardContent className="flex flex-col gap-4"><p className="text-sm leading-relaxed text-muted-foreground">{format.description}</p><p className="border-t border-border pt-4 text-xs font-semibold leading-relaxed text-foreground">Best for: {format.bestFor}</p></CardContent></Card>)}</div>
            <div className="mt-8"><a href="#strategy-consultation" className="inline-flex h-10 items-center justify-center gap-2 border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-secondary">Get a rooftop display quote<ArrowRight className="size-4" aria-hidden="true" /></a></div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl"><p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Ongoing partnership</p><h2 className="mt-3 text-balance font-serif text-4xl font-black">Monthly retainers built around useful output.</h2><p className="mt-4 leading-relaxed text-muted-foreground">These are clear starting points. We confirm scope and capacity before activation so your monthly plan stays profitable and deliverable.</p></div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">{retainers.map((offer) => <Card key={offer.id} className={offer.id === "growth-engine" ? "border-accent/50" : undefined}><CardHeader><CardTitle className="font-serif text-2xl">{offer.name}</CardTitle><p className="text-3xl font-black">{formatMoney(offer.priceInCents)}<span className="text-sm font-normal text-muted-foreground">/month</span></p></CardHeader><CardContent className="flex h-full flex-col gap-5"><p className="min-h-20 text-sm leading-relaxed text-muted-foreground">{offer.description}</p><ul className="flex flex-1 flex-col gap-2">{offer.features.map((feature) => <li key={feature} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{feature}</li>)}</ul><form action={startOfferCheckout}><input type="hidden" name="offerId" value={offer.id} /><Button type="submit" variant={offer.id === "growth-engine" ? "default" : "outline"} className="w-full">Start secure checkout</Button></form></CardContent></Card>)}</div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
