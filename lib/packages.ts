/**
 * Marketing package catalog — the single source of truth for client-facing
 * campaign packages and pricing. Both the home page pricing section and the
 * AI assistant read from this file so quotes and marketing copy never drift.
 *
 * "Packages" here are what BRANDS buy from Think Easy Agency: paid advertising
 * campaigns delivered through the Brand Ambassador Network (wrapped vehicles,
 * local event activations, and verified campaign content).
 */

export interface CampaignPackage {
  id: string
  name: string
  tagline: string
  /** Numeric monthly price in USD, or null for custom/quote-based tiers. */
  priceMonthly: number | null
  /** Display string used in UI and spoken by the assistant. */
  priceLabel: string
  /** Short unit qualifier, e.g. "per month". */
  priceUnit: string
  featured: boolean
  bestFor: string
  features: string[]
}

export const CAMPAIGN_PACKAGES: CampaignPackage[] = [
  {
    id: "local-spark",
    name: "Local Spark",
    tagline: "Get your brand moving in one market.",
    priceMonthly: 1500,
    priceLabel: "$1,500",
    priceUnit: "per month",
    featured: false,
    bestFor: "Small businesses and single-location brands testing vehicle advertising.",
    features: [
      "1 professionally wrapped ambassador vehicle",
      "1 metro market of your choice",
      "~1,500 guaranteed miles per month",
      "Monthly impression & route report",
      "Design and wrap production included",
    ],
  },
  {
    id: "city-buzz",
    name: "City Buzz",
    tagline: "Own your city with vehicles and live events.",
    priceMonthly: 4500,
    priceLabel: "$4,500",
    priceUnit: "per month",
    featured: true,
    bestFor: "Growing brands that want steady visibility plus on-the-ground activations.",
    features: [
      "Up to 3 wrapped ambassador vehicles",
      "1 market with priority ambassador matching",
      "1 local event activation each month",
      "~5,000 guaranteed miles per month",
      "Bi-weekly performance reporting",
      "Design and wrap production included",
    ],
  },
  {
    id: "metro-takeover",
    name: "Metro Takeover",
    tagline: "A managed, multi-market campaign at fleet scale.",
    priceMonthly: null,
    priceLabel: "Custom",
    priceUnit: "quote-based",
    featured: false,
    bestFor: "Regional and national brands running multi-market, content-driven campaigns.",
    features: [
      "5+ wrapped vehicles across multiple markets",
      "Content-creator ambassadors (verified photo & video)",
      "Multiple event activations per month",
      "Dedicated campaign manager",
      "Weekly analytics and creative optimization",
      "Custom mileage and market targeting",
    ],
  },
]

/**
 * One-time production & setup base fee to launch a wrap or billboard campaign.
 * Covers creative design, print/production, and professional installation
 * before monthly media begins. This is REAL, contractual pricing.
 */
export const WRAP_BILLBOARD_BASE_FEE = 2000
export const WRAP_BILLBOARD_BASE_FEE_LABEL = "$2,000"

/** High-traffic billboard formats Think Easy places nationwide. */
export interface BillboardFormat {
  name: string
  description: string
  bestFor: string
}

export const BILLBOARD_FORMATS: BillboardFormat[] = [
  {
    name: "Highway Bulletins",
    description: "Large-format static boards along interstates and major arteries for maximum dwell time.",
    bestFor: "Sustained brand awareness in a corridor.",
  },
  {
    name: "Digital Billboards",
    description: "Premium rotating LED displays with creative you can update on the fly, day-parted for peak traffic.",
    bestFor: "Time-sensitive offers and multi-message flights.",
  },
  {
    name: "Spectaculars",
    description: "Oversized landmark placements in iconic, high-density destinations.",
    bestFor: "Making a statement in flagship markets.",
  },
  {
    name: "Transit & Street-Level",
    description: "Junior posters and transit boards in dense commuter and pedestrian zones.",
    bestFor: "Frequency in walkable, high-footfall neighborhoods.",
  },
]

/** Optional add-ons brands can attach to any package. */
export const CAMPAIGN_ADDONS: { name: string; priceLabel: string; description: string }[] = [
  {
    name: "Extra wrapped vehicle",
    priceLabel: "$900 / mo",
    description: "Add another ambassador vehicle to any active package.",
  },
  {
    name: "Additional event activation",
    priceLabel: "$750 / event",
    description: "Staffed appearance with a wrapped vehicle at a local event.",
  },
  {
    name: "Content creation pack",
    priceLabel: "$600 / mo",
    description: "Ongoing photo and short-form video capture from your ambassadors.",
  },
  {
    name: "Digital rooftop display",
    priceLabel: "Custom",
    description: "Add a lit, GPS-targeted double-sided LED rooftop screen to any vehicle. Quote-based.",
  },
]

/**
 * Digital rooftop (car-top) advertising displays — lit, double-sided LED
 * screens mounted on ambassador vehicles, with day-parted and geo-targeted
 * creative. Pricing is quote-based (hardware + install + monthly media), so no
 * fixed numbers are published here. See the internal rate guide for research
 * benchmarks used to build quotes.
 */
export interface RooftopFormat {
  name: string
  description: string
  bestFor: string
}

export const DIGITAL_ROOFTOP_FORMATS: RooftopFormat[] = [
  {
    name: "Standard LED Car-Top",
    description: "Double-sided illuminated rooftop screen with static or looping creative, visible day and night.",
    bestFor: "Always-on brand awareness layered on top of a wrap campaign.",
  },
  {
    name: "GPS Geo-Targeted Display",
    description: "Location-aware creative that changes by neighborhood, venue, or zip using the vehicle's GPS.",
    bestFor: "Hyper-local offers and store-radius targeting.",
  },
  {
    name: "Day-Parted Programmatic",
    description: "Scheduled and dynamically rotated messaging by time of day, weather, or live campaign flights.",
    bestFor: "Time-sensitive promos and multi-message programmatic buys.",
  },
]

/**
 * Compact, plain-text catalog the assistant can read verbatim. Keeping this
 * derived from the same data guarantees spoken quotes match the website.
 */
export function packagesForPrompt(): string {
  const tiers = CAMPAIGN_PACKAGES.map((p) => {
    const price = p.priceMonthly ? `${p.priceLabel} ${p.priceUnit}` : `${p.priceLabel} (${p.priceUnit})`
    return [
      `- ${p.name} — ${price}. ${p.tagline}`,
      `  Best for: ${p.bestFor}`,
      `  Includes: ${p.features.join("; ")}.`,
    ].join("\n")
  }).join("\n")

  const addons = CAMPAIGN_ADDONS.map((a) => `- ${a.name}: ${a.priceLabel} — ${a.description}`).join("\n")

  const rooftop = DIGITAL_ROOFTOP_FORMATS.map((r) => `- ${r.name} — ${r.description} Best for: ${r.bestFor}`).join("\n")

  return `CAMPAIGN PACKAGES (what brands buy):\n${tiers}\n\nADD-ONS:\n${addons}\n\nDIGITAL ROOFTOP DISPLAYS (car-top LED screens, quote-based pricing):\n${rooftop}`
}
