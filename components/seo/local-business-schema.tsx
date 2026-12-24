import { BUSINESS } from "@/lib/business"

/**
 * Sitewide structured data (JSON-LD) so Google understands who Think Easy is,
 * where it operates, how to contact it, what it sells, and any live seasonal
 * offers — key for local Map/Search ranking and rich results. Emits a single
 * @graph with the business (ProfessionalService), Organization, and WebSite
 * nodes. Rendered once in the root layout.
 */
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

/**
 * Convert a human day range like "Monday – Friday" into the array of full day
 * names schema.org expects for OpeningHoursSpecification.dayOfWeek. Falls back
 * to the raw string split on separators if it can't parse a clean range.
 */
function expandDayRange(days: string): string[] {
  const parts = days.split(/[–—-]/).map((p) => p.trim())
  const norm = (d: string) => WEEK.find((w) => w.toLowerCase().startsWith(d.slice(0, 3).toLowerCase()))
  if (parts.length === 2) {
    const start = WEEK.indexOf(norm(parts[0]) ?? "")
    const end = WEEK.indexOf(norm(parts[1]) ?? "")
    if (start !== -1 && end !== -1 && end >= start) {
      return WEEK.slice(start, end + 1)
    }
  }
  return days
    .split(/[,/]/)
    .map((d) => norm(d.trim()))
    .filter((d): d is string => Boolean(d))
}

export function LocalBusinessSchema() {
  const a = BUSINESS.address

  const business: Record<string, unknown> = {
    "@type": "ProfessionalService",
    "@id": `${BUSINESS.url}/#business`,
    name: BUSINESS.name,
    legalName: BUSINESS.legalName,
    description: BUSINESS.description,
    url: BUSINESS.url,
    ...(BUSINESS.phone ? { telephone: BUSINESS.phone } : {}),
    email: BUSINESS.email,
    image: `${BUSINESS.url}/images/think-easy-official.png`,
    logo: `${BUSINESS.url}/images/think-easy-official.png`,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      ...(a.street ? { streetAddress: a.street } : {}),
      addressLocality: a.city,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: BUSINESS.geo.lat,
      longitude: BUSINESS.geo.lng,
    },
    // Local service area + nationwide billboard coverage.
    areaServed: [
      ...BUSINESS.localAreas.map((name) => ({ "@type": "Place", name })),
      ...(BUSINESS.nationwide ? [{ "@type": "Country", name: "United States" }] : []),
    ],
    openingHoursSpecification: BUSINESS.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: expandDayRange(h.days),
      opens: h.open,
      closes: h.close,
    })),
    sameAs: Object.values(BUSINESS.social).filter(Boolean),
    makesOffer: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Mobile Vehicle Advertising",
          description: "Branded vehicle wrap advertising delivered through our ambassador driver network.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Billboard Advertising",
          description: "Digital and traditional billboard design and placement nationwide.",
        },
      },
    ],
  }

  const organization = {
    "@type": "Organization",
    "@id": `${BUSINESS.url}/#organization`,
    name: BUSINESS.name,
    legalName: BUSINESS.legalName,
    url: BUSINESS.url,
    email: BUSINESS.email,
    logo: {
      "@type": "ImageObject",
      url: `${BUSINESS.url}/images/think-easy-official.png`,
    },
    ...(BUSINESS.phone ? { telephone: BUSINESS.phone } : {}),
    sameAs: Object.values(BUSINESS.social).filter(Boolean),
  }

  const website = {
    "@type": "WebSite",
    "@id": `${BUSINESS.url}/#website`,
    url: BUSINESS.url,
    name: BUSINESS.name,
    description: BUSINESS.description,
    publisher: { "@id": `${BUSINESS.url}/#organization` },
    inLanguage: "en-US",
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": [business, organization, website],
  }

  return (
    <script
      type="application/ld+json"
      // JSON-LD is trusted, static content generated on the server.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
