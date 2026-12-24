import type { Metadata } from "next"

import { Deck } from "@/components/presentation/deck"
import { requireRole } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Client Presentation | Think Easy Agency",
  description:
    "An interactive presentation of Think Easy Agency — vehicle wraps, nationwide billboards, campaign packages, ROI simulators, and community job creation.",
  // Internal sales tool with live pricing — keep it out of search engines.
  robots: { index: false, follow: false },
}

export default async function PresentationPage() {
  // Staff-only: HR Admin and Owner (owner is always allowed via requireRole).
  await requireRole(["hr_admin"], "/presentation")

  return (
    <div className="min-h-[100dvh] bg-[#0d1526]">
      <Deck />
    </div>
  )
}
