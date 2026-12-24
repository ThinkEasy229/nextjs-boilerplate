import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { POLICIES } from "@/lib/policies"

export const metadata: Metadata = {
  title: "Policies & Terms | Think Easy Agency",
  description: "Terms of Service, Privacy Policy, and the agreements that govern Think Easy Agency campaigns, drivers, and clients.",
}

export default function LegalIndexPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <header className="mb-10 border-b border-border pb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Legal center</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-black md:text-5xl">Policies &amp; agreements</h1>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            Clear, plain-English terms that keep campaigns fair for everyone — clients, drivers, and our team. Drivers
            and clients also review and accept the agreements that apply to them inside their portals.
          </p>
        </header>

        <ul className="grid gap-4 sm:grid-cols-2">
          {POLICIES.map((policy) => (
            <li key={policy.slug}>
              <Link
                href={`/legal/${policy.slug}`}
                className="group flex h-full flex-col justify-between gap-6 border border-border bg-card p-6 transition-colors hover:border-accent"
              >
                <div>
                  <h2 className="font-serif text-xl font-black text-balance">{policy.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{policy.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wide text-accent">
                  Read
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
