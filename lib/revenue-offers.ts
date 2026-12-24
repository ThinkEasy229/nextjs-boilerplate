export type RevenueOffer = {
  id: string
  name: string
  description: string
  priceInCents: number
  mode: "payment" | "subscription"
  interval?: "month"
  features: string[]
}

export const CONSULTATION_CREDIT_DAYS = 90
export const CONSULTATION_PROJECT_MINIMUM_CENTS = 250000

export type OutdoorOffer = {
  id: string
  name: string
  startingPriceInCents: number
  cadence: "project" | "month"
  excludedCosts: string
  description: string
}

export const OUTDOOR_OFFERS: OutdoorOffer[] = [
  { id: "strategy-market-planning", name: "Strategy & market planning", startingPriceInCents: 150000, cadence: "project", excludedCosts: "Media and production are separate.", description: "Audience, market, placement, creative, and measurement planning for an accountable campaign." },
  { id: "billboard-launch", name: "Billboard campaign launch", startingPriceInCents: 350000, cadence: "project", excludedCosts: "Media spend, permits, and production are separate.", description: "Launch management for static or digital placements, from market selection through creative coordination." },
  { id: "mobile-billboard", name: "Mobile billboard campaign", startingPriceInCents: 250000, cadence: "project", excludedCosts: "Vehicle and media costs are separate.", description: "Campaign setup, route thinking, creative direction, and activation planning for a mobile presence." },
  { id: "vehicle-wrap-management", name: "Vehicle wrap campaign management", startingPriceInCents: 200000, cadence: "project", excludedCosts: "Printing, production, and installation are separate.", description: "Creative and production management for a branded vehicle or fleet rollout." },
  { id: "campaign-coordination", name: "Ongoing campaign coordination", startingPriceInCents: 75000, cadence: "month", excludedCosts: "Media, printing, installation, and production are separate.", description: "Monthly coordination for active outdoor campaigns, vendors, assets, schedules, and reporting." },
]

export const REVENUE_OFFERS: RevenueOffer[] = [
  {
    id: "strategy-consultation",
    name: "Paid Strategy Consultation",
    description: "A focused 60-minute strategy session with a written action brief. Fully credited toward a qualifying project booked within 90 days.",
    priceInCents: 25000,
    mode: "payment",
    features: ["60-minute working session", "Written priorities and next steps", "$250 credit on projects of $2,500+"]
  },
  {
    id: "local-presence",
    name: "Local Presence Retainer",
    description: "Consistent content and campaign support for businesses building dependable local visibility.",
    priceInCents: 150000,
    mode: "subscription",
    interval: "month",
    features: ["Monthly campaign planning", "8 social content assets", "Performance summary"]
  },
  {
    id: "growth-engine",
    name: "Growth Engine Retainer",
    description: "A broader monthly content system for businesses ready to increase lead volume and creative output.",
    priceInCents: 275000,
    mode: "subscription",
    interval: "month",
    features: ["Biweekly strategy", "16 social content assets", "One campaign concept", "Monthly optimization review"]
  },
  {
    id: "market-leader",
    name: "Market Leader Retainer",
    description: "High-touch creative direction and campaign coordination for established regional brands.",
    priceInCents: 500000,
    mode: "subscription",
    interval: "month",
    features: ["Weekly strategy access", "24 content assets", "Campaign creative direction", "Priority production scheduling"]
  }
]

export function getRevenueOffer(id: string) {
  return REVENUE_OFFERS.find((offer) => offer.id === id)
}

export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100)
}
