import type { Metadata } from "next"

import { CorporateHome } from "@/components/home/corporate-home"

export const metadata: Metadata = {
  title: "Think Easy Agency | Now Hiring Veterans — Brand Ambassador & In-House Roles",
  description:
    "Now hiring veterans as Brand Ambassadors and in-house team members. Think Easy Agency is a Georgia-based outdoor advertising agency for mobile vehicle advertising and billboards.",
  openGraph: {
    title: "Now Hiring Veterans — Brand Ambassador & In-House Roles | Think Easy Agency",
    description: "Your next mission starts here. Now hiring veterans as Brand Ambassadors and in-house team members.",
    images: [{ url: "/veterans/hero-flag-eagle.png", alt: "American flag with bald eagle illustration — Welcoming Veterans" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/veterans/hero-flag-eagle.png"],
  },
}

export default function HomePage() {
  return <CorporateHome />
}
