import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { NEXT_STEP_PROMISE } from "@/lib/hiring/config"

export const metadata: Metadata = {
  title: "Application received | Think Easy Agency",
  robots: { index: false, follow: false },
}

export default function ApplyThanksPage() {
  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 py-14">
        <CheckCircle2 className="size-14 text-accent" aria-hidden="true" />
        <h1 className="text-balance text-3xl font-black leading-tight text-foreground sm:text-5xl">
          Thanks — your application was received.
        </h1>
        <p className="text-lg font-semibold leading-relaxed text-foreground">{NEXT_STEP_PROMISE}</p>
        <p className="text-base leading-relaxed text-muted-foreground">
          Your confirmation number was shown on the previous screen. If you took a screenshot, keep it handy for when
          we call.
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Applying does not guarantee a role, campaign, start date, or pay rate. Any offer will be in writing.
        </p>
        <Link
          href="/"
          className="inline-flex h-12 w-fit items-center rounded-md border border-input px-5 font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Back to Think Easy Agency
        </Link>
      </main>
    </div>
  )
}
