/**
 * Presentation models — the single source of truth for every projection shown
 * in the client pitch deck (simulators, charts, reach map).
 *
 * IMPORTANT: These are ILLUSTRATIVE, industry-standard models, not guarantees.
 * They are labeled as projections everywhere they appear so the deck is
 * corporate-credible and legally safe. Swap in verified numbers here and the
 * whole deck updates. Real, contractual numbers (package prices, guaranteed
 * miles) come from lib/packages.ts and are treated as fact.
 */

/**
 * Impressions model for a driven vehicle wrap. Out-of-home industry bodies
 * (OAAA / Geopath) cite roughly 30k–70k daily views for an actively driven
 * wrap in a metro. We model from GUARANTEED miles using a deliberately
 * conservative per-mile figure so projections under-promise.
 */
export const IMPRESSIONS_PER_MILE = 600 // illustrative, conservative (urban OOH)

/** Billboard model for high-traffic placements (per board, per 4-week flight). */
export const BILLBOARD_IMPRESSIONS_PER_BOARD = 900_000 // illustrative

/** Illustrative media rate per billboard for a standard 4-week flight. */
export const BILLBOARD_EST_RATE_PER_BOARD = 1_800 // illustrative estimate

/** Standard billboard flight lengths (in 4-week cycles). */
export interface BillboardFlight {
  weeks: number
  label: string
}

export const BILLBOARD_FLIGHTS: BillboardFlight[] = [
  { weeks: 4, label: "4 weeks" },
  { weeks: 8, label: "8 weeks" },
  { weeks: 12, label: "12 weeks" },
  { weeks: 26, label: "26 weeks" },
  { weeks: 52, label: "52 weeks" },
]

/** Estimate billboard impressions across boards and flight length. */
export function estimateBillboardImpressions(boards: number, weeks: number): number {
  return Math.round(boards * BILLBOARD_IMPRESSIONS_PER_BOARD * (weeks / 4))
}

/** Each actively wrapped ambassador vehicle represents one driver earning role. */
export const JOBS_PER_VEHICLE = 1

/**
 * When a campaign scales into surrounding cities, each new market typically
 * needs a small local crew beyond the drivers (install, event staff, content).
 */
export const SUPPORT_JOBS_PER_MARKET = 2

/** Estimate monthly impressions from guaranteed miles. */
export function estimateImpressions(miles: number): number {
  return Math.round(miles * IMPRESSIONS_PER_MILE)
}

/** Cost per thousand impressions — the standard media efficiency metric. */
export function estimateCpm(monthlyCost: number, monthlyImpressions: number): number {
  if (monthlyImpressions <= 0) return 0
  return (monthlyCost / monthlyImpressions) * 1000
}

/**
 * High-traffic U.S. markets where Think Easy places billboard flights.
 * Coordinates are [lng, lat] for the reach map. dma = approx. daily
 * vehicle traffic exposure tier (illustrative).
 */
export interface ReachMarket {
  city: string
  state: string
  coordinates: [number, number]
  tier: "flagship" | "major" | "growth"
  /** Illustrative monthly billboard impressions in this market. */
  monthlyImpressions: number
}

export const REACH_MARKETS: ReachMarket[] = [
  { city: "New York", state: "NY", coordinates: [-74.006, 40.7128], tier: "flagship", monthlyImpressions: 4_200_000 },
  { city: "Los Angeles", state: "CA", coordinates: [-118.2437, 34.0522], tier: "flagship", monthlyImpressions: 3_900_000 },
  { city: "Chicago", state: "IL", coordinates: [-87.6298, 41.8781], tier: "flagship", monthlyImpressions: 2_800_000 },
  { city: "Houston", state: "TX", coordinates: [-95.3698, 29.7604], tier: "major", monthlyImpressions: 2_100_000 },
  { city: "Phoenix", state: "AZ", coordinates: [-112.074, 33.4484], tier: "major", monthlyImpressions: 1_600_000 },
  { city: "Atlanta", state: "GA", coordinates: [-84.388, 33.749], tier: "flagship", monthlyImpressions: 2_400_000 },
  { city: "Dallas", state: "TX", coordinates: [-96.797, 32.7767], tier: "major", monthlyImpressions: 2_000_000 },
  { city: "Miami", state: "FL", coordinates: [-80.1918, 25.7617], tier: "major", monthlyImpressions: 1_900_000 },
  { city: "Charlotte", state: "NC", coordinates: [-80.8431, 35.2271], tier: "growth", monthlyImpressions: 1_100_000 },
  { city: "Nashville", state: "TN", coordinates: [-86.7816, 36.1627], tier: "growth", monthlyImpressions: 950_000 },
  { city: "Albany", state: "GA", coordinates: [-84.1557, 31.5785], tier: "growth", monthlyImpressions: 420_000 },
  { city: "Orlando", state: "FL", coordinates: [-81.3792, 28.5383], tier: "major", monthlyImpressions: 1_500_000 },
  { city: "Denver", state: "CO", coordinates: [-104.9903, 39.7392], tier: "growth", monthlyImpressions: 1_050_000 },
  { city: "Seattle", state: "WA", coordinates: [-122.3321, 47.6062], tier: "major", monthlyImpressions: 1_400_000 },
]

/** Campaign length options and the multiplier effect of sustained frequency. */
export interface CampaignLength {
  months: number
  label: string
  /** Compounding brand-recall multiplier from sustained frequency (illustrative). */
  recallMultiplier: number
  note: string
}

export const CAMPAIGN_LENGTHS: CampaignLength[] = [
  { months: 1, label: "1 month", recallMultiplier: 1, note: "Launch burst — introduce the brand." },
  { months: 3, label: "3 months", recallMultiplier: 1.35, note: "Frequency builds recognition in-market." },
  { months: 6, label: "6 months", recallMultiplier: 1.7, note: "Brand becomes familiar; word-of-mouth compounds." },
  { months: 12, label: "12 months", recallMultiplier: 2.2, note: "Category ownership in your markets." },
]

/** Formats large numbers compactly, e.g. 4200000 -> "4.2M". */
export function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1)}K`
  return `${n}`
}
