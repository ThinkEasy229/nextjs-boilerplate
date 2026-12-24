/**
 * A continuously scrolling strip of well-known brand marks. These are shown as
 * illustration of the kind of always-on, everyday visibility we build for
 * clients — not as a claim that these companies are Think Easy Agency clients.
 *
 * Each logo is rendered as a CSS mask filled with the theme foreground color,
 * so the strip stays clean and monochrome and adapts to light or dark mode.
 */
const BRANDS = [
  { name: "Coca-Cola", src: "/brands/coca-cola.svg", w: "w-28" },
  { name: "McDonald's", src: "/brands/mcdonalds.svg", w: "w-9" },
  { name: "Nike", src: "/brands/nike.svg", w: "w-16" },
  { name: "FedEx", src: "/brands/fedex.svg", w: "w-24" },
  { name: "Toyota", src: "/brands/toyota.svg", w: "w-24" },
  { name: "Ford", src: "/brands/ford.svg", w: "w-20" },
  { name: "Chevrolet", src: "/brands/chevrolet.svg", w: "w-16" },
  { name: "Amazon", src: "/brands/amazon.svg", w: "w-24" },
  { name: "Starbucks", src: "/brands/starbucks.svg", w: "w-10" },
  { name: "UPS", src: "/brands/ups.svg", w: "w-14" },
  { name: "Pepsi", src: "/brands/pepsi.svg", w: "w-10" },
  { name: "Honda", src: "/brands/honda.svg", w: "w-20" },
]

function Logo({ name, src, w }: { name: string; src: string; w: string }) {
  return (
    <span
      role="img"
      aria-label={name}
      className={`block h-8 shrink-0 bg-foreground/55 transition-colors duration-300 hover:bg-foreground ${w}`}
      style={{
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  )
}

export function BrandMarquee() {
  return (
    <section className="border-y border-border bg-card py-14 md:py-16">
      <style>{`@keyframes teamarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Everyday brand presence</p>
          <h2 className="mt-4 text-balance font-serif text-3xl font-black tracking-tight sm:text-4xl">
            You know these names because they never stop showing up.
          </h2>
          <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
            That relentless, always-on visibility isn&apos;t luck — it&apos;s a system. We build the same kind
            of everyday presence for your brand: on the road, on billboards, and across your market.
          </p>
        </div>
      </div>

      <div
        className="group relative mt-10 flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        aria-hidden="true"
      >
        <div
          className="flex shrink-0 items-center gap-14 pr-14"
          style={{ animation: "teamarquee 40s linear infinite" }}
        >
          {BRANDS.map((b) => (
            <Logo key={b.name} {...b} />
          ))}
        </div>
        <div
          className="flex shrink-0 items-center gap-14 pr-14"
          style={{ animation: "teamarquee 40s linear infinite" }}
        >
          {BRANDS.map((b) => (
            <Logo key={`${b.name}-2`} {...b} />
          ))}
        </div>
      </div>
    </section>
  )
}
