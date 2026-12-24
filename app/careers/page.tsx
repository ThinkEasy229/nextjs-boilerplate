import type { Metadata } from "next"

import { AmbassadorHome } from "@/components/careers/ambassador-home"
import { JOB_OPENINGS } from "@/lib/openings"

export const metadata: Metadata = {
  title: "Ambassador Network | Think Easy Agency",
  description:
    "Now hiring veterans — Brand Ambassador and in-house roles at Think Easy Agency across South Georgia and North Florida. Priority review for veteran applicants.",
  openGraph: {
    images: [{ url: "/veterans/hero-flag-eagle.png", alt: "American flag with bald eagle illustration — Welcoming Veterans" }],
  },
}

export default function CareersPage() {
  return <AmbassadorHome openings={JOB_OPENINGS} />
}
