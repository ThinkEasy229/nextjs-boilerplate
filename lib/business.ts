// ─────────────────────────────────────────────────────────────────────────
// CENTRAL BUSINESS INFO — edit these values and they update across the whole
// site: SEO metadata, LocalBusiness structured data, the lead form, contact
// links, and footer. Keep this accurate — Google penalizes inconsistent or
// fake NAP (Name / Address / Phone) data.
// ─────────────────────────────────────────────────────────────────────────

export const BUSINESS = {
  name: "Think Easy Agency",
  legalName: "Think Easy Agency LLC",
  tagline: "Mobile Vehicle Advertising › Ambassador Campaigns › Billboard Campaigns",
  description:
    "Think Easy Agency designs vehicle wraps and billboard advertising for local businesses and national brands. See a photorealistic mockup of your idea in seconds, then hand it to our design team to produce.",

  // Public contact. Phone is intentionally blank — no number is shown publicly.
  // HOLD: business line is (229) 328-1544 / +12293281544 — do NOT publish yet.
  // Per owner, we wait until the AI phone agent is live before showing a number.
  // When ready, fill BOTH fields below and it reappears on the contact page,
  // footer, SEO schema, and share images.
  phone: "", // e.g. "+12293281544"
  phoneDisplay: "", // e.g. "(229) 328-1544"
  email: "hello@thinkeasyagency.com", // public-facing inbox (shown on the site)

  // Owner / operator inbox. Every notification the site sends (new leads,
  // applications, review requests, contact messages, etc.) is copied here so
  // the owner has confirmation and personal records of all site activity.
  // Add extra copy recipients at runtime via the NOTIFY_EMAILS env var
  // (comma-separated) without touching code.
  ownerEmail: "xavier@thinkeasyagency.com",

  // Physical location for local SEO. area code 229 = southwest Georgia.
  // PRIVATE (on file, NOT shown publicly): 94 East Cochran Street.
  // Per owner, only city/state are displayed. `street` is intentionally kept
  // blank so the exact address never renders on the site, in the footer, or in
  // LocalBusiness structured data. Fill it in only if you decide to show it.
  address: {
    street: "", // kept blank on purpose — see private note above
    city: "Camilla",
    region: "GA",
    regionName: "Georgia",
    postalCode: "31730",
    country: "US",
  },
  // Approx coordinates (Camilla, GA). Update to your exact location.
  geo: { lat: 31.2327, lng: -84.2107 },

  // How customers find you locally + the wider region you serve.
  localAreas: [
    "Camilla, GA",
    "Mitchell County, GA",
    "Pelham, GA",
    "Moultrie, GA",
    "Albany, GA",
    "Thomasville, GA",
    "Southwest Georgia",
  ],
  // Wraps are local; billboards are nationwide (matches the Billboard Lab).
  nationwide: true,

  hours: [
    { days: "Monday – Friday", open: "09:00", close: "17:00" },
  ],

  // Public URL of THIS app — used for canonical URLs, Open Graph, SEO schema,
  // and social share cards. This app lives on a subdomain of the main Framer
  // site (thinkeasyagency.com). If you use a different subdomain, change it
  // here once and it updates everywhere.
  url: "https://app.thinkeasyagency.com",

  social: {
    instagram: "https://www.instagram.com/thinkeasyagency",
    facebook: "https://www.facebook.com/thinkeasyagency",
    linkedin: "https://www.linkedin.com/in/xavier-daniels-39129042a",
    tiktok: "https://www.tiktok.com/@thinkeasyagency",
    youtube: "https://www.youtube.com/@thinkeasyagency",
    googleBusiness: "", // paste your Google Business Profile URL
  },

  // Google reviews. To get the most reliable "leave a review" link:
  //   1. Go to your Google Business Profile.
  //   2. Find your Place ID at https://developers.google.com/maps/documentation/places/web-service/place-id
  //   3. Paste it below. The review SMS then links customers straight to the
  //      star-rating box. Until it's set, we fall back to a Google Maps search
  //      for your business name + city (still works, one extra tap).
  googlePlaceId: "", // e.g. "ChIJ..." — TODO: add before running review campaigns
} as const

/** Direct "write a Google review" link, or a Maps-search fallback. */
export function googleReviewUrl(): string {
  if (BUSINESS.googlePlaceId) {
    return `https://search.google.com/local/writereview?placeid=${BUSINESS.googlePlaceId}`
  }
  const q = encodeURIComponent(`${BUSINESS.name} ${BUSINESS.address.city} ${BUSINESS.address.region}`)
  return `https://www.google.com/maps/search/?api=1&query=${q}`
}

/** Full formatted address, or a service-area label when no street is set. */
export function formattedAddress(): string {
  const a = BUSINESS.address
  if (a.street) {
    return `${a.street}, ${a.city}, ${a.region} ${a.postalCode}`
  }
  return `${a.city}, ${a.region}`
}

/** Convert a 24h "HH:MM" string into a friendly 12h label, e.g. "9 AM". */
function to12h(time: string): string {
  const [h, m] = time.split(":").map(Number)
  const period = h >= 12 ? "PM" : "AM"
  const hour = h % 12 === 0 ? 12 : h % 12
  return m ? `${hour}:${String(m).padStart(2, "0")} ${period}` : `${hour} ${period}`
}

/** Human-readable business hours, e.g. "Monday – Friday, 9 AM – 5 PM". */
export function formattedHours(): string {
  return BUSINESS.hours.map((h) => `${h.days}, ${to12h(h.open)} – ${to12h(h.close)}`).join(" · ")
}
