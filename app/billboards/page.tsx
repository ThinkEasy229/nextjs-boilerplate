import { auth } from "@clerk/nextjs/server"
import type { Metadata } from "next"

import { BillboardLab } from "@/components/billboard-lab/billboard-lab"
import { MobileBillboardTruck } from "@/components/billboard-lab/mobile-billboard-truck"
import { NationwideBillboards } from "@/components/billboard-lab/nationwide-billboards"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { BILLBOARD_STATES } from "@/lib/billboards"
import { formatMoney, OUTDOOR_OFFERS } from "@/lib/revenue-offers"

export const metadata: Metadata = {
  title: "Billboard Lab | Think Easy Agency",
  description:
    "Design a billboard ad, preview it on real high-traffic digital and traditional billboards across all 50 states, and send the mockup to the Think Easy design team.",
}

// Billboard renders are generated synchronously and can take ~a minute.
export const maxDuration = 120

export default async function BillboardsPage() {
  const { userId } = await auth()

  const totalBillboards = BILLBOARD_STATES.reduce((sum, s) => sum + s.billboards.length, 0)

  return (
    <div className="min-h-svh bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Billboard Lab</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            Put your brand on the map.
          </h1>
          <p className="mt-3 text-lg text-muted-foreground text-pretty">
            Choose from {totalBillboards}+ high-visibility digital and traditional billboards across all 50 states.
            Upload your artwork or describe it, generate a photorealistic mockup on the real placement, and send it
            straight to our design team to book your space.
          </p>
          <p className="mt-4 border-l-2 border-accent pl-4 text-sm font-semibold leading-relaxed text-foreground">
            Billboard campaign launch starts at {formatMoney(OUTDOOR_OFFERS.find((offer) => offer.id === "billboard-launch")!.startingPriceInCents)} plus media spend. Placement, permits, and production are quoted separately.
          </p>
        </div>

        <NationwideBillboards />

        <MobileBillboardTruck />

        <div className="mt-8">
          <BillboardLab isSignedIn={Boolean(userId)} />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
