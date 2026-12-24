/**
 * Company job openings (real W-2 employees and 1099 contractors) — separate
 * from the Brand Ambassador Driver gig network in lib/faq.ts. These roles apply
 * through the in-app application at /apply?role=<slug> rather than by email.
 *
 * We hire nationwide (fully remote where the work allows) with a primary focus
 * on the South Georgia + North Florida market where our shop and installs are
 * based. Compensation is competitive nationally and benchmarked so that our
 * home-market hires are paid at or above the regional rate.
 */

export type EmploymentType = "1099 Contract" | "Full-time" | "Full-time · Remote"

export interface JobOpening {
  slug: string
  title: string
  employmentType: EmploymentType
  location: string
  openings: number
  /** Headline compensation shown on the card. */
  payLabel: string
  payCadence: string
  summary: string
  responsibilities: string[]
  /** The must-haves. Kept short and realistic so we don't scare off good people. */
  requirements: string[]
  /** Bonuses / perks that sweeten the offer. */
  perks: string[]
  /**
   * Application tuning. Every opening uses the shared /apply intake; these flags
   * tailor which fields it asks for so we only collect what the role needs.
   */
  /** Label for the links field (portfolio, reel, LinkedIn, etc.). */
  linksLabel?: string
  /** Whether the links field is required to submit. */
  linksRequired?: boolean
  /** Roles that involve driving collect a license confirmation. */
  needsDriversLicense?: boolean
  /** Short line explaining why this role needs a license. */
  drivingNote?: string
  /** Use the full vehicle + insurance intake (applicant's own car is the asset). */
  vehicleIntake?: boolean
  /** Oldest model year accepted for vehicle-intake roles. */
  minVehicleYear?: number
  /** Collect the license number (not just state) for MVR checks. */
  needsLicenseNumber?: boolean
  requiresAge25?: boolean
  requiresCleanRecord?: boolean
  requiresBackgroundCheck?: boolean
}

export const JOB_OPENINGS: JobOpening[] = [
  {
    slug: "premium-vehicle-ambassador",
    title: "Premium Vehicle Brand Ambassador (Your Luxury Car)",
    employmentType: "1099 Contract",
    location: "South GA + North FL first · Major metros nationwide",
    openings: 5,
    payLabel: "$900–$1,800",
    payCadence: "per month base + premium event pay",
    summary:
      "Already drive a luxury or exotic vehicle — Tesla, BMW, Mercedes, Range Rover, Porsche, G-Wagon, or similar? Premium vehicles earn a higher tier than our standard ambassador program because they carry luxury brand campaigns, arrive at upscale venues, and turn more heads. We use paint-safe premium vinyl and inspect your paint before and after every campaign.",
    responsibilities: [
      "Keep your vehicle wrapped (full, partial, or paint-safe accent) and drive your normal routes",
      "Start and end each campaign route in the app so mileage and coverage are verified",
      "Attend booked premium events, venue arrivals, and brand activations",
      "Keep the vehicle detailed and presentation-ready for luxury clients",
    ],
    requirements: [
      "Luxury or exotic vehicle, model year 2019 or newer, in excellent condition",
      "Age 25+, valid license, and a clean driving record for the past 5 years",
      "Active full-coverage insurance with the vehicle titled or leased in your name (lease must allow wraps)",
      "Professional, reliable, and comfortable representing high-end brands in public",
    ],
    perks: [
      "$900–$1,800/mo base by vehicle class — about 2x our standard $400–$700 ambassador base",
      "$350–$750 per premium event or venue activation",
      "$100/mo detailing stipend while wrapped",
      "Paint-safe premium vinyl, pre/post paint inspection, and free professional removal",
      "First pick of luxury, automotive, and nightlife campaigns",
    ],
    needsDriversLicense: true,
    vehicleIntake: true,
    minVehicleYear: 2019,
    needsLicenseNumber: true,
    requiresAge25: true,
    requiresCleanRecord: true,
  },
  {
    slug: "premium-fleet-driver",
    title: "Premium Fleet & Event Driver (Company-Sourced Vehicles)",
    employmentType: "1099 Contract",
    location: "Event-based · South GA + North FL and major metros",
    openings: 3,
    payLabel: "$300–$500",
    payCadence: "per event day + bonuses",
    summary:
      "Drive the premium and exotic vehicles we source for client swarm campaigns, product launches, red-carpet arrivals, and tailgates. You don't need your own luxury car — you need a spotless record and the polish to represent high-end brands on the road and at the venue.",
    responsibilities: [
      "Pick up, drive, and stage company-sourced premium vehicles on assigned routes and zones",
      "Arrive, park, and circle venues on the event timeline set by the campaign lead",
      "Run each route in the app so start time, route, and coverage are logged for the client",
      "Complete pre- and post-drive vehicle inspections with photos",
    ],
    requirements: [
      "Age 25+ with a valid license and a clean driving record for the past 5 years",
      "Passes a motor vehicle record (MVR) check and background check",
      "Available for evenings, weekends, and game days",
      "Professional appearance and careful, calm driving under pressure",
    ],
    perks: [
      "$300–$500 per event day (vs. standard $150–$300 event pay)",
      "Bonus for zero-incident campaigns and on-time staging",
      "Fuel, tolls, and parking covered on every assignment",
      "Priority for swarm, launch, and mobile billboard truck events",
    ],
    needsDriversLicense: true,
    drivingNote: "You'll drive company-sourced premium vehicles, so we run an MVR and background check.",
    needsLicenseNumber: true,
    requiresAge25: true,
    requiresCleanRecord: true,
    requiresBackgroundCheck: true,
  },
  {
    slug: "sales-manager-cold-call",
    title: "Sales Manager (Cold Call & Outreach)",
    employmentType: "Full-time · Remote",
    location: "Remote (U.S.) · South GA + North FL focus",
    openings: 1,
    payLabel: "$45,000–$60,000 base",
    payCadence: "per year + uncapped commission",
    summary:
      "Own new business for our vehicle wrap and billboard campaigns. You'll lead outbound cold calling, follow up on inbound leads, run the pipeline, and close deals with local businesses and regional brands — starting in South Georgia and North Florida and expanding nationwide.",
    responsibilities: [
      "Run high-volume outbound cold calls and follow-ups to businesses and brands",
      "Qualify leads, book wrap and billboard mockup consultations, and close signed deals",
      "Keep a clean, accurately staged pipeline in the CRM",
      "Hit weekly call, appointment, and revenue targets and help shape our outreach playbook",
    ],
    requirements: [
      "2+ years of phone sales, cold calling, or business development with a closing track record",
      "Confident, resilient communicator who handles objections well",
      "Comfortable working a CRM and dialer daily",
      "Self-motivated and reliable, with the drive to eventually lead a small team",
    ],
    perks: [
      "Uncapped commission on every deal, on top of base salary",
      "Monthly and quarterly performance bonuses",
      "Health, PTO, and paid holidays",
      "Clear path to lead and build out the sales team as we scale",
    ],
    linksLabel: "LinkedIn or a short note on your sales results (optional)",
  },
  {
    slug: "traveling-wrap-installer",
    title: "Traveling Onsite Wrap Installer",
    employmentType: "Full-time",
    location: "Nationwide travel · South GA + North FL home base",
    openings: 2,
    payLabel: "$24–$34",
    payCadence: "per hour + travel per diem",
    summary:
      "Install vehicle wraps and graphics on location at client sites. You'll travel to businesses and fleets — regionally at first, nationwide as jobs require — prep surfaces, and apply premium vinyl to a flawless, bubble-free finish that matches the approved mockup.",
    responsibilities: [
      "Travel to client and fleet locations to install full and partial vehicle wraps",
      "Prep, clean, and measure surfaces, then apply and heat-form vinyl to panels and seams",
      "Deliver clean, bubble- and wrinkle-free installs that match the approved design",
      "Handle post-install inspection, minor touch-ups, and client care instructions",
    ],
    requirements: [
      "1+ years of vehicle wrap or vinyl graphics installation experience",
      "Comfortable with squeegees, heat guns, knifeless tape, and panel forming",
      "Valid driver's license and willingness to travel, including overnight stays",
      "Detail-oriented, dependable, and able to work independently on the road",
    ],
    perks: [
      "Travel per diem plus mileage and lodging covered on out-of-town installs",
      "Per-vehicle completion bonuses for quality and speed",
      "Health, PTO, and paid holidays",
      "Company-provided install tools and materials",
    ],
    linksLabel: "Link to photos of past installs (optional but a big plus)",
    needsDriversLicense: true,
    drivingNote: "This role travels to client sites for installs, including overnight stays.",
  },
  {
    slug: "sales-development-rep",
    title: "Sales Development Rep (Appointment Setter)",
    employmentType: "Full-time · Remote",
    location: "Remote (U.S.) · South GA + North FL focus",
    openings: 3,
    payLabel: "$17–$22 / hr",
    payCadence: "per hour + per-appointment bonus",
    summary:
      "The friendly first voice of Think Easy Agency. You'll make outbound calls, work through lead lists, and book qualified mockup consultations for the sales team. A great entry point into sales with a clear path to closer.",
    responsibilities: [
      "Make outbound calls and send follow-ups to work through daily lead lists",
      "Introduce our wrap and billboard campaigns and spark interest",
      "Book qualified appointments onto the sales team's calendar",
      "Log every call and outcome accurately in the CRM",
    ],
    requirements: [
      "Clear, upbeat phone presence and a good attitude",
      "Dependable and coachable — no cold-calling experience required",
      "Basic comfort with computers and a CRM",
      "Quiet space and reliable internet for remote calling",
    ],
    perks: [
      "Bonus for every appointment that shows and every deal it becomes",
      "Paid training and scripts — we teach you the craft",
      "Health, PTO, and paid holidays",
      "First in line to promote into a closing Sales rep role",
    ],
  },
  {
    slug: "graphic-designer",
    title: "Graphic Designer (Wraps & Billboards)",
    employmentType: "Full-time · Remote",
    location: "Remote (U.S.) · South GA + North FL focus",
    openings: 1,
    payLabel: "$50,000–$68,000",
    payCadence: "per year + bonuses",
    summary:
      "Design the wraps and billboards that put our clients on the map. You'll turn briefs into production-ready vehicle wrap layouts and outdoor artwork, working closely with sales and the install team to make sure every design looks incredible on the road.",
    responsibilities: [
      "Design vehicle wrap layouts and billboard artwork from client briefs",
      "Prep print-ready files to spec for our production and install partners",
      "Create mockups that help sales close deals",
      "Keep brand and quality standards consistent across every job",
    ],
    requirements: [
      "2+ years of graphic design experience with a strong portfolio",
      "Fluent in Adobe Illustrator and Photoshop (large-format a plus)",
      "Understanding of print production and file prep",
      "Able to take feedback and turn work around on deadline",
    ],
    perks: [
      "Performance bonuses tied to volume and quality",
      "Health, PTO, and paid holidays",
      "Company-provided software and gear budget",
      "Real ownership of the look of every campaign we ship",
    ],
    linksLabel: "Portfolio link",
    linksRequired: true,
  },
  {
    slug: "videographer-photographer",
    title: "Videographer / Photographer",
    employmentType: "1099 Contract",
    location: "On-location nationwide · South GA + North FL priority",
    openings: 2,
    payLabel: "$350–$600",
    payCadence: "per shoot day",
    summary:
      "Shoot and edit high-quality video and photo content for client marketing campaigns — vehicle wraps, billboards, events, and social. You bring your own gear and set your own schedule around booked shoots, with priority work in our home market.",
    responsibilities: [
      "Capture on-location photo and video for client campaigns",
      "Edit and deliver polished, platform-ready assets on agreed timelines",
      "Collaborate with the marketing team on shot lists and concepts",
      "Manage your own equipment, backups, and file delivery",
    ],
    requirements: [
      "Professional camera, lenses, lighting, and audio gear",
      "A portfolio or reel of commercial photo/video work",
      "Reliable transportation and availability for scheduled shoot days",
      "Fluent in Premiere, Final Cut, Lightroom, or equivalent",
    ],
    perks: [
      "$50–$150 per approved deliverable on top of your day rate",
      "Monthly volume bonus for hitting booked-shoot and quality targets",
      "Steady, recurring campaign work — not one-off gigs",
      "1099 flexibility: set your own availability",
    ],
    linksLabel: "Portfolio or reel link",
    linksRequired: true,
  },
  {
    slug: "content-creator",
    title: "Content Creator (In-House)",
    employmentType: "Full-time",
    location: "On-site & traveling · South GA + North FL home base",
    openings: 2,
    payLabel: "$48,000–$60,000",
    payCadence: "per year + travel per diem + bonuses",
    summary:
      "Own Think Easy Agency's OWN brand content — not client work. This is an on-site, traveling role: you'll be on the road at campaign launches, wrap installs, billboard reveals, and events to plan, film, edit, and publish the content that grows our social channels, website, and recruiting pipeline. Travel days include a daily per diem.",
    responsibilities: [
      "Travel to campaign launches, installs, billboard reveals, and events to capture content on location",
      "Plan and produce daily short-form video and photo content for our channels",
      "Grow our Instagram, TikTok, YouTube, and Facebook presence",
      "Turn team stories and campaigns into compelling brand content",
      "Track performance and iterate on what drives reach and applications",
    ],
    requirements: [
      "2+ years creating social-first content with measurable growth",
      "Strong on-camera and editing skills",
      "A sharp eye for brand voice, trends, and storytelling",
      "Self-starter who can own a content calendar end to end",
      "Valid driver's license and willingness to travel regularly, including overnight stays",
    ],
    perks: [
      "Daily travel per diem, plus lodging, mileage, and travel costs covered",
      "Quarterly bonuses tied to growth and engagement targets",
      "Health, PTO, and paid holidays",
      "Company-provided gear and creative budget",
      "Clear growth path as the content team scales",
    ],
    linksLabel: "Link to content you've made (portfolio, TikTok, IG, etc.)",
    linksRequired: true,
    needsDriversLicense: true,
    drivingNote: "This role travels to launches, installs, and events, including overnight stays.",
  },
  {
    slug: "hr-generalist-remote",
    title: "HR Generalist",
    employmentType: "Full-time · Remote",
    location: "Fully remote (U.S.)",
    openings: 1,
    payLabel: "$58,000–$72,000",
    payCadence: "per year + bonuses",
    summary:
      "Run people operations for a fast-growing agency and its ambassador network — hiring, onboarding, compliance, and culture — from anywhere in the U.S.",
    responsibilities: [
      "Own recruiting, onboarding, and offboarding across contractors and employees",
      "Maintain compliance for 1099 and W-2 workers across multiple states",
      "Administer benefits, PTO, and HR policies; keep records audit-ready",
      "Partner with leadership on culture, retention, and performance",
    ],
    requirements: [
      "3+ years in an HR generalist or people-ops role",
      "Working knowledge of multi-state employment and 1099 vs. W-2 classification",
      "Experience with an HRIS (BambooHR a plus)",
      "Excellent written communication for a fully remote team",
    ],
    perks: [
      "Annual performance bonus",
      "Fully remote with flexible hours",
      "Health, PTO, and paid holidays",
      "Direct impact on how the whole company grows and hires",
    ],
    linksLabel: "LinkedIn profile (optional)",
  },
]

/** Find an opening by its URL slug. */
export function getOpeningBySlug(slug: string | undefined | null): JobOpening | null {
  if (!slug) return null
  return JOB_OPENINGS.find((job) => job.slug === slug) ?? null
}

/** In-app application link, pre-selecting the role. */
export function applyHref(job: JobOpening): string {
  return `/apply?role=${job.slug}`
}
