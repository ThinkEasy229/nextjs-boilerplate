import type { MetadataRoute } from "next"

import { BUSINESS } from "@/lib/business"

/**
 * Public, crawlable pages. Authenticated/admin routes (dashboard, hr, leads,
 * reviews, recruiter, design, studio tools) are intentionally excluded — they
 * shouldn't appear in search results.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = BUSINESS.url.replace(/\/$/, "")
  const now = new Date()

  const routes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] =
    [
      { path: "/", priority: 1, changeFrequency: "weekly" },
      { path: "/free-mockup", priority: 0.9, changeFrequency: "monthly" },
      { path: "/work", priority: 0.8, changeFrequency: "monthly" },
      { path: "/billboards", priority: 0.8, changeFrequency: "monthly" },
      { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
      { path: "/refer", priority: 0.6, changeFrequency: "monthly" },
      { path: "/careers", priority: 0.7, changeFrequency: "weekly" },
      { path: "/apply", priority: 0.6, changeFrequency: "monthly" },
      { path: "/consultation", priority: 0.7, changeFrequency: "monthly" },
      { path: "/studio", priority: 0.7, changeFrequency: "monthly" },
      { path: "/training", priority: 0.4, changeFrequency: "monthly" },
      // Legal pages — must be crawlable and linked for ad-network review.
      { path: "/legal", priority: 0.4, changeFrequency: "yearly" },
      { path: "/legal/privacy-policy", priority: 0.4, changeFrequency: "yearly" },
      { path: "/legal/terms-of-service", priority: 0.4, changeFrequency: "yearly" },
      { path: "/legal/refund-cancellation", priority: 0.3, changeFrequency: "yearly" },
      { path: "/legal/acceptable-use", priority: 0.3, changeFrequency: "yearly" },
      { path: "/legal/dispute-resolution", priority: 0.3, changeFrequency: "yearly" },
    ]

  return routes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }))
}
