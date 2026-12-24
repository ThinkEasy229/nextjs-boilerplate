import { ArrowRight, Clock, MapPin, ShieldCheck } from "lucide-react"
import { DAY_RATE_NOTE, HIRING_ROLES, NEXT_STEP_PROMISE, rolePayText } from "@/lib/hiring/config"

export function Welcome({ onStart }: { onStart: () => void }) {
  const featured = HIRING_ROLES.filter((r) => rolePayText(r))
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5">
        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-sm font-semibold uppercase tracking-wider text-accent">
          <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
          Roles open now
        </p>
        <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight text-foreground sm:text-6xl">
          Come join <span className="text-accent">the team.</span>
        </h1>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          Think Easy Agency is now hiring across South Georgia &amp; North Florida — drivers, ambassadors, creators,
          installers, and sales.
        </p>
        <ul className="flex flex-col gap-3 text-base text-foreground">
          <li className="flex items-center gap-3">
            <Clock className="size-5 shrink-0 text-accent" aria-hidden="true" />
            About 5 minutes. No resume needed.
          </li>
          <li className="flex items-center gap-3">
            <ShieldCheck className="size-5 shrink-0 text-accent" aria-hidden="true" />
            {NEXT_STEP_PROMISE}
          </li>
          <li className="flex items-center gap-3">
            <MapPin className="size-5 shrink-0 text-accent" aria-hidden="true" />
            South Georgia &amp; North Florida
          </li>
        </ul>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-md bg-accent px-6 text-lg font-bold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-fit"
        >
          Start my application
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      </section>

      <section aria-labelledby="pay-heading" className="flex flex-col gap-4 border-t border-border pt-8">
        <h2 id="pay-heading" className="text-sm font-bold uppercase tracking-wider text-accent">
          Open roles &amp; pay
        </h2>
        <ul className="flex flex-col divide-y divide-border">
          {featured.map((r) => (
            <li key={r.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <span className="font-semibold text-foreground">{r.label}</span>
              <span className="text-sm text-muted-foreground sm:text-right">{rolePayText(r)}</span>
            </li>
          ))}
          <li className="py-3 text-sm leading-relaxed text-muted-foreground">
            Also hiring: Social Media / Content, Wrap Installer Trainee, and Field / Activation Crew.
          </li>
        </ul>
        <p className="text-sm leading-relaxed text-muted-foreground">{DAY_RATE_NOTE}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Applying does not guarantee a role, start date, or pay rate. Any offer is made in writing.
        </p>
      </section>
    </div>
  )
}
