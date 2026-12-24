import { auth } from "@clerk/nextjs/server"
import type { Metadata } from "next"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WrapStudio } from "@/components/wrap-studio/wrap-studio"
import { formatMoney, OUTDOOR_OFFERS } from "@/lib/revenue-offers"

export const metadata: Metadata = {
  title: "Wrap Lab | Think Easy Agency",
  description:
    "Design your vehicle wrap in the Wrap Lab, then generate a photorealistic AI mockup and send it straight to the Think Easy design & wrap team.",
}

// The submit action generates an AI render synchronously, which can take up to
// ~a minute; give the route's server actions ample time on deploy.
export const maxDuration = 120

export default async function StudioPage() {
  const { userId } = await auth()

  return (
    <div className="min-h-svh bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Wrap Lab</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            Design it. Generate it. Wrap it.
          </h1>
          <p className="mt-3 text-lg text-muted-foreground text-pretty">
            Spec out your dream wrap in the garage, generate a photorealistic mockup of your actual
            vehicle, and send the full build sheet straight to our design &amp; wrap team.
          </p>
          <p className="mt-4 border-l-2 border-accent pl-4 text-sm font-semibold leading-relaxed text-foreground">
            Vehicle wrap campaign management starts at {formatMoney(OUTDOOR_OFFERS.find((offer) => offer.id === "vehicle-wrap-management")!.startingPriceInCents)}. Printing, production, and installation are quoted separately.
          </p>
        </div>

        <div className="mt-8">
          <WrapStudio isSignedIn={Boolean(userId)} />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
