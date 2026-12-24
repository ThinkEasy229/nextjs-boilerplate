import type { MetadataRoute } from "next"

import { BUSINESS } from "@/lib/business"

export default function robots(): MetadataRoute.Robots {
  const base = BUSINESS.url.replace(/\/$/, "")
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep private/authenticated areas out of search results.
      disallow: ["/dashboard", "/hr", "/leads", "/reviews", "/recruiter", "/design", "/sign-in", "/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
