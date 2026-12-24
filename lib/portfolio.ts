// Case-study / portfolio content for the public /work page.
// These are illustrative example projects for launch. Replace the copy and
// swap in real client photos as you complete campaigns.
//
// Positioning: Think Easy Agency is an ADVERTISING agency. Wrap case studies
// describe campaigns that run on our vetted Brand Ambassador driver network —
// not a body shop wrapping a client's own vehicle.

export type CaseCategory = "wrap" | "billboard"

export interface CaseStudy {
  slug: string
  category: CaseCategory
  client: string
  industry: string
  location: string
  image: string
  imageAlt: string
  headline: string
  challenge: string
  solution: string
  results: string[]
  quote?: { text: string; attribution: string }
  featured?: boolean
}

// NOTE: metrics below are representative examples for presentation. Swap in
// your real numbers as you gather them from clients.
export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "riverside-plumbing-network",
    category: "wrap",
    client: "Riverside Plumbing Co.",
    industry: "Home services",
    location: "Camilla, GA",
    image: "/portfolio/campaign-plumbing-network.png",
    imageAlt:
      "Four different everyday cars driven by local Brand Ambassadors, each carrying the same Riverside Plumbing advertisement",
    headline: "A citywide ad campaign running on local drivers' cars",
    challenge:
      "Riverside relied on word of mouth and wanted the phone ringing across Camilla without paying for radio or print that's hard to measure.",
    solution:
      "We designed one glance-readable ad with an oversized phone number and placed it on a network of Brand Ambassador drivers who already commute the busiest routes in town. Every mile was GPS-verified and reported back weekly.",
    results: [
      "Ad seen across every major corridor in the service area",
      "Calls attributed to 'saw your ad on a car' rose sharply",
      "Weekly mileage and coverage reports for every driver",
    ],
    quote: {
      text: "We didn't wrap a single truck of our own, and people still see our name everywhere they drive.",
      attribution: "Owner, Riverside Plumbing Co.",
    },
    featured: true,
  },
  {
    slug: "el-camino-tacos-rideshare",
    category: "wrap",
    client: "El Camino Tacos",
    industry: "Food & beverage",
    location: "Southwest Georgia",
    image: "/portfolio/campaign-tacos-rideshare.png",
    imageAlt:
      "Rideshare cars at a festival entrance, each carrying a red and yellow El Camino Tacos advertisement",
    headline: "Festival-weekend ads that delivered the crowd",
    challenge:
      "A new food vendor needed festival-goers to find them in a crowded lineup — fast, and only for one weekend.",
    solution:
      "We ran a short-flight wrap campaign on rideshare Brand Ambassadors dropping riders off at the festival gates, with one simple message: where to find the tacos.",
    results: [
      "Ads in front of thousands of attendees at drop-off",
      "Longer lines on the busiest festival nights",
      "Campaign live in days, removed cleanly after the event",
    ],
    featured: true,
  },
  {
    slug: "greenline-landscaping-swarm",
    category: "wrap",
    client: "GreenLine Landscaping",
    industry: "Landscaping",
    location: "Camilla, GA",
    image: "/portfolio/campaign-landscaping-swarm.png",
    imageAlt:
      "Aerial view of several commuter cars across a neighborhood, all carrying the same GreenLine Landscaping advertisement",
    headline: "Neighborhood saturation for spring booking season",
    challenge:
      "GreenLine wanted to own its target neighborhoods before spring bookings opened, without door-hangers or mailers.",
    solution:
      "We matched the campaign to Brand Ambassadors who live and drive in those exact neighborhoods, and tracked coverage street by street so the client could see where their ad ran.",
    results: [
      "Repeated daily exposure in the client's highest-value zip codes",
      "Coverage map showing every neighborhood reached",
      "Spring schedule booked earlier than the prior year",
    ],
  },
  {
    slug: "ironclad-gym-billboard",
    category: "billboard",
    client: "Ironclad Fitness",
    industry: "Fitness",
    location: "I-75 corridor",
    image: "/portfolio/case-billboard-highway.png",
    imageAlt: "Digital highway billboard advertising a local gym at golden hour",
    headline: "A New-Year push that filled the sign-up funnel",
    challenge:
      "A local gym wanted a big, unmissable January campaign to drive membership sign-ups.",
    solution:
      "We placed a high-impression digital bulletin on the busiest nearby interstate and designed a single bold message with one clear call to action.",
    results: [
      "Hundreds of thousands of daily impressions",
      "Spike in trial sign-ups during the campaign window",
      "Brand awareness that outlasted the flight",
    ],
    featured: true,
  },
  {
    slug: "hartwell-realty-premium",
    category: "wrap",
    client: "Hartwell Realty Group",
    industry: "Real estate",
    location: "Camilla, GA",
    image: "/portfolio/campaign-realty-premium.png",
    imageAlt:
      "Two premium ambassador vehicles parked outside an open house, each with an elegant Hartwell Realty door advertisement",
    headline: "Premium-vehicle ads for an upscale audience",
    challenge:
      "A top-producing brokerage wanted advertising that felt premium and reached buyers in high-end neighborhoods.",
    solution:
      "We placed tasteful door-panel ads on our Premium Vehicle Brand Ambassadors and staged them at open houses and upscale venues on weekend timelines.",
    results: [
      "Brand seen by the right buyers at every open house",
      "Premium image without the client owning a single wrapped car",
    ],
  },
  {
    slug: "magnolia-kitchen-billboard",
    category: "billboard",
    client: "Magnolia Kitchen",
    industry: "Restaurant",
    location: "Downtown",
    image: "/portfolio/case-billboard-downtown.png",
    imageAlt: "Downtown bulletin billboard advertising a local restaurant",
    headline: "Downtown visibility that drives foot traffic",
    challenge:
      "A downtown restaurant wanted to reach the daily flow of pedestrians and drivers nearby.",
    solution:
      "We booked a classic bulletin in the heart of downtown and designed a clean, appetite-driving creative with the location and hours front and center.",
    results: [
      "Steady lift in walk-in traffic",
      "Stronger top-of-mind awareness in the local market",
    ],
  },
]

export function featuredCases(): CaseStudy[] {
  return CASE_STUDIES.filter((c) => c.featured)
}
