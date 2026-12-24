/**
 * Ambassador earnings model and FAQ — the single source of truth shared by the
 * careers page and the AI assistant so on-page content and spoken answers never
 * drift. "Earnings" here describes how approved Brand Ambassadors get paid;
 * "packages" (see lib/packages.ts) is what brands buy.
 */

export interface EarningTier {
  name: string
  payLabel: string
  cadence: string
  description: string
}

export const EARNING_TIERS: EarningTier[] = [
  {
    name: "Vehicle wrap base",
    payLabel: "$400–$700",
    cadence: "per month",
    description:
      "Recurring pay for keeping your approved vehicle wrapped and driving your normal routes, based on your market and the guaranteed miles for the campaign.",
  },
  {
    name: "Event activation",
    payLabel: "$150–$300",
    cadence: "per event",
    description:
      "Flat pay for staffing a local pop-up, launch, or community event with your wrapped vehicle. Most events run three to five hours.",
  },
  {
    name: "Verified content",
    payLabel: "$25–$75",
    cadence: "per approved post",
    description:
      "For content-creator ambassadors: extra pay each time you submit approved photo or short-form video proof from an active campaign.",
  },
  {
    name: "Mileage & referral bonuses",
    payLabel: "Up to $250",
    cadence: "per month",
    description:
      "Performance bonuses for exceeding your guaranteed miles and for referring other ambassadors who get approved.",
  },
]

/** Plain-English notes on how and when ambassadors are paid. */
export const EARNING_NOTES: string[] = [
  "Ambassadors are paid monthly for wrap and mileage, and per event or per approved post for activations and content.",
  "Actual pay depends on your market, vehicle, availability, and which campaigns you're matched to — the ranges above are typical, not guaranteed.",
  "There is never a fee to apply or to join the network. Wrap design, production, and installation are always covered by Think Easy Agency.",
  "You choose which campaigns and events to accept. Declining an opportunity never affects your standing in the network.",
]

export interface FaqItem {
  question: string
  answer: string
  /** Audience tag used to group the FAQ on the page. */
  audience: "ambassador" | "brand"
}

export const FAQS: FaqItem[] = [
  {
    audience: "ambassador",
    question: "How much can I earn as a Brand Ambassador?",
    answer:
      "Most ambassadors earn a recurring monthly base of $400–$700 for keeping their vehicle wrapped and driving their usual routes, plus $150–$300 per local event and $25–$75 per approved content post if you do content. Mileage and referral bonuses can add up to $250 a month. Your actual pay depends on your market, vehicle, availability, and the campaigns you're matched to.",
  },
  {
    audience: "ambassador",
    question: "I drive a luxury or exotic car. Do I get paid more?",
    answer:
      "Yes. Premium vehicles (model year 2019+ luxury or exotic, in excellent condition) join our Premium tier: a $900–$1,800 monthly base depending on vehicle class, $350–$750 per premium event, and a $100 monthly detailing stipend. We use paint-safe premium vinyl, inspect your paint before and after, and cover professional removal. Premium ambassadors must be 25+ with a clean 5-year driving record and full-coverage insurance. No luxury car? You can still apply as a Premium Fleet & Event Driver and earn $300–$500 per event day driving vehicles we provide.",
  },
  {
    audience: "ambassador",
    question: "Does it cost anything to apply or join?",
    answer:
      "No. Applying and joining the network is completely free. Wrap design, production, and installation are always paid for by Think Easy Agency — you never pay for your wrap.",
  },
  {
    audience: "ambassador",
    question: "What do I need to qualify?",
    answer:
      "You need a valid state driver's license, active auto insurance, and a vehicle in good or excellent condition that's suitable for a wrap. To submit your application we'll also ask for your contact details, vehicle type, year and color, home market, and your license number and state.",
  },
  {
    audience: "ambassador",
    question: "Will the wrap damage my vehicle's paint?",
    answer:
      "No. Wraps use automotive-grade vinyl that's professionally installed and removed. When a campaign ends we remove the wrap cleanly, and it protects the paint underneath while it's on.",
  },
  {
    audience: "ambassador",
    question: "How much do I have to drive?",
    answer:
      "You mostly just drive your normal routes. Each campaign has a guaranteed monthly mileage target for your market, and we match you to campaigns that fit the availability you tell us about. You're never required to take trips you wouldn't otherwise make.",
  },
  {
    audience: "ambassador",
    question: "How long does approval take, and what happens after?",
    answer:
      "After you submit, a recruiter reviews your application and moves it from submitted to under review. If you're approved, we start onboarding right away — the portal creates your onboarding record and the campaign team reaches out with your first assignment. You can track your status anytime from your dashboard.",
  },
  {
    audience: "ambassador",
    question: "Do I have to do events or be on camera?",
    answer:
      "No. Event activations and on-camera content are optional and pay extra. Plenty of ambassadors only do vehicle wraps. Being open to events or content simply unlocks more, higher-paying opportunities.",
  },
  {
    audience: "brand",
    question: "How do brands get started with a campaign?",
    answer:
      "Pick the package that fits your goals — Local Spark at $1,500 a month, City Buzz at $4,500 a month, or a custom Metro Takeover quote — and our team handles wrap design, ambassador matching, and reporting. You can ask this assistant for a recommendation any time.",
  },
]

/**
 * Customer-facing service FAQs — rendered visibly on the home page AND emitted
 * as FAQPage structured data so Google can show them as rich results. Keep the
 * on-page copy and the schema identical (Google requires the marked-up Q&A to
 * match what the user sees). Written for local SEO around Camilla, GA wraps and
 * nationwide billboards.
 */
export interface ServiceFaq {
  question: string
  answer: string
}

export const SERVICE_FAQS: ServiceFaq[] = [
  {
    question: "What does Think Easy Agency do?",
    answer:
      "We design and produce vehicle wraps and billboard advertising for local businesses and national brands. You can preview a photorealistic mockup of your idea in seconds, then our team handles the design, production, and installation.",
  },
  {
    question: "What areas do you serve?",
    answer:
      "Our vehicle wraps are based in Camilla, Georgia and serve Mitchell County and Southwest Georgia including Pelham, Moultrie, Albany, and Thomasville. Our billboard placements are available nationwide across all 50 states.",
  },
  {
    question: "How much does a vehicle wrap or billboard campaign cost?",
    answer:
      "Wrap and billboard campaigns begin with a one-time production and setup fee of $2,000 that covers creative design, printing, and professional installation, with ongoing media billed separately. Monthly ambassador campaign packages start at $1,500. We confirm all pricing in writing before any work begins.",
  },
  {
    question: "Do you offer seasonal specials?",
    answer:
      "Our current focus is our Welcoming Veterans hiring initiative — see the veterans section above and the application page for open Ambassador and in-house positions.",
  },
  {
    question: "Do you hire veterans?",
    answer:
      "Yes — proudly. We actively recruit U.S. veterans, transitioning service members, Guard and Reserve members, and military spouses for Brand Ambassador and in-house roles. Veteran applicants receive priority review, and all qualified applicants are welcome to apply.",
  },
  {
    question: "Can I see what my wrap or billboard will look like first?",
    answer:
      "Absolutely. Our free online Wrap Lab and Billboard Lab generate a photorealistic mockup of your exact design before you commit — no cost and no obligation.",
  },
  {
    question: "How do I get started?",
    answer:
      "Request a free mockup or contact us for a quote. Tell us about your business and goals, and we'll send a no-obligation preview and pricing so you can decide with confidence.",
  },
]

/**
 * Compact, plain-text earnings + FAQ knowledge the assistant can read verbatim.
 * Derived from the same data the careers page renders so spoken answers match
 * the website exactly.
 */
export function earningsAndFaqForPrompt(): string {
  const tiers = EARNING_TIERS.map(
    (t) => `- ${t.name}: ${t.payLabel} ${t.cadence}. ${t.description}`,
  ).join("\n")

  const notes = EARNING_NOTES.map((n) => `- ${n}`).join("\n")

  const faqs = FAQS.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n")

  return `AMBASSADOR EARNINGS (how ambassadors get paid):\n${tiers}\n\nEARNINGS NOTES:\n${notes}\n\nFREQUENTLY ASKED QUESTIONS:\n${faqs}`
}
