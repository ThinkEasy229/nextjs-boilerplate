import type { LucideIcon } from "lucide-react"

/**
 * US billboard catalog for the Billboard Lab.
 *
 * Coverage: all 50 states + DC, each with high-visibility / high-traffic
 * locations along major interstates, downtown cores, airports, and landmark
 * districts. Both digital and traditional inventory is represented.
 *
 * Dimensions and impression figures are industry-standard OOH estimates for
 * planning purposes (actual availability + specs are confirmed at booking).
 */

export type BillboardType = "digital" | "traditional"

/** Standard OOH formats with their canonical dimensions. */
export interface BillboardFormat {
  id: string
  name: string
  type: BillboardType
  widthFt: number
  heightFt: number
  /** Digital panels only. */
  resolution?: string
  blurb: string
}

export const BILLBOARD_FORMATS: Record<string, BillboardFormat> = {
  bulletin: {
    id: "bulletin",
    name: "Bulletin",
    type: "traditional",
    widthFt: 48,
    heightFt: 14,
    blurb: "The classic highway giant — maximum reach along interstates.",
  },
  "mega-bulletin": {
    id: "mega-bulletin",
    name: "Mega Bulletin",
    type: "traditional",
    widthFt: 60,
    heightFt: 20,
    blurb: "Oversized landmark bulletin for premium high-speed corridors.",
  },
  poster: {
    id: "poster",
    name: "30-Sheet Poster",
    type: "traditional",
    widthFt: 24,
    heightFt: 12,
    blurb: "Workhorse city format for arterial roads and commuter routes.",
  },
  junior: {
    id: "junior",
    name: "Junior Poster",
    type: "traditional",
    widthFt: 12,
    heightFt: 6,
    blurb: "Neighborhood-level board for dense urban visibility.",
  },
  wallscape: {
    id: "wallscape",
    name: "Wallscape",
    type: "traditional",
    widthFt: 50,
    heightFt: 30,
    blurb: "Building-mounted spectacular that dominates downtown streetscapes.",
  },
  "digital-bulletin": {
    id: "digital-bulletin",
    name: "Digital Bulletin",
    type: "digital",
    widthFt: 48,
    heightFt: 14,
    resolution: "1920×560",
    blurb: "Full-motion LED bulletin with rotating spots on major highways.",
  },
  "digital-poster": {
    id: "digital-poster",
    name: "Digital Poster",
    type: "digital",
    widthFt: 24,
    heightFt: 12,
    resolution: "1080×540",
    blurb: "Dynamic city-level LED for downtown and transit hubs.",
  },
  "digital-spectacular": {
    id: "digital-spectacular",
    name: "Digital Spectacular",
    type: "digital",
    widthFt: 68,
    heightFt: 42,
    resolution: "3840×2160",
    blurb: "Iconic 4K landmark display in the highest-traffic destinations.",
  },
}

export interface Billboard {
  id: string
  name: string
  city: string
  /** Format key into BILLBOARD_FORMATS. */
  formatId: string
  /** Estimated daily impressions (people reached per day). */
  dailyImpressions: number
  /** Short description of the location's visibility. */
  location: string
}

export interface BillboardState {
  code: string
  name: string
  billboards: Billboard[]
}

/** Helper to keep the dataset compact + consistent. */
function bb(
  id: string,
  name: string,
  city: string,
  formatId: string,
  dailyImpressions: number,
  location: string,
): Billboard {
  return { id, name, city, formatId, dailyImpressions, location }
}

export const BILLBOARD_STATES: BillboardState[] = [
  {
    code: "AL",
    name: "Alabama",
    billboards: [
      bb("al-1", "I-65 Birmingham Gateway", "Birmingham", "digital-bulletin", 210000, "I-65 at Malfunction Junction"),
      bb("al-2", "Downtown Montgomery Bulletin", "Montgomery", "bulletin", 120000, "I-85 downtown approach"),
      bb("al-3", "Mobile Bayway Poster", "Mobile", "digital-poster", 95000, "I-10 Bayway commuter route"),
    ],
  },
  {
    code: "AK",
    name: "Alaska",
    billboards: [
      bb("ak-1", "Anchorage Glenn Hwy Board", "Anchorage", "bulletin", 78000, "Glenn Highway commuter corridor"),
      bb("ak-2", "Fairbanks Airport Poster", "Fairbanks", "poster", 32000, "Airport Way retail district"),
    ],
  },
  {
    code: "AZ",
    name: "Arizona",
    billboards: [
      bb("az-1", "Phoenix I-10 Broadway Curve", "Phoenix", "digital-spectacular", 380000, "I-10 Broadway Curve"),
      bb("az-2", "Scottsdale Loop 101 Digital", "Scottsdale", "digital-bulletin", 240000, "Loop 101 entertainment corridor"),
      bb("az-3", "Tucson I-19 Bulletin", "Tucson", "bulletin", 130000, "I-19 / I-10 interchange"),
      bb("az-4", "Tempe Mill Ave Wallscape", "Tempe", "wallscape", 110000, "Mill Avenue district"),
    ],
  },
  {
    code: "AR",
    name: "Arkansas",
    billboards: [
      bb("ar-1", "Little Rock I-30 Digital", "Little Rock", "digital-bulletin", 165000, "I-30 downtown corridor"),
      bb("ar-2", "Fayetteville I-49 Bulletin", "Fayetteville", "bulletin", 98000, "I-49 university approach"),
    ],
  },
  {
    code: "CA",
    name: "California",
    billboards: [
      bb("ca-1", "Sunset Strip Spectacular", "Los Angeles", "digital-spectacular", 520000, "Sunset Blvd, West Hollywood"),
      bb("ca-2", "Times Square of the West", "Los Angeles", "wallscape", 460000, "Downtown LA financial district"),
      bb("ca-3", "I-405 Sepulveda Digital", "Los Angeles", "digital-bulletin", 410000, "I-405 Sepulveda Pass"),
      bb("ca-4", "SF Bay Bridge Approach", "San Francisco", "digital-bulletin", 350000, "I-80 Bay Bridge approach"),
      bb("ca-5", "San Diego I-5 Bulletin", "San Diego", "bulletin", 280000, "I-5 downtown / airport"),
      bb("ca-6", "Sacramento Capitol Poster", "Sacramento", "digital-poster", 190000, "Capitol Mall district"),
    ],
  },
  {
    code: "CO",
    name: "Colorado",
    billboards: [
      bb("co-1", "Denver I-25 Speer Digital", "Denver", "digital-spectacular", 330000, "I-25 at Speer Blvd"),
      bb("co-2", "Colorado Springs I-25 Bulletin", "Colorado Springs", "bulletin", 150000, "I-25 downtown approach"),
      bb("co-3", "Boulder Pearl St Wallscape", "Boulder", "wallscape", 90000, "Pearl Street Mall"),
    ],
  },
  {
    code: "CT",
    name: "Connecticut",
    billboards: [
      bb("ct-1", "Hartford I-84 Digital", "Hartford", "digital-bulletin", 175000, "I-84 downtown interchange"),
      bb("ct-2", "New Haven I-95 Bulletin", "New Haven", "bulletin", 160000, "I-95 harbor corridor"),
    ],
  },
  {
    code: "DE",
    name: "Delaware",
    billboards: [
      bb("de-1", "Wilmington I-95 Digital", "Wilmington", "digital-bulletin", 185000, "I-95 downtown corridor"),
      bb("de-2", "Dover Route 1 Bulletin", "Dover", "bulletin", 82000, "Route 1 beach traffic corridor"),
    ],
  },
  {
    code: "DC",
    name: "District of Columbia",
    billboards: [
      bb("dc-1", "Capitol Gateway Wallscape", "Washington", "wallscape", 300000, "Massachusetts Ave NW"),
      bb("dc-2", "Union Station Digital", "Washington", "digital-poster", 240000, "Union Station transit hub"),
    ],
  },
  {
    code: "FL",
    name: "Florida",
    billboards: [
      bb("fl-1", "Miami I-95 Spectacular", "Miami", "digital-spectacular", 480000, "I-95 downtown / Brickell"),
      bb("fl-2", "Orlando I-4 Digital", "Orlando", "digital-bulletin", 360000, "I-4 tourist corridor"),
      bb("fl-3", "Tampa Selmon Bulletin", "Tampa", "bulletin", 240000, "Selmon Expressway downtown"),
      bb("fl-4", "Jacksonville I-95 Bulletin", "Jacksonville", "bulletin", 200000, "I-95 downtown bridge"),
      bb("fl-5", "Fort Lauderdale Beach Wallscape", "Fort Lauderdale", "wallscape", 165000, "A1A beach district"),
    ],
  },
  {
    code: "GA",
    name: "Georgia",
    billboards: [
      bb("ga-1", "Atlanta Downtown Connector", "Atlanta", "digital-spectacular", 450000, "I-75/85 Downtown Connector"),
      bb("ga-2", "Buckhead Digital Bulletin", "Atlanta", "digital-bulletin", 300000, "GA-400 Buckhead"),
      bb("ga-3", "Savannah I-16 Bulletin", "Savannah", "bulletin", 130000, "I-16 historic district approach"),
    ],
  },
  {
    code: "HI",
    name: "Hawaii",
    billboards: [
      bb("hi-1", "Honolulu Ala Moana Transit", "Honolulu", "digital-poster", 140000, "Ala Moana Blvd (transit/mall)"),
      bb("hi-2", "Waikiki Kalakaua Wallscape", "Honolulu", "wallscape", 120000, "Kalakaua Ave, Waikiki"),
    ],
  },
  {
    code: "ID",
    name: "Idaho",
    billboards: [
      bb("id-1", "Boise I-84 Digital", "Boise", "digital-bulletin", 135000, "I-84 downtown Boise"),
      bb("id-2", "Idaho Falls Bulletin", "Idaho Falls", "bulletin", 62000, "I-15 commercial corridor"),
    ],
  },
  {
    code: "IL",
    name: "Illinois",
    billboards: [
      bb("il-1", "Chicago Kennedy Expwy Spectacular", "Chicago", "digital-spectacular", 470000, "I-90/94 Kennedy Expressway"),
      bb("il-2", "Chicago Loop Wallscape", "Chicago", "wallscape", 380000, "The Loop, downtown"),
      bb("il-3", "Chicago Dan Ryan Digital", "Chicago", "digital-bulletin", 340000, "I-90/94 Dan Ryan"),
      bb("il-4", "Springfield I-55 Bulletin", "Springfield", "bulletin", 110000, "I-55 capital corridor"),
    ],
  },
  {
    code: "IN",
    name: "Indiana",
    billboards: [
      bb("in-1", "Indianapolis I-465 Digital", "Indianapolis", "digital-bulletin", 260000, "I-465 loop"),
      bb("in-2", "Downtown Indy Wallscape", "Indianapolis", "wallscape", 180000, "Monument Circle district"),
      bb("in-3", "Fort Wayne I-69 Bulletin", "Fort Wayne", "bulletin", 105000, "I-69 commercial corridor"),
    ],
  },
  {
    code: "IA",
    name: "Iowa",
    billboards: [
      bb("ia-1", "Des Moines I-235 Digital", "Des Moines", "digital-bulletin", 155000, "I-235 downtown"),
      bb("ia-2", "Cedar Rapids I-380 Bulletin", "Cedar Rapids", "bulletin", 92000, "I-380 corridor"),
    ],
  },
  {
    code: "KS",
    name: "Kansas",
    billboards: [
      bb("ks-1", "Wichita Kellogg Digital", "Wichita", "digital-bulletin", 130000, "US-54 Kellogg corridor"),
      bb("ks-2", "Kansas City KS I-70 Bulletin", "Kansas City", "bulletin", 145000, "I-70 speedway corridor"),
    ],
  },
  {
    code: "KY",
    name: "Kentucky",
    billboards: [
      bb("ky-1", "Louisville I-64 Digital", "Louisville", "digital-bulletin", 195000, "I-64 downtown / waterfront"),
      bb("ky-2", "Lexington New Circle Bulletin", "Lexington", "bulletin", 120000, "New Circle Rd"),
    ],
  },
  {
    code: "LA",
    name: "Louisiana",
    billboards: [
      bb("la-1", "New Orleans I-10 Superdome Digital", "New Orleans", "digital-spectacular", 310000, "I-10 at Superdome"),
      bb("la-2", "Baton Rouge I-10 Bulletin", "Baton Rouge", "bulletin", 175000, "I-10 Mississippi bridge"),
      bb("la-3", "Bourbon St Wallscape", "New Orleans", "wallscape", 140000, "French Quarter district"),
    ],
  },
  {
    code: "ME",
    name: "Maine",
    billboards: [
      // Maine bans traditional billboards; digital transit/urban panels only.
      bb("me-1", "Portland Old Port Digital", "Portland", "digital-poster", 68000, "Old Port transit district"),
    ],
  },
  {
    code: "MD",
    name: "Maryland",
    billboards: [
      bb("md-1", "Baltimore I-95 Digital", "Baltimore", "digital-bulletin", 280000, "I-95 Fort McHenry corridor"),
      bb("md-2", "Inner Harbor Wallscape", "Baltimore", "wallscape", 190000, "Inner Harbor district"),
    ],
  },
  {
    code: "MA",
    name: "Massachusetts",
    billboards: [
      bb("ma-1", "Boston I-93 Spectacular", "Boston", "digital-spectacular", 400000, "I-93 Central Artery"),
      bb("ma-2", "Fenway Wallscape", "Boston", "wallscape", 230000, "Kenmore Sq / Fenway"),
      bb("ma-3", "Mass Pike I-90 Digital", "Boston", "digital-bulletin", 320000, "I-90 Mass Pike"),
    ],
  },
  {
    code: "MI",
    name: "Michigan",
    billboards: [
      bb("mi-1", "Detroit I-75 Digital", "Detroit", "digital-bulletin", 290000, "I-75 downtown / stadium district"),
      bb("mi-2", "Detroit Woodward Wallscape", "Detroit", "wallscape", 200000, "Woodward Ave downtown"),
      bb("mi-3", "Grand Rapids I-196 Bulletin", "Grand Rapids", "bulletin", 130000, "I-196 downtown"),
    ],
  },
  {
    code: "MN",
    name: "Minnesota",
    billboards: [
      bb("mn-1", "Minneapolis I-35W Digital", "Minneapolis", "digital-bulletin", 270000, "I-35W downtown"),
      bb("mn-2", "St. Paul I-94 Bulletin", "St. Paul", "bulletin", 165000, "I-94 capitol corridor"),
    ],
  },
  {
    code: "MS",
    name: "Mississippi",
    billboards: [
      bb("ms-1", "Jackson I-55 Digital", "Jackson", "digital-bulletin", 125000, "I-55 downtown corridor"),
      bb("ms-2", "Gulfport US-90 Bulletin", "Gulfport", "bulletin", 88000, "US-90 beachfront casino strip"),
    ],
  },
  {
    code: "MO",
    name: "Missouri",
    billboards: [
      bb("mo-1", "St. Louis I-64 Gateway Digital", "St. Louis", "digital-spectacular", 300000, "I-64 at the Arch"),
      bb("mo-2", "Kansas City I-70 Digital", "Kansas City", "digital-bulletin", 250000, "I-70 downtown loop"),
      bb("mo-3", "Branson Strip Bulletin", "Branson", "bulletin", 110000, "Highway 76 entertainment strip"),
    ],
  },
  {
    code: "MT",
    name: "Montana",
    billboards: [
      bb("mt-1", "Billings I-90 Bulletin", "Billings", "bulletin", 72000, "I-90 commercial corridor"),
      bb("mt-2", "Missoula Reserve St Digital", "Missoula", "digital-poster", 54000, "Reserve St retail district"),
    ],
  },
  {
    code: "NE",
    name: "Nebraska",
    billboards: [
      bb("ne-1", "Omaha I-80 Digital", "Omaha", "digital-bulletin", 165000, "I-80 downtown corridor"),
      bb("ne-2", "Lincoln O St Bulletin", "Lincoln", "bulletin", 95000, "O Street / stadium corridor"),
    ],
  },
  {
    code: "NV",
    name: "Nevada",
    billboards: [
      bb("nv-1", "Las Vegas Strip Spectacular", "Las Vegas", "digital-spectacular", 540000, "Las Vegas Blvd, The Strip"),
      bb("nv-2", "I-15 Vegas Gateway Digital", "Las Vegas", "digital-bulletin", 380000, "I-15 resort corridor"),
      bb("nv-3", "Reno Virginia St Wallscape", "Reno", "wallscape", 120000, "Virginia St downtown"),
    ],
  },
  {
    code: "NH",
    name: "New Hampshire",
    billboards: [
      // NH also restricts billboards; on-premise + digital urban panels.
      bb("nh-1", "Manchester Elm St Digital", "Manchester", "digital-poster", 62000, "Elm Street downtown"),
    ],
  },
  {
    code: "NJ",
    name: "New Jersey",
    billboards: [
      bb("nj-1", "NJ Turnpike I-95 Digital", "Newark", "digital-bulletin", 350000, "NJ Turnpike near Newark"),
      bb("nj-2", "Atlantic City Boardwalk Wallscape", "Atlantic City", "wallscape", 180000, "Boardwalk casino district"),
      bb("nj-3", "Lincoln Tunnel Approach Bulletin", "Weehawken", "bulletin", 300000, "Route 495 tunnel approach"),
    ],
  },
  {
    code: "NM",
    name: "New Mexico",
    billboards: [
      bb("nm-1", "Albuquerque I-25/I-40 Digital", "Albuquerque", "digital-bulletin", 175000, "Big I interchange"),
      bb("nm-2", "Santa Fe Cerrillos Bulletin", "Santa Fe", "bulletin", 78000, "Cerrillos Rd corridor"),
    ],
  },
  {
    code: "NY",
    name: "New York",
    billboards: [
      bb("ny-1", "Times Square Spectacular", "New York", "digital-spectacular", 600000, "Times Square, Broadway"),
      bb("ny-2", "Times Square Mega Wallscape", "New York", "wallscape", 550000, "42nd & Broadway"),
      bb("ny-3", "Long Island Expwy Digital", "Queens", "digital-bulletin", 340000, "I-495 LIE corridor"),
      bb("ny-4", "Buffalo I-90 Bulletin", "Buffalo", "bulletin", 140000, "I-90 downtown approach"),
      bb("ny-5", "Brooklyn BQE Wallscape", "Brooklyn", "wallscape", 260000, "BQE Williamsburg"),
    ],
  },
  {
    code: "NC",
    name: "North Carolina",
    billboards: [
      bb("nc-1", "Charlotte I-77 Digital", "Charlotte", "digital-bulletin", 280000, "I-77 uptown corridor"),
      bb("nc-2", "Raleigh I-40 Bulletin", "Raleigh", "bulletin", 175000, "I-40 research triangle"),
      bb("nc-3", "Uptown Charlotte Wallscape", "Charlotte", "wallscape", 160000, "Tryon St uptown"),
    ],
  },
  {
    code: "ND",
    name: "North Dakota",
    billboards: [
      bb("nd-1", "Fargo I-29 Bulletin", "Fargo", "bulletin", 68000, "I-29 / I-94 interchange"),
      bb("nd-2", "Bismarck Digital Poster", "Bismarck", "digital-poster", 42000, "State St retail corridor"),
    ],
  },
  {
    code: "OH",
    name: "Ohio",
    billboards: [
      bb("oh-1", "Columbus I-70/71 Digital", "Columbus", "digital-bulletin", 290000, "I-70/71 split downtown"),
      bb("oh-2", "Cleveland I-90 Bulletin", "Cleveland", "bulletin", 210000, "I-90 lakefront / stadium"),
      bb("oh-3", "Cincinnati I-75 Digital", "Cincinnati", "digital-bulletin", 240000, "I-75 Brent Spence corridor"),
    ],
  },
  {
    code: "OK",
    name: "Oklahoma",
    billboards: [
      bb("ok-1", "Oklahoma City I-40 Digital", "Oklahoma City", "digital-bulletin", 185000, "I-40 downtown / Bricktown"),
      bb("ok-2", "Tulsa I-44 Bulletin", "Tulsa", "bulletin", 135000, "I-44 corridor"),
    ],
  },
  {
    code: "OR",
    name: "Oregon",
    billboards: [
      bb("or-1", "Portland I-5 Digital", "Portland", "digital-bulletin", 230000, "I-5 Rose Quarter"),
      bb("or-2", "Eugene I-105 Bulletin", "Eugene", "bulletin", 95000, "I-105 downtown"),
    ],
  },
  {
    code: "PA",
    name: "Pennsylvania",
    billboards: [
      bb("pa-1", "Philadelphia I-95 Digital", "Philadelphia", "digital-spectacular", 360000, "I-95 stadium district"),
      bb("pa-2", "Center City Wallscape", "Philadelphia", "wallscape", 240000, "Market St, Center City"),
      bb("pa-3", "Pittsburgh Fort Pitt Bulletin", "Pittsburgh", "bulletin", 200000, "I-376 Fort Pitt tunnel"),
    ],
  },
  {
    code: "RI",
    name: "Rhode Island",
    billboards: [
      bb("ri-1", "Providence I-95 Digital", "Providence", "digital-bulletin", 165000, "I-95 downtown corridor"),
    ],
  },
  {
    code: "SC",
    name: "South Carolina",
    billboards: [
      bb("sc-1", "Columbia I-26 Digital", "Columbia", "digital-bulletin", 150000, "I-26 / I-20 corridor"),
      bb("sc-2", "Myrtle Beach US-17 Bulletin", "Myrtle Beach", "bulletin", 130000, "US-17 Grand Strand"),
      bb("sc-3", "Charleston I-26 Bulletin", "Charleston", "bulletin", 120000, "I-26 downtown approach"),
    ],
  },
  {
    code: "SD",
    name: "South Dakota",
    billboards: [
      bb("sd-1", "Sioux Falls I-29 Bulletin", "Sioux Falls", "bulletin", 82000, "I-29 / I-90 interchange"),
      bb("sd-2", "Rapid City Mt Rushmore Rd Digital", "Rapid City", "digital-poster", 58000, "Mt Rushmore Rd tourist corridor"),
    ],
  },
  {
    code: "TN",
    name: "Tennessee",
    billboards: [
      bb("tn-1", "Nashville Broadway Spectacular", "Nashville", "digital-spectacular", 320000, "Lower Broadway"),
      bb("tn-2", "Memphis I-40 Digital", "Memphis", "digital-bulletin", 210000, "I-40 downtown / Beale St"),
      bb("tn-3", "Knoxville I-40 Bulletin", "Knoxville", "bulletin", 140000, "I-40 downtown"),
    ],
  },
  {
    code: "TX",
    name: "Texas",
    billboards: [
      bb("tx-1", "Houston I-45 Spectacular", "Houston", "digital-spectacular", 490000, "I-45 Pierce Elevated"),
      bb("tx-2", "Dallas I-35E Digital", "Dallas", "digital-bulletin", 400000, "I-35E downtown mixmaster"),
      bb("tx-3", "Austin I-35 Digital", "Austin", "digital-bulletin", 350000, "I-35 downtown / UT"),
      bb("tx-4", "San Antonio I-10 Bulletin", "San Antonio", "bulletin", 260000, "I-10 downtown / River Walk"),
      bb("tx-5", "Fort Worth I-30 Bulletin", "Fort Worth", "bulletin", 210000, "I-30 downtown"),
      bb("tx-6", "Deep Ellum Wallscape", "Dallas", "wallscape", 170000, "Deep Ellum district"),
    ],
  },
  {
    code: "UT",
    name: "Utah",
    billboards: [
      bb("ut-1", "Salt Lake City I-15 Digital", "Salt Lake City", "digital-bulletin", 220000, "I-15 downtown corridor"),
      bb("ut-2", "Provo I-15 Bulletin", "Provo", "bulletin", 115000, "I-15 university corridor"),
    ],
  },
  {
    code: "VT",
    name: "Vermont",
    billboards: [
      // Vermont bans billboards entirely; downtown storefront digital only.
      bb("vt-1", "Burlington Church St Digital", "Burlington", "digital-poster", 38000, "Church Street Marketplace"),
    ],
  },
  {
    code: "VA",
    name: "Virginia",
    billboards: [
      bb("va-1", "Virginia Beach I-264 Digital", "Virginia Beach", "digital-bulletin", 195000, "I-264 oceanfront corridor"),
      bb("va-2", "Richmond I-95 Bulletin", "Richmond", "bulletin", 175000, "I-95 downtown"),
      bb("va-3", "Arlington I-395 Digital", "Arlington", "digital-bulletin", 240000, "I-395 DC approach"),
    ],
  },
  {
    code: "WA",
    name: "Washington",
    billboards: [
      bb("wa-1", "Seattle I-5 Digital", "Seattle", "digital-spectacular", 380000, "I-5 downtown convention corridor"),
      bb("wa-2", "Seattle SoDo Wallscape", "Seattle", "wallscape", 210000, "SoDo stadium district"),
      bb("wa-3", "Spokane I-90 Bulletin", "Spokane", "bulletin", 120000, "I-90 downtown"),
    ],
  },
  {
    code: "WV",
    name: "West Virginia",
    billboards: [
      bb("wv-1", "Charleston I-64 Digital", "Charleston", "digital-bulletin", 98000, "I-64 / I-77 interchange"),
      bb("wv-2", "Morgantown I-68 Bulletin", "Morgantown", "bulletin", 64000, "I-68 university corridor"),
    ],
  },
  {
    code: "WI",
    name: "Wisconsin",
    billboards: [
      bb("wi-1", "Milwaukee I-94 Digital", "Milwaukee", "digital-bulletin", 240000, "I-94 Marquette interchange"),
      bb("wi-2", "Madison Beltline Bulletin", "Madison", "bulletin", 140000, "US-12/18 Beltline"),
    ],
  },
  {
    code: "WY",
    name: "Wyoming",
    billboards: [
      bb("wy-1", "Cheyenne I-25 Bulletin", "Cheyenne", "bulletin", 58000, "I-25 / I-80 interchange"),
      bb("wy-2", "Casper I-25 Digital", "Casper", "digital-poster", 36000, "I-25 commercial corridor"),
    ],
  },
]

/** Flat lookup of every billboard by id. */
export const BILLBOARD_INDEX: Record<string, { billboard: Billboard; state: BillboardState }> = (() => {
  const map: Record<string, { billboard: Billboard; state: BillboardState }> = {}
  for (const state of BILLBOARD_STATES) {
    for (const billboard of state.billboards) {
      map[billboard.id] = { billboard, state }
    }
  }
  return map
})()

export const THEME_VIBES = [
  "Bold & Loud",
  "Sleek & Premium",
  "Minimal & Clean",
  "Retro / Vintage",
  "Neon / Cyber",
  "Playful & Fun",
]

export interface BillboardConfig {
  billboardId: string
  brandName?: string
  headline?: string
  message?: string
  logoNotes?: string
  themeVibe?: string
  phone?: string
}

/** Formats impressions like "480K" or "1.2M". */
export function formatImpressions(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.round(n / 1000)}K`
  return String(n)
}

// Icon typing convenience for consumers.
export type { LucideIcon }
