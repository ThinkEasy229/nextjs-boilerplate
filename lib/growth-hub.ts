/**
 * Owner-only Growth Hub content. Curated, vendor-neutral resources to help the
 * owner run incentive programs and grow the business. This is reference data
 * shown ONLY in the owner portal — never exposed to employees, drivers, or the
 * public. Links open externally; nothing here is an endorsement or affiliation.
 */

export interface GrowthResource {
  name: string
  url: string
  description: string
  /** Short "why it helps you" note tailored to a wraps/billboards agency. */
  useFor: string
}

export interface GrowthCategory {
  id: string
  title: string
  blurb: string
  resources: GrowthResource[]
}

export const GROWTH_HUB: GrowthCategory[] = [
  {
    id: "incentives-rewards",
    title: "Incentive & Rewards Fulfillment",
    blurb:
      "Vendors that turn Spark Points and sales contests into real prizes — gift cards, swag, and reward catalogs you can drop-ship to your team and drivers.",
    resources: [
      {
        name: "Tremendous",
        url: "https://www.tremendous.com",
        description: "Send gift cards, prepaid cards, and cash rewards in bulk via a dashboard or API.",
        useFor: "Fulfill Spark Points gift-card rewards without buying cards one at a time.",
      },
      {
        name: "Tango Card (Reward Genius)",
        url: "https://www.tangocard.com",
        description: "Digital reward catalog and API for employee and customer incentive programs.",
        useFor: "Automate reward payouts when a rep hits a sales or contest goal.",
      },
      {
        name: "Awardco",
        url: "https://www.award.co",
        description: "Recognition and rewards platform with a huge Amazon-backed reward catalog.",
        useFor: "Run peer recognition and points-based rewards at scale as you grow the team.",
      },
      {
        name: "Blueboard",
        url: "https://www.blueboard.com",
        description: "Experiential rewards (trips, activities) instead of cash or gift cards.",
        useFor: "High-impact prizes for top closers and quarterly contest winners.",
      },
      {
        name: "SwagUp",
        url: "https://www.swagup.com",
        description: "Design, produce, and drop-ship branded swag packs on demand.",
        useFor: "Stock the 'Company Swag Pack' reward and onboarding kits for new hires.",
      },
    ],
  },
  {
    id: "sales-contests",
    title: "Sales Contests & Performance",
    blurb: "Tools to gamify the sales floor, run leaderboards, and keep your Sales Manager's pipeline honest.",
    resources: [
      {
        name: "Spinify",
        url: "https://spinify.com",
        description: "Gamified leaderboards, contests, and TV dashboards for sales teams.",
        useFor: "Put the Spark Points leaderboard on a screen and run live sales contests.",
      },
      {
        name: "Ambition",
        url: "https://ambition.com",
        description: "Sales scorecards, coaching, and competitions tied to your CRM metrics.",
        useFor: "Tie contests to real call/appointment/close targets for your closers and SDRs.",
      },
      {
        name: "SalesScreen",
        url: "https://salesscreen.com",
        description: "Visual recognition, milestones, and competition for revenue teams.",
        useFor: "Celebrate every closed wrap/billboard deal to keep momentum high.",
      },
    ],
  },
  {
    id: "funding-capital",
    title: "Funding & Capital",
    blurb: "Where to find growth capital, equipment financing, and small-business grants when it's time to scale.",
    resources: [
      {
        name: "SBA Lender Match",
        url: "https://www.sba.gov/funding-programs/loans/lender-match",
        description: "Free tool that matches your business with SBA-approved lenders.",
        useFor: "Finance a new wrap bay, print equipment, or a fleet vehicle.",
      },
      {
        name: "Georgia SBDC",
        url: "https://www.georgiasbdc.org",
        description: "Free consulting and low-cost training for Georgia small businesses.",
        useFor: "Local (UGA-backed) advisors near Camilla for growth and funding plans.",
      },
      {
        name: "Hello Alice",
        url: "https://helloalice.com",
        description: "Grants, funding, and resources for small business owners.",
        useFor: "Find small-business and minority-owned business grants you can apply for.",
      },
      {
        name: "Access to Capital for Entrepreneurs (ACE)",
        url: "https://aceloans.org",
        description: "Georgia-based nonprofit lender and business support for small businesses.",
        useFor: "Alternative financing and coaching if bank terms don't fit yet.",
      },
    ],
  },
  {
    id: "marketing-growth",
    title: "Marketing & Lead Generation",
    blurb: "Own your local search, reviews, and ad channels so the phone keeps ringing for your Sales Manager.",
    resources: [
      {
        name: "Google Business Profile",
        url: "https://www.google.com/business/",
        description: "Free local listing that controls how you show up on Search and Maps.",
        useFor: "Rank in 'vehicle wraps near me' searches around Camilla and Southwest GA.",
      },
      {
        name: "Meta Business Suite",
        url: "https://business.facebook.com",
        description: "Manage Facebook/Instagram pages, ads, and lead forms in one place.",
        useFor: "Run local awareness and lead-form ads for campaigns and the Welcoming Veterans hiring initiative.",
      },
      {
        name: "Google Ads",
        url: "https://ads.google.com",
        description: "Search and display advertising with local targeting.",
        useFor: "Capture high-intent wrap/billboard searches; pair with your landing pages.",
      },
      {
        name: "Nextdoor for Business",
        url: "https://business.nextdoor.com",
        description: "Reach neighbors and local communities where word-of-mouth lives.",
        useFor: "Hyper-local visibility for a community-rooted brand.",
      },
    ],
  },
  {
    id: "operations-legal",
    title: "Operations, HR & Legal",
    blurb: "Keep hiring, payroll, contractors, and compliance clean as headcount grows.",
    resources: [
      {
        name: "Gusto",
        url: "https://gusto.com",
        description: "Payroll, benefits, and HR for small businesses (W-2 and 1099).",
        useFor: "Pay your new Sales Manager, drivers, and contractors compliantly.",
      },
      {
        name: "IRS Small Business Center",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed",
        description: "Official tax guidance, EIN, and worker-classification rules.",
        useFor: "Get 1099 vs. W-2 classification right for drivers and installers.",
      },
      {
        name: "SCORE Mentoring",
        url: "https://www.score.org",
        description: "Free mentoring and templates from experienced business owners.",
        useFor: "A free sounding board for scaling decisions and hiring plans.",
      },
      {
        name: "DocuSign",
        url: "https://www.docusign.com",
        description: "E-signature for offers, contractor agreements, and client contracts.",
        useFor: "Close deals and onboard hires faster with signed docs.",
      },
    ],
  },
  {
    id: "learning",
    title: "Owner Learning & Playbooks",
    blurb: "Sharpen the skills that compound — sales leadership, financials, and building a team culture people stay for.",
    resources: [
      {
        name: "SBA Learning Platform",
        url: "https://learn.sba.gov",
        description: "Free courses on financing, marketing, and managing a business.",
        useFor: "Structured basics for scaling from owner-operator to a real team.",
      },
      {
        name: "HubSpot Academy",
        url: "https://academy.hubspot.com",
        description: "Free certifications in sales, marketing, and service.",
        useFor: "Train yourself and your Sales Manager on a repeatable sales process.",
      },
      {
        name: "Y Combinator Library",
        url: "https://www.ycombinator.com/library",
        description: "Free essays and talks on growth, hiring, and building companies.",
        useFor: "Founder-level thinking on growth and team building.",
      },
    ],
  },
]
