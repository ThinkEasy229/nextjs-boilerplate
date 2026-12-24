const FLAGSHIP_SPOTS = [
  {
    src: "/billboard-lab/hero-times-square.png",
    name: "Times Square, New York",
    blurb: "Up to 1.5 million daily pedestrians in the most iconic ad environment on earth.",
  },
  {
    src: "/billboard-lab/hero-vegas.png",
    name: "The Las Vegas Strip",
    blurb: "Round-the-clock foot traffic and marquee digital spectaculars along Las Vegas Boulevard.",
  },
  {
    src: "/billboard-lab/hero-highway-digital.png",
    name: "Interstate & metro digital",
    blurb: "Freeway-side digital boards in every major metro for sustained commuter reach.",
  },
]

export function NationwideBillboards({ className = "mt-12" }: { className?: string }) {
  return (
    <section aria-labelledby="flagship-heading" className={className}>
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-accent">Nationwide coverage</p>
        <h2 id="flagship-heading" className="mt-1 text-2xl font-semibold tracking-tight text-foreground text-balance sm:text-3xl">
          From your hometown to the world&apos;s most-watched screens.
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">
          We place campaigns on high-traffic digital and traditional billboards in all 50 states &mdash; including
          the flagship destinations brands dream about. Book a single marquee placement or a coordinated national
          run across multiple markets.
        </p>
      </div>

      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FLAGSHIP_SPOTS.map((spot) => (
          <li key={spot.name} className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="relative aspect-[16/10]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={spot.src} alt={spot.name} className="absolute inset-0 size-full object-cover" />
            </div>
            <div className="p-4">
              <p className="font-semibold text-foreground">{spot.name}</p>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">{spot.blurb}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-l-2 border-accent pl-4 text-sm text-muted-foreground">
        Don&apos;t see your target market? We source placements in every U.S. metro &mdash; tell us where you want to
        be seen and we&apos;ll build the run.
      </p>
    </section>
  )
}
