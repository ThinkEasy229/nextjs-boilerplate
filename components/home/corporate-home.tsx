import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Camera,
  Car,
  Globe2,
  Landmark,
  MapPin,
  MonitorSmartphone,
  Route,
  Store,
  Target,
  Truck,
  Users,
  Vote,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { BrandMarquee } from "@/components/home/brand-marquee"
import { FleetCampaignTiers } from "@/components/home/fleet-campaign-tiers"
import { MobileBillboardTruck } from "@/components/billboard-lab/mobile-billboard-truck"
import { NationwideBillboards } from "@/components/billboard-lab/nationwide-billboards"
import { HomeFaq } from "@/components/home/home-faq"
import { getT } from "@/lib/i18n/get-t"

export async function CorporateHome() {
  const { t } = await getT()
  const year = new Date().getFullYear()

  const divisions = [
    {
      eyebrow: t("home.divisions.d1.eyebrow"),
      title: t("home.divisions.d1.title"),
      description: t("home.divisions.d1.body"),
      image: "/marketing/wrap-showcase.png",
      icon: Truck,
      cta: t("home.divisions.d1.cta"),
      href: "/studio",
    },
    {
      eyebrow: t("home.divisions.d2.eyebrow"),
      title: t("home.divisions.d2.title"),
      description: t("home.divisions.d2.body"),
      image: "/marketing/billboard-mockup.png",
      icon: MonitorSmartphone,
      cta: t("home.divisions.d2.cta"),
      href: "/billboards",
    },
    {
      eyebrow: t("home.divisions.d3.eyebrow"),
      title: t("home.divisions.d3.title"),
      description: t("home.divisions.d3.body"),
      image: "/marketing/client-results.png",
      icon: Route,
      cta: t("home.divisions.d3.cta"),
      href: "/consultation",
    },
  ]

  const process: [string, string][] = [
    [t("home.process.step1.title"), t("home.process.step1.body")],
    [t("home.process.step2.title"), t("home.process.step2.body")],
    [t("home.process.step3.title"), t("home.process.step3.body")],
    [t("home.process.step4.title"), t("home.process.step4.body")],
  ]

  const audiences = [
    {
      icon: Vote,
      title: t("home.audiences.political.title"),
      description: t("home.audiences.political.body"),
      image: "/audiences/politicians.png",
    },
    {
      icon: Landmark,
      title: t("home.audiences.government.title"),
      description: t("home.audiences.government.body"),
      image: "/audiences/government.png",
    },
    {
      icon: Car,
      title: t("home.audiences.dealership.title"),
      description: t("home.audiences.dealership.body"),
      image: "/audiences/dealerships.png",
    },
    {
      icon: Building2,
      title: t("home.audiences.realestate.title"),
      description: t("home.audiences.realestate.body"),
      image: "/audiences/real-estate.png",
    },
    {
      icon: CalendarDays,
      title: t("home.audiences.events.title"),
      description: t("home.audiences.events.body"),
      image: "/audiences/events.png",
    },
    {
      icon: Store,
      title: t("home.audiences.local.title"),
      description: t("home.audiences.local.body"),
      image: "/audiences/local-business.png",
    },
  ]

  const veteranValues = [
    { title: t("home.vets.v1.title"), body: t("home.vets.v1.body") },
    { title: t("home.vets.v2.title"), body: t("home.vets.v2.body") },
    { title: t("home.vets.v3.title"), body: t("home.vets.v3.body") },
  ]

  const veteranPaths = [
    { icon: Route, title: t("home.vets.field.title"), body: t("home.vets.field.body"), cta: t("home.vets.field.cta"), href: "/careers#ambassador-openings" },
    { icon: Building2, title: t("home.vets.team.title"), body: t("home.vets.team.body"), cta: t("home.vets.team.cta"), href: "/careers#in-house-openings" },
  ]

  const stats: [string, string][] = [
    [t("home.stats.s1.value"), t("home.stats.s1.label")],
    [t("home.stats.s2.value"), t("home.stats.s2.label")],
    [t("home.stats.s3.value"), t("home.stats.s3.label")],
    [t("home.stats.s4.value"), t("home.stats.s4.label")],
  ]

  const expansionItems: [typeof Target, string][] = [
    [Target, t("home.expansion.item1")],
    [Camera, t("home.expansion.item2")],
    [MonitorSmartphone, t("home.expansion.item3")],
    [Users, t("home.expansion.item4")],
  ]

  const intro: { icon: typeof Car; title: string; body: string }[] = [
    { icon: Car, title: t("home.intro.point1.title"), body: t("home.intro.point1.body") },
    { icon: MonitorSmartphone, title: t("home.intro.point2.title"), body: t("home.intro.point2.body") },
    { icon: Route, title: t("home.intro.point3.title"), body: t("home.intro.point3.body") },
  ]

  return (
    <main className="min-h-screen overflow-hidden bg-background font-sans text-foreground">
      <SiteHeader />

      <section className="relative isolate min-h-[720px] border-b border-border lg:min-h-[780px]">
        <Image
          src="/veterans/hero-flag-eagle.png"
          alt={t("home.vets.hero.alt")}
          fill
          priority
          className="object-cover object-right"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,hsl(var(--background))_0%,hsl(var(--background)/.92)_34%,hsl(var(--background)/.45)_62%,hsl(var(--background)/.05)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        <div className="relative mx-auto flex min-h-[720px] max-w-7xl items-end px-4 py-16 sm:px-6 md:items-center md:py-24 lg:min-h-[780px] lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-7 flex items-center gap-4 text-xs font-bold uppercase tracking-[0.3em] text-accent">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              {t("home.vets.hero.ribbon")}
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
            </div>
            <h1 className="max-w-3xl text-balance font-serif text-5xl font-black uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl xl:text-8xl">
              {t("home.vets.hero.title")}
            </h1>
            <p className="mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-foreground/80 sm:text-xl">
              {t("home.vets.hero.subtitle")}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button render={<Link href="/careers#opportunities" />} nativeButton={false} size="lg" className="font-bold">
                {t("home.vets.hero.ctaPositions")}
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button render={<Link href="/apply" />} nativeButton={false} size="lg" variant="outline">
                {t("home.vets.hero.ctaApply")}
              </Button>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-foreground/70">
              <MapPin className="size-4 text-accent" aria-hidden="true" />
              {t("home.vets.hero.priority")}
            </p>
          </div>
        </div>
      </section>

      <FleetCampaignTiers />

      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("home.intro.eyebrow")}</p>
              <h2 className="mt-4 text-balance font-serif text-3xl font-black tracking-tight sm:text-4xl">
                {t("home.intro.title")}
              </h2>
            </div>
            <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              {t("home.intro.body")}
            </p>
          </div>

          <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-3">
            {intro.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex flex-col gap-3 bg-card p-7">
                <Icon className="size-6 text-accent" aria-hidden="true" />
                <h3 className="font-serif text-lg font-black">{title}</h3>
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-border md:grid-cols-4">
          {stats.map(([value, label]) => (
            <div key={value} className="bg-card px-5 py-7 md:px-7">
              <p className="font-serif text-xl font-black text-foreground">{value}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-border bg-accent text-accent-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-start gap-4">
            <Car className="mt-1 size-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em]">{t("home.recruiting.badge")}</p>
              <h2 className="mt-1 font-serif text-2xl font-black">{t("home.recruiting.title")}</h2>
              <p className="mt-1 text-sm leading-relaxed text-accent-foreground/80">{t("home.recruiting.body")}</p>
            </div>
          </div>
          <Button
            render={<Link href="/careers#opportunities" />}
            nativeButton={false}
            variant="outline"
            className="shrink-0 border-accent-foreground/30 bg-transparent text-accent-foreground hover:bg-accent-foreground hover:text-accent"
          >
            {t("home.recruiting.cta")}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </section>

      <BrandMarquee />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("home.divisions.eyebrow")}</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">
              {t("home.divisions.title")}
            </h2>
          </div>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground lg:justify-self-end">
            {t("home.divisions.body")}
          </p>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {divisions.map((division) => {
            const Icon = division.icon
            return (
              <article key={division.title} className="group overflow-hidden border border-border bg-card">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={division.image}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(min-width: 1024px) 33vw, 100vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                </div>
                <div className="flex flex-col gap-5 p-7">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">
                      {division.eyebrow}
                    </p>
                    <Icon className="size-5 text-accent" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-black">{division.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{division.description}</p>
                  </div>
                  <div className="border-t border-border pt-5">
                    <Link
                      href={division.href}
                      className="inline-flex items-center gap-2 text-sm font-bold text-accent transition-colors hover:text-accent/80"
                    >
                      {division.cta}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-px bg-border md:grid-cols-2">
          <div className="flex flex-col justify-center gap-5 bg-card px-4 py-16 sm:px-6 md:py-20 lg:px-10">
            <Truck className="size-8 text-accent" aria-hidden="true" />
            <h2 className="text-balance font-serif text-3xl font-black tracking-tight sm:text-4xl">
              {t("home.corporate.fleet.title")}
            </h2>
            <p className="text-pretty leading-relaxed text-muted-foreground">{t("home.corporate.fleet.body")}</p>
            <Button
              render={<Link href="/consultation" />}
              nativeButton={false}
              size="lg"
              className="mt-2 w-fit font-bold"
            >
              {t("home.corporate.fleet.cta")}
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
          <div className="flex flex-col justify-center gap-5 bg-card px-4 py-16 sm:px-6 md:py-20 lg:px-10">
            <MonitorSmartphone className="size-8 text-accent" aria-hidden="true" />
            <h2 className="text-balance font-serif text-3xl font-black tracking-tight sm:text-4xl">
              {t("home.corporate.billboard.title")}
            </h2>
            <p className="text-pretty leading-relaxed text-muted-foreground">{t("home.corporate.billboard.body")}</p>
            <Button
              render={<Link href="/billboards" />}
              nativeButton={false}
              size="lg"
              variant="outline"
              className="mt-2 w-fit font-bold"
            >
              {t("home.corporate.billboard.cta")}
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>

      <section aria-label="Billboard services" className="border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-20">
          <NationwideBillboards className="pt-16 md:pt-20" />
          <MobileBillboardTruck />
          <div className="mt-10">
            <Button render={<Link href="/billboards" />} nativeButton={false} className="font-bold">
              Design your billboard in the Billboard Lab
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("home.audiences.eyebrow")}</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">
              {t("home.audiences.title")}
            </h2>
          </div>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground lg:justify-self-end">
            {t("home.audiences.body")}
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {audiences.map((audience) => {
            const Icon = audience.icon
            return (
              <article
                key={audience.title}
                className="group flex flex-col overflow-hidden border border-border bg-card"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={audience.image || "/placeholder.svg"}
                    alt={t("home.audiences.imageAlt", { name: audience.title })}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-card/10 to-transparent" />
                  <div className="absolute left-4 top-4 flex size-10 items-center justify-center border border-border bg-background/85 backdrop-blur">
                    <Icon className="size-5 text-accent" aria-hidden="true" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <h3 className="font-serif text-xl font-black">{audience.title}</h3>
                  <p className="text-pretty leading-relaxed text-muted-foreground">{audience.description}</p>
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">
            {t("home.audiences.notListed")}
          </p>
          <Button render={<Link href="/get-seen" />} nativeButton={false} size="lg" className="shrink-0 font-bold">
            {t("home.audiences.startCampaign")}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("home.process.eyebrow")}</p>
          <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">
            {t("home.process.title")}
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{t("home.process.body")}</p>
        </div>
        <ol className="flex flex-col border-t border-border">
          {process.map(([title, description], index) => (
            <li
              key={title}
              className="grid gap-4 border-b border-border py-7 sm:grid-cols-[4rem_10rem_1fr] sm:items-start"
            >
              <span className="font-mono text-sm text-accent">0{index + 1}</span>
              <h3 className="font-serif text-xl font-black">{title}</h3>
              <p className="leading-relaxed text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="flex flex-col justify-center px-4 py-16 sm:px-6 md:py-24 lg:px-8 lg:pr-16">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("home.network.eyebrow")}</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">
              {t("home.network.title")}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{t("home.network.body")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button render={<Link href="/careers" />} nativeButton={false}>
                {t("home.network.exploreCta")}
                <Users data-icon="inline-end" />
              </Button>
              <Button render={<Link href="/studio" />} nativeButton={false} variant="outline">
                {t("home.network.wrapLabCta")}
              </Button>
            </div>
          </div>
          <div className="relative min-h-96 lg:min-h-[580px]">
            <Image
              src="/marketing/client-results.png"
              alt={t("home.network.imageAlt")}
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
        <div className="grid gap-10 border border-border bg-card p-7 md:p-12 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <div className="flex items-center gap-3 text-accent">
              <Globe2 className="size-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">{t("home.expansion.eyebrow")}</span>
            </div>
            <h2 className="mt-5 text-balance font-serif text-4xl font-black tracking-tight">
              {t("home.expansion.title")}
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t("home.expansion.body")}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {expansionItems.map(([Icon, label]) => {
              const ItemIcon = Icon
              return (
                <div
                  key={label}
                  className="flex min-h-32 flex-col justify-between border border-border bg-background p-5"
                >
                  <ItemIcon className="size-5 text-accent" aria-hidden="true" />
                  <p className="font-serif font-black">{label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="welcoming-veterans" aria-labelledby="welcoming-veterans-title" className="scroll-mt-24 border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.3em] text-accent">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              {t("home.vets.hero.ribbon")}
            </div>
            <h2 id="welcoming-veterans-title" className="max-w-3xl text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">
              {t("home.vets.title")}
            </h2>
            <p className="max-w-3xl text-pretty text-lg leading-relaxed text-muted-foreground">{t("home.vets.intro")}</p>
          </div>

          <ul className="mt-12 grid gap-px border border-border bg-border md:grid-cols-3">
            {veteranValues.map((value) => (
              <li key={value.title} className="flex flex-col gap-4 bg-card p-7">
                <Image src="/veterans/eagle-emblem.png" alt="" width={56} height={56} className="size-14 object-contain" />
                <h3 className="font-serif text-xl font-black">{value.title}</h3>
                <p className="text-pretty leading-relaxed text-muted-foreground">{value.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {veteranPaths.map(({ icon: Icon, title, body, cta, href }) => (
              <article key={title} className="flex flex-col gap-5 border border-border bg-card p-7 md:p-9">
                <Icon className="size-6 text-accent" aria-hidden="true" />
                <div className="flex flex-col gap-3">
                  <h3 className="font-serif text-2xl font-black">{title}</h3>
                  <p className="text-pretty leading-relaxed text-muted-foreground">{body}</p>
                </div>
                <Button render={<Link href={href} />} nativeButton={false} variant="outline" className="mt-auto w-fit font-bold">
                  {cta}
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </article>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-start gap-6 border border-accent/50 bg-accent/5 p-7 sm:flex-row sm:items-center md:p-9">
            <Image
              src="/veterans/eagle-emblem.png"
              alt={t("home.vets.emblemAlt")}
              width={96}
              height={96}
              className="size-20 shrink-0 object-contain md:size-24"
            />
            <p className="flex-1 text-balance font-serif text-2xl font-black sm:text-3xl">{t("home.vets.closing")}</p>
            <Button render={<Link href="/apply" />} nativeButton={false} size="lg" className="shrink-0 font-bold">
              {t("home.vets.closingCta")}
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-foreground py-20 text-background md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{t("home.finalCta.eyebrow")}</p>
            <h2 className="mt-4 text-balance font-serif text-4xl font-black tracking-tight sm:text-6xl">
              {t("home.finalCta.title")}
            </h2>
            <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-background/70">
              {t("home.finalCta.body")}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button render={<Link href="/consultation" />} nativeButton={false} size="lg">
              {t("home.finalCta.cta")}
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button
              render={<Link href="/get-seen" />}
              nativeButton={false}
              size="lg"
              variant="outline"
              className="border-background/30 bg-transparent text-background hover:bg-background hover:text-foreground"
            >
              {t("home.finalCta.ctaSecondary")}
            </Button>
          </div>
        </div>
      </section>

      <HomeFaq />

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {year} Think Easy Agency LLC · Camilla, GA. {t("home.inlineFooter.rights")}
          </p>
          <div className="flex flex-wrap gap-5">
            <Link href="/contact" className="hover:text-foreground">
              {t("home.inlineFooter.contact")}
            </Link>
            <Link href="/careers" className="hover:text-foreground">
              {t("home.inlineFooter.network")}
            </Link>
            <Link href="/legal/privacy-policy" className="hover:text-foreground">
              {t("home.inlineFooter.privacy")}
            </Link>
            <Link href="/legal/terms-of-service" className="hover:text-foreground">
              {t("home.inlineFooter.terms")}
            </Link>
            <Link href="/legal" className="hover:text-foreground">
              {t("home.inlineFooter.allPolicies")}
            </Link>
            <Link href="/sign-in" className="hover:text-foreground">
              {t("home.inlineFooter.signIn")}
            </Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
