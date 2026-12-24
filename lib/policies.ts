import { BUSINESS } from "@/lib/business"

/**
 * Plain-English legal policy drafts for Think Easy Agency.
 *
 * IMPORTANT: These are professional starting drafts written to be clear and
 * fair. They are NOT a substitute for legal advice — have a licensed attorney
 * review and finalize them before relying on them in production.
 *
 * Each policy carries a `version` (date-based). Bumping the version invalidates
 * prior acceptances in the portal, prompting users to re-accept the new terms.
 */

export type PolicyAudience = "driver" | "client" | "public"

export interface PolicySection {
  heading: string
  /** Paragraphs and/or bullet lists. */
  body: string[]
  bullets?: string[]
}

export interface Policy {
  slug: string
  title: string
  version: string
  updated: string
  /** Who must actively accept this in their portal (public = display only). */
  audience: PolicyAudience
  summary: string
  sections: PolicySection[]
}

const COMPANY = BUSINESS.name
const CITY = `${BUSINESS.address.city}, ${BUSINESS.address.region}`
const CONTACT_EMAIL = BUSINESS.email

/* Shared closing section reused across agreements. */
function contactSection(): PolicySection {
  return {
    heading: "Questions & contact",
    body: [
      `Questions about this document can be sent to ${CONTACT_EMAIL}. ${COMPANY} is based in ${CITY} and serves clients and drivers nationwide.`,
      `For any dispute, we ask that you first raise an issue through your portal's support center so we can work toward a resolution before pursuing other remedies.`,
    ],
  }
}

export const POLICIES: Policy[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Terms of Service (public)                                        */
  /* ------------------------------------------------------------------ */
  {
    slug: "terms-of-service",
    title: "Terms of Service",
    version: "2026-01",
    updated: "January 2026",
    audience: "public",
    summary: "The rules for using our website, tools, and services.",
    sections: [
      {
        heading: "Acceptance of these terms",
        body: [
          `By accessing ${COMPANY}'s website, Wrap Lab, portals, or services, you agree to these Terms of Service. If you do not agree, please do not use the services.`,
        ],
      },
      {
        heading: "Our services",
        body: [
          `${COMPANY} provides out-of-home advertising services, including vehicle-wrap campaigns delivered on the personal vehicles of vetted drivers, billboard placements, and related creative and design tools.`,
        ],
      },
      {
        heading: "Wrap Lab & AI-generated designs",
        body: [
          `The Wrap Lab produces AI-generated design mockups for visualization and inspiration only. Mockups are not final production artwork, and colors, logos, and layouts may differ from the finished wrap. Final production files are prepared and approved separately.`,
          `You are responsible for ensuring you have the rights to any logo, brand, or image you upload. Do not upload content you do not own or have permission to use.`,
        ],
      },
      {
        heading: "Acceptable use",
        body: ["You agree not to:"],
        bullets: [
          "Upload unlawful, infringing, hateful, or misleading content.",
          "Attempt to disrupt, reverse-engineer, or gain unauthorized access to the services.",
          "Use the services to create advertising for illegal products or activities.",
        ],
      },
      {
        heading: "Intellectual property",
        body: [
          `The website, tools, and original content are owned by ${COMPANY}. You retain ownership of brand assets you provide to us, and you grant us a limited license to use them to produce and run your campaign.`,
        ],
      },
      {
        heading: "Disclaimers & limitation of liability",
        body: [
          `The services are provided "as is." To the fullest extent permitted by law, ${COMPANY} is not liable for indirect or consequential damages. Nothing here limits liability that cannot be limited by law.`,
        ],
      },
      contactSection(),
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Privacy Policy (public)                                          */
  /* ------------------------------------------------------------------ */
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    version: "2026-01",
    updated: "January 2026",
    audience: "public",
    summary: "What information we collect and how we use and protect it.",
    sections: [
      {
        heading: "Information we collect",
        body: ["Depending on how you interact with us, we may collect:"],
        bullets: [
          "Contact details you provide (name, email, phone, business info).",
          "Account and role information through our authentication provider.",
          "Campaign, driver, and payment details needed to deliver services.",
          "Images and brand assets you upload to the Wrap Lab.",
          "Standard technical data such as device and usage information.",
        ],
      },
      {
        heading: "How we use information",
        body: ["We use information to:"],
        bullets: [
          "Provide, operate, and improve our services.",
          "Match campaigns to drivers and manage placements.",
          "Process payments and payouts.",
          "Communicate with you about your account, campaign, or application.",
          "Meet legal and safety obligations.",
        ],
      },
      {
        heading: "How we share information",
        body: [
          `We share information with service providers who help us operate (for example, hosting, payments, email, and mapping) under confidentiality obligations. We do not sell your personal information. We may disclose information when required by law.`,
        ],
      },
      {
        heading: "Data retention & security",
        body: [
          `We keep information only as long as needed for the purposes above or as required by law, and we use reasonable technical and organizational safeguards to protect it. No system is perfectly secure.`,
        ],
      },
      {
        heading: "Your choices",
        body: [
          `You may request access to, correction of, or deletion of your personal information, subject to legal limits, by contacting ${CONTACT_EMAIL}.`,
        ],
      },
      contactSection(),
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Driver Agreement (driver — must accept)                          */
  /* ------------------------------------------------------------------ */
  {
    slug: "driver-agreement",
  title: "Driver Agreement",
  version: "2026-09.1",
    updated: "September 2026",
    audience: "driver",
    summary: "Your responsibilities, payment terms, and wrap-care expectations as a wrap driver.",
    sections: [
      {
        heading: "Independent contractor relationship",
        body: [
          `You are an independent contractor, not an employee of ${COMPANY}. You control your own driving schedule and routes. This agreement does not create an employment, partnership, or agency relationship, and you are responsible for your own taxes.`,
        ],
      },
      {
        heading: "Eligibility requirements",
        body: ["To participate, you must and must continue to:"],
        bullets: [
          "Hold a valid driver's license and current vehicle registration.",
          "Maintain the minimum auto insurance required by your state.",
          "Own or have authorized use of the personal vehicle being wrapped.",
          "Keep the vehicle in clean, roadworthy, and presentable condition.",
          "Meet any minimum monthly mileage or coverage-area commitment agreed for your campaign.",
          `Consent that, only while you choose to start an active campaign route in the ${COMPANY} app, we record your route's start time, GPS location, and areas covered for campaign verification — never off-duty, in the background, or after you end the route.`,
          `Premium tier only: if your vehicle is approved as Premium, or you drive a ${COMPANY}-sourced premium vehicle, you confirm you are 25+ with a clean 5-year driving record, keep full-coverage insurance (or follow the vehicle's assigned coverage), complete pre- and post-campaign photo inspections, and accept the premium pay rates set in your campaign offer.`,
        ],
      },
      {
        heading: "Wrap installation & care",
        body: ["Regarding the vinyl wrap applied to your vehicle:"],
        bullets: [
          `The wrap remains the property of ${COMPANY} or its client for the campaign term.`,
          "You agree to have it professionally installed and removed only by installers we designate.",
          "You will not alter, cover, cut, or add to the wrap without written approval.",
          "You will promptly report any damage, peeling, or fading.",
          "You are responsible for damage caused by neglect, abuse, or unauthorized modification.",
        ],
      },
      {
        heading: "Conduct standards",
        body: [
          `Because your wrapped vehicle represents ${COMPANY} and its clients in public, you agree to drive lawfully and courteously and to avoid conduct that could harm the brand — including reckless driving, impaired driving, or using the vehicle for unlawful purposes while wrapped.`,
        ],
      },
      {
        heading: "Payment",
        body: [
          `You will be paid the campaign rate on the schedule provided when you accept a campaign, provided you meet the coverage and conduct requirements. Missed commitments may reduce or pause payment as described in your campaign terms. Payment questions should be raised promptly through the support center.`,
        ],
      },
      {
        heading: "Term & termination",
        body: [
          `Either party may end participation with written notice as described in your campaign terms. ${COMPANY} may suspend or end participation immediately for safety issues, dishonesty, or breach of this agreement. On termination, you agree to make the vehicle available for professional wrap removal.`,
        ],
      },
      {
        heading: "Liability & indemnification",
        body: [
          `You are responsible for your own driving and vehicle. You agree to indemnify ${COMPANY} against claims arising from your operation of the vehicle. ${COMPANY} is not responsible for traffic violations, accidents, or ordinary wear unrelated to our installation.`,
        ],
      },
      contactSection(),
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Client Service Agreement (client — must accept)                  */
  /* ------------------------------------------------------------------ */
  {
    slug: "client-service-agreement",
    title: "Client Service Agreement",
    version: "2026-01",
    updated: "January 2026",
    audience: "client",
    summary: "Campaign scope, approvals, payment, and delivery terms for your advertising.",
    sections: [
      {
        heading: "Scope of services",
        body: [
          `${COMPANY} will provide the advertising services described in your campaign proposal or order — which may include vehicle-wrap campaigns on driver vehicles, billboard placements, creative design, and reporting. The specific deliverables, markets, and term are set out in your order.`,
        ],
      },
      {
        heading: "Base production fee & media",
        body: [
          `Wrap and billboard campaigns begin with a one-time production and setup base fee of $2,000, which covers creative design, print/production, and professional installation. Ongoing media (driver coverage or billboard placement) is billed separately as stated in your order. All pricing is confirmed in your order before work begins.`,
        ],
      },
      {
        heading: "Creative approval",
        body: [
          `You will have the opportunity to review and approve final artwork before production. Wrap Lab mockups are for visualization only and are not final production artwork. Once you approve production files, reprints due to changes on your side may incur additional cost.`,
        ],
      },
      {
        heading: "Your content & rights",
        body: [
          `You represent that you own or have the rights to the logos, images, and messaging you provide, and you grant ${COMPANY} a license to use them to produce and run your campaign. You are responsible for the accuracy and legality of your advertising claims.`,
        ],
      },
      {
        heading: "Payment terms",
        body: [
          `Invoices are due as stated in your order. Campaigns typically require the base fee and first media payment before production begins. Late or failed payments may pause or suspend an active campaign. Recurring media continues until cancelled under the terms below.`,
        ],
      },
      {
        heading: "Cancellation",
        body: [
          `You may cancel future media with the notice stated in your order. The one-time production/setup base fee is non-refundable once design or production work has begun. Amounts for media already delivered are non-refundable. See the Refund & Cancellation Policy for details.`,
        ],
      },
      {
        heading: "Performance expectations",
        body: [
          `Impression and reach figures are good-faith estimates based on typical driving and traffic patterns, not guarantees of specific sales or results. We commit to the agreed coverage, placements, and professional delivery.`,
        ],
      },
      contactSection(),
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Refund & Cancellation Policy (public)                            */
  /* ------------------------------------------------------------------ */
  {
    slug: "refund-cancellation",
    title: "Refund & Cancellation Policy",
    version: "2026-01",
    updated: "January 2026",
    audience: "public",
    summary: "How cancellations, refunds, and the base production fee are handled.",
    sections: [
      {
        heading: "Production & setup base fee",
        body: [
          `The one-time $2,000 production and setup base fee becomes non-refundable once creative design or production work has started, because it covers real design, printing, and installation costs incurred on your behalf.`,
        ],
      },
      {
        heading: "Media & recurring placements",
        body: [
          `Recurring media (driver coverage or billboard flights) can be cancelled for future cycles with the notice stated in your order. Media that has already run or been committed with vendors is non-refundable.`,
        ],
      },
      {
        heading: "Cancellation by us",
        body: [
          `If we cancel a campaign for reasons other than your breach, we will refund pre-paid amounts for services not yet delivered.`,
        ],
      },
      {
        heading: "How to cancel",
        body: [
          `Submit a cancellation request through your client portal's support center or by emailing ${CONTACT_EMAIL}. The notice period begins when we receive your request.`,
        ],
      },
      contactSection(),
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Acceptable Use & Conduct Policy (public)                         */
  /* ------------------------------------------------------------------ */
  {
    slug: "acceptable-use",
    title: "Acceptable Use & Conduct Policy",
    version: "2026-01",
    updated: "January 2026",
    audience: "public",
    summary: "Standards of conduct for everyone who uses our services.",
    sections: [
      {
        heading: "Respectful, lawful use",
        body: [
          `Everyone who uses our services — clients, drivers, and staff — is expected to act lawfully, honestly, and respectfully. Harassment, discrimination, threats, and fraud are prohibited.`,
        ],
      },
      {
        heading: "Advertising content standards",
        body: ["Campaign content must not:"],
        bullets: [
          "Promote illegal products, services, or activities.",
          "Contain hateful, obscene, deceptive, or defamatory material.",
          "Infringe another party's trademarks, copyrights, or other rights.",
          "Make false or unsubstantiated claims.",
        ],
      },
      {
        heading: "Vehicle & public conduct",
        body: [
          `Drivers must operate wrapped vehicles safely and lawfully at all times. Conduct that endangers the public or damages the reputation of ${COMPANY} or its clients may result in immediate suspension.`,
        ],
      },
      {
        heading: "Enforcement",
        body: [
          `We may remove content, pause campaigns, or suspend accounts that violate this policy. Serious or repeated violations may result in termination.`,
        ],
      },
      contactSection(),
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. Dispute Resolution Policy (public)                               */
  /* ------------------------------------------------------------------ */
  {
    slug: "dispute-resolution",
    title: "Dispute Resolution Policy",
    version: "2026-01",
    updated: "January 2026",
    audience: "public",
    summary: "The step-by-step path we use to resolve concerns fairly.",
    sections: [
      {
        heading: "Step 1 — Raise a support ticket",
        body: [
          `Most issues are resolved quickly. Please first raise your concern through your portal's support center. This creates a clear record and routes your issue to the right person.`,
        ],
      },
      {
        heading: "Step 2 — Good-faith review",
        body: [
          `We will acknowledge your ticket and work with you in good faith to understand and resolve the issue, typically within a few business days.`,
        ],
      },
      {
        heading: "Step 3 — Escalation",
        body: [
          `If your ticket is not resolved to your satisfaction, you may request escalation to management, who will conduct a final internal review.`,
        ],
      },
      {
        heading: "Step 4 — Mediation or arbitration",
        body: [
          `If a dispute remains unresolved, the parties agree to attempt good-faith mediation before pursuing formal proceedings. The governing law and venue are those stated in your order or agreement.`,
        ],
      },
      contactSection(),
    ],
  },
]

export function getPolicy(slug: string): Policy | undefined {
  return POLICIES.find((p) => p.slug === slug)
}

/** Policies a given portal audience must actively accept (click-through). */
export function requiredPoliciesFor(audience: "driver" | "client"): Policy[] {
  if (audience === "driver") {
    return POLICIES.filter((p) =>
      ["driver-agreement", "acceptable-use", "dispute-resolution"].includes(p.slug),
    )
  }
  return POLICIES.filter((p) =>
    ["client-service-agreement", "refund-cancellation", "acceptable-use", "dispute-resolution"].includes(p.slug),
  )
}

/** Support ticket categories offered per audience. */
export const TICKET_CATEGORIES: Record<"driver" | "client", string[]> = {
  driver: ["Payment issue", "Wrap damage or defect", "Installation / removal", "Schedule or coverage", "Safety concern", "Other"],
  client: ["Billing question", "Creative / design change", "Campaign performance", "Cancellation request", "Complaint", "Other"],
}
