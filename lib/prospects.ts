/**
 * Prospecting list for Think Easy Agency sales outreach.
 *
 * IMPORTANT — data integrity:
 * Every business below is a REAL, publicly-listed company sourced from public
 * web research (Southwest Georgia + national fleet/OOH targets). We deliberately
 * DO NOT store guessed phone numbers, personal emails, or named decision-makers,
 * because cold-calling on fabricated contact data burns the brand. Instead each
 * record carries a `contactRole` (who to ask for) and a verified-search link that
 * opens live, current contact info for the rep to confirm before reaching out.
 * Where a record includes `publicContact`, that value is a REAL, publicly-listed
 * business line, procurement route, or address (never a guessed personal contact)
 * that the rep should still confirm is current before reaching out.
 *
 * Compliance note (not legal advice): calls are subject to TCPA / Do-Not-Call
 * and email to CAN-SPAM. Confirm DNC status before dialing.
 */

export type ProspectTier = "national" | "regional" | "local"
export type ProspectService = "wraps" | "billboards" | "both"

/**
 * Pipeline statuses. Defined here (client-safe, no server-only import) so both
 * the server data layer and the client console can share them.
 */
export const PROSPECT_STATUSES = ["new", "contacted", "quoted", "won", "lost", "not_interested"] as const

export type ProspectStatus = (typeof PROSPECT_STATUSES)[number]

export const PROSPECT_STATUS_LABELS: Record<ProspectStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
  not_interested: "Not interested",
}

/** A catalog prospect joined with its live pipeline state (client-safe shape). */
export interface PipelineProspect extends Prospect {
  status: ProspectStatus
  notes: string | null
  assigned_to: string | null
  updated_at: string | null
}

export interface Prospect {
  id: string
  name: string
  tier: ProspectTier
  industry: string
  location: string
  /** Why they're a fit for Think Easy — the rep's opening angle. */
  rationale: string
  /** Best-fit service to lead with. */
  service: ProspectService
  /** Who to ask for when you reach the business (role, not a fabricated name). */
  contactRole: string
  /** Optional REAL, publicly-listed business line / procurement route / address (verify before use). */
  publicContact?: string
  /** 0–100 fit score from industry + fleet/OOH potential (internal model). */
  fit: number
}

export const TIER_LABELS: Record<ProspectTier, string> = {
  national: "National / Corporate",
  regional: "Regional (multi-location)",
  local: "Local (home market)",
}

export const SERVICE_LABELS: Record<ProspectService, string> = {
  wraps: "Vehicle wraps",
  billboards: "Billboards",
  both: "Wraps + billboards",
}

/** Opens a live web search for the business so reps verify current contact info. */
export function contactSearchUrl(p: Prospect): string {
  const q = encodeURIComponent(`${p.name} ${p.location} contact phone`)
  return `https://www.google.com/search?q=${q}`
}

export const PROSPECTS: Prospect[] = [
  // ---- National / corporate (fleet-heavy + OOH strategic) ----
  {
    id: "sysco-albany",
    name: "Sysco (Albany distribution)",
    tier: "national",
    industry: "Foodservice distribution / logistics",
    location: "Albany, GA",
    rationale:
      "Large regional fleet already on SW Georgia roads daily; strong candidate for co-branded fleet graphics and recruiting-driver billboard campaigns.",
    service: "both",
    contactRole: "Regional Marketing / Fleet Manager",
    fit: 72,
  },
  {
    id: "ups-albany",
    name: "UPS (SW GA Regional Airport hub)",
    tier: "national",
    industry: "Logistics / air cargo",
    location: "Albany, GA",
    rationale:
      "Major logistics presence and constant local hiring — a fit for recruitment billboards in high-traffic corridors.",
    service: "billboards",
    contactRole: "District Talent / Communications",
    fit: 64,
  },
  {
    id: "pg-albany",
    name: "Procter & Gamble (Albany plant)",
    tier: "national",
    industry: "Consumer goods manufacturing",
    location: "Albany, GA",
    rationale:
      "Anchor employer with community-facing brand initiatives; billboard sponsorships and local hiring campaigns fit well.",
    service: "billboards",
    contactRole: "Plant Communications / Community Affairs",
    fit: 58,
  },
  {
    id: "molson-coors-albany",
    name: "Molson Coors (Albany brewery)",
    tier: "national",
    industry: "Beverage manufacturing",
    location: "Albany, GA",
    rationale:
      "Beverage brands lean heavily on OOH; high-impact billboard flights in flagship markets are a natural fit.",
    service: "billboards",
    contactRole: "Brand / Trade Marketing",
    fit: 60,
  },
  {
    id: "two-men-truck",
    name: "Two Men and a Truck (SW GA)",
    tier: "national",
    industry: "Moving franchise",
    location: "Lee County, GA",
    rationale:
      "Moving trucks are rolling billboards — a textbook wrap client, plus local awareness billboards to drive bookings.",
    service: "both",
    contactRole: "Franchise Owner / GM",
    fit: 88,
  },
  {
    id: "aflac",
    name: "Aflac",
    tier: "national",
    industry: "Insurance",
    location: "Columbus, GA (national)",
    rationale:
      "Georgia-based and already procures media buying, marketing & advertising services — one of our strongest early corporate approaches. Pitch a Georgia-to-national mobile OOH + billboard capability, opening with a defined regional pilot rather than a nationwide ask.",
    service: "both",
    contactRole: "Strategic Procurement / Supplier Gateway",
    publicContact: "Supplier Gateway (media buying, marketing & advertising category)",
    fit: 70,
  },
  {
    id: "verizon",
    name: "Verizon",
    tier: "national",
    industry: "Telecom / wireless",
    location: "National",
    rationale:
      "Lists Marketing and Advertising among supplier categories. Pitch multi-market physical visibility around wireless, home internet, new-store and product launches; position Think Easy as a small-business media supplier for mobile activation + billboard coordination.",
    service: "both",
    contactRole: "Small Business Supplier Accelerator / Procurement",
    publicContact: "SmallBizSupplierAccelerator@verizon.com",
    fit: 55,
  },
  {
    id: "tmobile",
    name: "T-Mobile",
    tier: "national",
    industry: "Telecom / wireless",
    location: "National",
    rationale:
      "Open supplier diversity / procurement route. Pitch market-specific wireless campaigns around retail, new offers, events and community activation — start with a 3–5 market mobile/billboard pilot, subject to confirmed ambassador capacity.",
    service: "both",
    contactRole: "Supplier Diversity / Procurement",
    publicContact: "supplierdiversity@t-mobile.com; supplier registration",
    fit: 54,
  },
  {
    id: "home-depot",
    name: "The Home Depot",
    tier: "national",
    industry: "Home-improvement retail",
    location: "Atlanta, GA (national)",
    rationale:
      "Lists Marketing & Communications as a non-merch supplier category. Pitch store-catchment campaigns: ambassador vehicles near selected stores + billboards for seasonal pushes (spring projects, storm prep, heating/cooling seasons, Pro initiatives).",
    service: "both",
    contactRole: "Non-Merchandising Supplier — Marketing & Communications",
    publicContact: "potential_suppliers@homedepot.com",
    fit: 58,
  },
  {
    id: "coca-cola",
    name: "The Coca-Cola Company",
    tier: "national",
    industry: "Beverage / CPG",
    location: "Atlanta, GA (national)",
    rationale:
      "Route through Supplier Diversity / registration (their ideas channel explicitly rejects unsolicited ad concepts). Pitch Think Easy as a media execution supplier — mobile OOH + billboards around retail markets, events and product pushes.",
    service: "both",
    contactRole: "Supplier Diversity / Procurement",
    publicContact: "supplierdiversity@coca-cola.com; supplier registration",
    fit: 52,
  },
  {
    id: "progressive",
    name: "Progressive",
    tier: "national",
    industry: "Insurance",
    location: "National",
    rationale:
      "Insurance is an excellent OOH category and Progressive runs an open supplier-registration process. Pitch multi-market brand awareness with vehicles + billboards, led by a controlled regional pilot that can scale on performance.",
    service: "both",
    contactRole: "Procurement / Prospective Supplier Registration",
    publicContact: "Supplier_Maintenance@progressive.com; supplier registration",
    fit: 60,
  },

  // ---- Regional (multi-location across SW GA) ----
  {
    id: "albany-air-hvac",
    name: "Albany Air Conditioning & Heating Company, Inc.",
    tier: "regional",
    industry: "HVAC (home services)",
    location: "Albany, GA (Albany / Leesburg / Tifton)",
    rationale:
      "30-day SW Georgia visibility campaign: ambassador vehicles circulating the Albany/Leesburg/Tifton service territory + optional billboard. Lead with seasonal HVAC demand, emergency-service awareness and staying visible in homeowner neighborhoods.",
    service: "both",
    contactRole: "Owner / VP Business Operations / Marketing",
    publicContact: "229-436-0341; business inquiry form on contact page",
    fit: 88,
  },
  {
    id: "remax-albany",
    name: "RE/MAX of Albany",
    tier: "regional",
    industry: "Real estate",
    location: "Albany, GA",
    rationale:
      "Real-estate visibility: agents and listings seen throughout the neighborhoods they're trying to own. Mobile vehicles + billboards around listings, agent recruiting, relocation and brand awareness.",
    service: "both",
    contactRole: "Broker/Owner / Marketing",
    publicContact: "229-434-1600; 1819 Dawson Rd., Albany",
    fit: 76,
  },
  {
    id: "flint-community-bank",
    name: "Flint Community Bank",
    tier: "regional",
    industry: "Community banking",
    location: "Albany / Lee County, GA",
    rationale:
      "Community-presence angle (not just an ad): mortgage, business-banking and brand-awareness campaigns using ambassador vehicles around Albany/Lee County plus a high-visibility billboard.",
    service: "both",
    contactRole: "President / Marketing / Community Relations",
    publicContact: "229-903-1400; suggestions@flint.bank",
    fit: 70,
  },
  {
    id: "phoebe-putney",
    name: "Phoebe Putney Health System",
    tier: "regional",
    industry: "Healthcare",
    location: "Albany, GA (regional)",
    rationale:
      "Regional healthcare leader — pitch service-line campaigns (urgent care, women's services, specialty care, recruitment, new facilities) rather than generic hospital branding; billboards + shuttle/fleet wraps build trust and reach.",
    service: "both",
    contactRole: "Marketing & Communications Director",
    publicContact: "229-312-2148 (direct to Marketing & Communications)",
    fit: 78,
  },
  {
    id: "mitchell-cdjr",
    name: "Mitchell County Chrysler Dodge Jeep Ram",
    tier: "regional",
    industry: "Auto dealership",
    location: "Camilla / Pelham, GA",
    rationale:
      "Dealers are heavy, recurring advertisers; billboards for inventory/offers and demo-vehicle wraps deliver strong ROI.",
    service: "both",
    contactRole: "GM / Marketing Manager",
    fit: 90,
  },
  {
    id: "mitchell-motors",
    name: "Mitchell County Motors, Inc.",
    tier: "regional",
    industry: "Auto dealership",
    location: "Pelham, GA",
    rationale: "Used-auto dealer that benefits from steady local billboard presence and lot/demo vehicle wraps.",
    service: "both",
    contactRole: "Owner / Sales Manager",
    fit: 85,
  },
  {
    id: "flint-river-ford",
    name: "Flint River Ford",
    tier: "regional",
    industry: "Auto dealership",
    location: "Camilla, GA",
    rationale:
      "Home-market Ford dealer — high-frequency advertiser; pair offer billboards with a branded demo-fleet wrap program.",
    service: "both",
    contactRole: "GM / Marketing Manager",
    fit: 89,
  },
  {
    id: "destiny-fitness",
    name: "Destiny Fitness",
    tier: "regional",
    industry: "Fitness",
    location: "Moultrie & Tifton, GA",
    rationale:
      "Multi-location gym — memberships are won on local awareness; billboards + branded staff/van wraps drive sign-ups.",
    service: "both",
    contactRole: "Owner / Marketing Lead",
    fit: 80,
  },
  {
    id: "sw-oral-surgery",
    name: "Southwest Oral & Maxillofacial Surgery",
    tier: "regional",
    industry: "Healthcare / dental specialty",
    location: "Albany, Thomasville, Moultrie, Tifton",
    rationale:
      "Four-market specialty practice; billboards build referral-area awareness across all locations.",
    service: "billboards",
    contactRole: "Practice Administrator",
    fit: 72,
  },
  {
    id: "quickfix-care",
    name: "QuickFix Family Convenient Care",
    tier: "regional",
    industry: "Urgent care",
    location: "Albany & Americus, GA",
    rationale:
      "Urgent care lives on 'closest/fastest' local awareness — high-traffic billboards + wrapped courier vehicles fit perfectly.",
    service: "both",
    contactRole: "Owner / Operations Manager",
    fit: 82,
  },
  {
    id: "hodges-jewelry",
    name: "Hodges Jewelry Company",
    tier: "regional",
    industry: "Retail / jewelry",
    location: "Pelham & Camilla, GA",
    rationale: "Seasonal, high-margin retail — strong candidate for holiday billboard flights and storefront campaigns.",
    service: "billboards",
    contactRole: "Owner",
    fit: 68,
  },

  // ---- Local (Camilla / Mitchell County home market) ----
  {
    id: "b-and-b-electrical",
    name: "B&B Electrical Contractors",
    tier: "local",
    industry: "Electrical (home services)",
    location: "Albany, GA",
    rationale:
      "Geographically concentrated customer base makes neighborhood-driving ambassador vehicles a strong fit. Pitch a local awareness campaign around generators, electrical upgrades and EV charging.",
    service: "both",
    contactRole: "Owner / General Manager / Marketing",
    publicContact: "229-435-0287; 1008 W Broad Ave., Albany",
    fit: 84,
  },
  {
    id: "jack-delk-hvac",
    name: "Jack Delk Heating & Cooling",
    tier: "local",
    industry: "HVAC (home services)",
    location: "Camilla, GA",
    rationale:
      "Service trucks in neighborhoods all day = daily local impressions. Home services are the #1 ROI fit for wraps.",
    service: "wraps",
    contactRole: "Owner",
    fit: 95,
  },
  {
    id: "burnetts-hvac",
    name: "Burnett's Heating & Cooling",
    tier: "local",
    industry: "HVAC (home services)",
    location: "Camilla, GA",
    rationale: "Fleet-based HVAC — wrap the trucks to turn every service call into a moving ad.",
    service: "wraps",
    contactRole: "Owner",
    fit: 93,
  },
  {
    id: "camilla-hvac",
    name: "Camilla Heating & Cooling",
    tier: "local",
    industry: "HVAC (home services)",
    location: "Camilla, GA",
    rationale: "Hometown HVAC brand — wraps reinforce local trust and top-of-mind recall.",
    service: "wraps",
    contactRole: "Owner",
    fit: 92,
  },
  {
    id: "worth-air-hvac",
    name: "Worth Air Heating & Cooling",
    tier: "local",
    industry: "HVAC (home services)",
    location: "Camilla area, GA",
    rationale: "Service-area HVAC company; wrapped vehicles expand reach across the county at no per-impression cost.",
    service: "wraps",
    contactRole: "Owner",
    fit: 90,
  },
  {
    id: "smithwick-plumbing",
    name: "Smithwick Plumbing",
    tier: "local",
    industry: "Plumbing (home services)",
    location: "Camilla, GA",
    rationale: "Plumbing vans are ideal wrap canvases; consistent neighborhood presence drives call volume.",
    service: "wraps",
    contactRole: "Owner",
    fit: 92,
  },
  {
    id: "brown-construction",
    name: "Brown Construction Plumbing & Electric",
    tier: "local",
    industry: "Plumbing / electrical / construction",
    location: "Camilla, GA",
    rationale: "Multi-trade fleet — a wrap program across trucks maximizes visibility on job sites and roads.",
    service: "wraps",
    contactRole: "Owner",
    fit: 90,
  },
  {
    id: "brumbley-plumbing",
    name: "Brumbley Plumbing Company",
    tier: "local",
    industry: "Plumbing (home services)",
    location: "Mitchell County, GA",
    rationale: "Local plumbing brand; wraps convert daily driving into recurring local advertising.",
    service: "wraps",
    contactRole: "Owner",
    fit: 88,
  },
  {
    id: "beckwith-plumbing",
    name: "Beckwith Plumbing Co",
    tier: "local",
    industry: "Plumbing (home services)",
    location: "Mitchell County, GA",
    rationale: "Service-truck fleet — prime wrap candidate for neighborhood-level awareness.",
    service: "wraps",
    contactRole: "Owner",
    fit: 87,
  },
  {
    id: "swga-plumbing",
    name: "Southwest Georgia Plumbing",
    tier: "local",
    industry: "Plumbing (home services)",
    location: "Southwest Georgia",
    rationale: "Regional-name plumber; wraps + a corridor billboard reinforce a wider service area.",
    service: "both",
    contactRole: "Owner",
    fit: 86,
  },
  {
    id: "safeaire",
    name: "SafeAire Heating, Cooling & Plumbing",
    tier: "regional",
    industry: "HVAC + plumbing (home services)",
    location: "Albany, GA (serves South GA)",
    rationale:
      "Regional home-services saturation: multiple ambassador vehicles across selected service areas plus a billboard near high-traffic corridors. Pitch cooling, heating and plumbing campaigns by season.",
    service: "both",
    contactRole: "General Manager / Marketing",
    publicContact: "229-795-0094; 3199 Palmyra Rd., Albany",
    fit: 90,
  },
  {
    id: "hood-roofing",
    name: "Hood Roofing & Construction",
    tier: "local",
    industry: "Roofing / construction",
    location: "Camilla, GA",
    rationale: "Roofers work storm-season demand spikes — wraps + timely billboards capture urgent local intent.",
    service: "both",
    contactRole: "Owner",
    fit: 89,
  },
  {
    id: "southern-urethane",
    name: "Southern Urethane Roofing",
    tier: "local",
    industry: "Commercial roofing",
    location: "Camilla, GA",
    rationale: "Commercial roofing fleet; wraps build credibility on job sites and highways between jobs.",
    service: "wraps",
    contactRole: "Owner",
    fit: 84,
  },
  {
    id: "janice-smith-realty",
    name: "Janice Smith Realty LLC",
    tier: "local",
    industry: "Real estate",
    location: "Camilla, GA",
    rationale: "Agents win on local recognition — a branded vehicle wrap + a well-placed billboard build agent authority.",
    service: "both",
    contactRole: "Broker / Owner",
    fit: 74,
  },
  {
    id: "durpo-realty",
    name: "Durpo Realty Associates",
    tier: "local",
    industry: "Real estate",
    location: "Camilla, GA",
    rationale: "Local listings brokerage; consistent billboard presence keeps them top-of-mind for buyers and sellers.",
    service: "billboards",
    contactRole: "Broker / Owner",
    fit: 72,
  },
]

/** Sorted highest-fit first — the order reps should work the list. */
export function prospectsByPriority(): Prospect[] {
  return [...PROSPECTS].sort((a, b) => b.fit - a.fit)
}
