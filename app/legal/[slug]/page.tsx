import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { PolicyDocument } from "@/components/legal/policy-document"
import { getPolicy, POLICIES } from "@/lib/policies"

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const policy = getPolicy(slug)
  if (!policy) return { title: "Policy not found | Think Easy Agency" }
  return {
    title: `${policy.title} | Think Easy Agency`,
    description: policy.summary,
  }
}

export default async function LegalDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const policy = getPolicy(slug)
  if (!policy) notFound()

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          href="/legal"
          className="mb-8 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All policies
        </Link>
        <PolicyDocument policy={policy} />
      </main>
    </div>
  )
}
