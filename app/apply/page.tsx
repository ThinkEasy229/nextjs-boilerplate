import type { Metadata } from "next"
import { SiteHeader } from "@/components/site-header"
import { ApplyWizard } from "@/components/hiring/apply/apply-wizard"
import { sanitizeSource, type Track } from "@/lib/hiring/config"
import { EMPTY_GENERAL, type ApplicationForm, type SupplementValues } from "@/lib/hiring/schema"
import { loadDraft } from "@/lib/hiring/store"

export const metadata: Metadata = {
  title: "Apply — Now Hiring | Think Easy Agency",
  description:
    "Now hiring across South Georgia & North Florida: brand ambassador drivers, event ambassadors, content creators, wrap installers, and SDRs. Apply in about 5 minutes.",
}

export const dynamic = "force-dynamic"

const yn = (v: boolean | null | undefined) => (v === true ? "yes" : v === false ? "no" : "") as "yes" | "no" | ""

async function resumeForm(token: string): Promise<{ form: ApplicationForm; source: string } | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  const d = await loadDraft(token)
  if (!d) return null
  const a = (d.availability ?? {}) as Record<string, boolean>
  const supplements = (d.supplements ?? {}) as Record<string, unknown>
  return {
    source: d.source,
    form: {
      general: {
        ...EMPTY_GENERAL,
        legal_name: d.legal_name ?? "",
        preferred_name: d.preferred_name ?? "",
        mobile: d.mobile ?? "",
        text_ok: yn(d.text_ok),
        email: d.email ?? "",
        city: d.city ?? "",
        zip: d.zip ?? "",
        roles: d.roles ?? [],
        avail_weekdays: !!a.weekdays,
        avail_evenings: !!a.evenings,
        avail_weekends: !!a.weekends,
        overnight_travel: yn(a.overnight_travel),
        earliest_start: d.earliest_start ?? "",
        transportation: yn(d.transportation),
        referral_source: d.referral_source ?? "",
        referral_detail: d.referral_detail ?? "",
        why_think_easy: d.why_think_easy ?? "",
      },
      supplements: supplements as Partial<Record<Track, SupplementValues>>,
    },
  }
}

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ src?: string; kiosk?: string; resume?: string }>
}) {
  const params = await searchParams
  const kiosk = params.kiosk === "1"
  const resumed = params.resume && !kiosk ? await resumeForm(params.resume) : null
  const source = resumed?.source ?? sanitizeSource(params.src ?? (kiosk ? "kiosk" : undefined))

  return (
    <div className="min-h-dvh bg-background">
      {kiosk ? (
        <header className="border-b border-border px-5 py-4">
          <p className="text-lg font-black tracking-tight text-foreground">
            Think Easy <span className="text-accent">Agency</span>
          </p>
        </header>
      ) : (
        <SiteHeader />
      )}
      <main className="mx-auto flex w-full max-w-2xl flex-col px-5 py-8 sm:py-14">
        <ApplyWizard
          source={source}
          kiosk={kiosk}
          initialForm={resumed?.form}
          initialToken={resumed ? params.resume : undefined}
          resumeError={!!params.resume && !resumed && !kiosk}
        />
      </main>
    </div>
  )
}
