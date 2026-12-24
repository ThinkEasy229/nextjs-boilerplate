// Central content for the public Training Hub (/training).
// Front-to-back site tutorial, employee handbook (full + system), backend
// tools reference, and the copy/paste video generation script.

// ── VIDEO TUTORIAL LINK ──────────────────────────────────────────────
// Paste your finished walkthrough video URL (YouTube, Loom, Vimeo, etc.)
// between the quotes below. While it is empty, the hub shows a
// "video coming soon" placeholder. No other change is needed.
export const VIDEO_TUTORIAL_URL = ""

export interface TutorialStep {
  title: string
  audience: string
  path: string
  steps: string[]
}

export const TUTORIAL_FLOWS: TutorialStep[] = [
  {
    title: "Getting started & signing in",
    audience: "Everyone",
    path: "/",
    steps: [
      "Open the site home page. The top navigation bar is your map: Wrap Lab, Billboard Lab, Careers, and Training are always visible.",
      "Click Sign in (top right). Accounts are managed through our secure Clerk login — use your work email.",
      "After signing in, your role (Applicant, Recruiter, Design, or HR Admin) controls which extra menu items appear, such as the Design queue or HR admin.",
      "If you land on a page you cannot access, you will be redirected to sign in. Ask HR to set your role if a page you need is missing.",
    ],
  },
  {
    title: "Designing a vehicle wrap (Wrap Lab)",
    audience: "Clients & ambassadors",
    path: "/studio",
    steps: [
      "Go to Wrap Lab. Pick a vehicle type in the Vehicle Bay, then enter the real year, make, and model.",
      "Optional: upload a clear side photo of your actual vehicle. When a photo is attached, the system wraps YOUR real car instead of a generic model.",
      "Choose wrap coverage (Accent, Partial, Full, or Commercial Fleet), then base paint color, finish, graphic style, and accent color.",
      "Fill in the creative brief: business name, tagline/message, logo direction, and vibe.",
      "Click Generate mockup. The system produces a photorealistic render on the showroom stage. Editing any option clears the render so you always submit what you see.",
      "When happy, click Send to design team. You must be signed in — the full build sheet and image route to the Design queue.",
    ],
  },
  {
    title: "Designing a billboard (Billboard Lab)",
    audience: "Clients & sales",
    path: "/billboards",
    steps: [
      "Go to Billboard Lab. Select a state — the catalog covers all 50 states plus DC with high-visibility placements.",
      "Pick a specific billboard. Each card shows Digital vs. Traditional, exact dimensions, resolution (for digital), and estimated daily impressions so clients can buy space accordingly.",
      "Add your artwork: upload a design/logo OR describe it in the creative brief (headline, message, brand, vibe).",
      "Click Generate mockup to see your ad placed photorealistically on that real-world billboard.",
      "Click Submit to design team to route the mockup, location spec, and brief to the Design queue.",
    ],
  },
  {
    title: "Applying to the ambassador network (Careers)",
    audience: "Applicants",
    path: "/careers",
    steps: [
      "Open Careers to review roles, earnings tiers, and FAQs.",
      "Click Start your application. You can save progress and resume anytime.",
      "Upload any required documents. Submit when ready.",
      "Track your approval status and campaign assignments from My application after signing in.",
    ],
  },
  {
    title: "Reviewing submissions (Design team)",
    audience: "Design & HR Admin",
    path: "/design",
    steps: [
      "Sign in with a Design or HR Admin role and open Design queue from the nav.",
      "The top row shows live counts by status: New, In production, Completed, Archived.",
      "The Wrap queue lists every wrap with its render, full production spec, and creative brief. The Billboard queue below it does the same for out-of-home placements.",
      "Open a submission to view the full-size image, contact details (email + phone), and update its status as you move it through production.",
    ],
  },
  {
    title: "Recruiting & HR administration",
    audience: "Recruiter & HR Admin",
    path: "/recruiter",
    steps: [
      "Recruiters open Recruiter queue to review applications and move candidates through stages.",
      "HR Admin opens HR admin for the full people view, plus the Review and Design queues.",
      "Use the status controls on each record to keep the pipeline accurate for the whole team.",
    ],
  },
]

export interface HandbookSection {
  id: string
  title: string
  body: string[]
}

// Full standard employee handbook content.
export const HANDBOOK_GENERAL: HandbookSection[] = [
  {
    id: "welcome",
    title: "1. Welcome to Think Easy Agency",
    body: [
      "Welcome to the team. Think Easy Agency connects brands with a nationwide network of vehicle-wrap and out-of-home advertising ambassadors. This handbook explains what we expect from you and what you can expect from us.",
      "This document is a general guide, not a contract of employment, and may be updated. When policies change we will share the updated handbook at this same link.",
    ],
  },
  {
    id: "conduct",
    title: "2. Code of Conduct",
    body: [
      "Treat clients, teammates, ambassadors, and the public with respect and professionalism at all times.",
      "Represent the Think Easy Agency brand positively, especially while driving a wrapped vehicle or attending an activation.",
      "Act with honesty and integrity. Never misrepresent campaign performance, hours, or deliverables.",
      "Follow all applicable laws and traffic regulations while on assignment.",
    ],
  },
  {
    id: "attendance",
    title: "3. Attendance & Scheduling",
    body: [
      "Campaign and event work is scheduled in advance. Confirm assignments promptly and show up on time.",
      "If you cannot make a commitment, notify your coordinator as early as possible so we can arrange coverage.",
      "Repeated no-shows or last-minute cancellations may affect future opportunities.",
    ],
  },
  {
    id: "pto",
    title: "4. Time Off & Availability",
    body: [
      "Ambassador work is flexible — set your availability with your coordinator.",
      "Salaried and hourly staff should request time off through HR with as much notice as possible.",
      "We observe major public holidays; your coordinator will confirm any schedule impact.",
    ],
  },
  {
    id: "communication",
    title: "5. Communication",
    body: [
      "Primary communication happens by email and through the platform. Check messages regularly during active campaigns.",
      "Keep tone professional in all work channels. Ambassador Assist (the in-app chat) can answer common questions any time.",
      "Escalate client concerns to your coordinator rather than resolving disputes independently.",
    ],
  },
  {
    id: "it-security",
    title: "6. IT & Data Security",
    body: [
      "Protect your login. Never share your password; sign in only through the official site.",
      "Client artwork, contact details, and campaign data are confidential. Do not share them outside authorized channels.",
      "Uploaded photos and generated mockups are stored privately and are only visible to authorized staff.",
      "Report any suspected security issue or lost device to HR immediately.",
    ],
  },
  {
    id: "harassment",
    title: "7. Anti-Harassment & Equal Opportunity",
    body: [
      "Think Easy Agency is an equal-opportunity organization. We do not tolerate discrimination or harassment of any kind.",
      "Everyone deserves a safe, respectful environment. Report concerns to HR; all reports are taken seriously and handled confidentially.",
      "Retaliation against anyone who raises a concern in good faith is prohibited.",
    ],
  },
  {
    id: "discipline",
    title: "8. Performance & Disciplinary Process",
    body: [
      "We favor coaching and clear feedback. Most issues are resolved through conversation and follow-up.",
      "Serious or repeated policy violations may lead to a formal warning, suspension of assignments, or termination.",
      "Nothing in this handbook guarantees a fixed disciplinary sequence; we respond to each situation on its facts.",
    ],
  },
  {
    id: "acknowledgment",
    title: "9. Acknowledgment",
    body: [
      "By working with Think Easy Agency you acknowledge that you have read and understood this handbook.",
      "Questions? Contact HR or ask in Ambassador Assist. HR can provide a signable acknowledgment copy on request.",
    ],
  },
]

// System / tools-focused handbook content.
export const HANDBOOK_SYSTEM: HandbookSection[] = [
  {
    id: "accounts-roles",
    title: "Accounts & roles",
    body: [
      "Everyone signs in through Clerk with a work email. Your assigned role determines what you can see.",
      "Applicant: apply and track status. Recruiter: review applications. Design: review and produce wrap/billboard submissions. HR Admin: full access to people and queues.",
      "HR Admin assigns and changes roles. If you cannot reach a page you need, request the correct role from HR.",
    ],
  },
  {
    id: "labs-usage",
    title: "Using the Wrap Lab & Billboard Lab",
    body: [
      "Both labs follow the same flow: configure → Generate mockup → submit to the Design queue.",
      "Generation requires sign-in. Uploading a real photo switches to image-to-image so the client's actual vehicle or a real billboard location is used.",
      "Every submission carries a full spec sheet and creative brief so the design team can build without follow-up.",
    ],
  },
  {
    id: "design-queue",
    title: "Working the Design queue",
    body: [
      "Design and HR Admin roles review all submitted images at /design (Design queue in the nav).",
      "Wraps and billboards each have their own section with status counts. Images are served through secure, signed links.",
      "Update each item's status (New → In production → Completed → Archived) so the whole team sees accurate progress.",
    ],
  },
  {
    id: "support",
    title: "Getting help",
    body: [
      "Use Ambassador Assist (in-app chat) for quick how-to questions.",
      "For account, role, or policy issues, contact HR.",
      "This Training hub is the single source of truth — bookmark and share this link with new hires.",
    ],
  },
]

export interface ToolEntry {
  name: string
  audience: string
  path: string | null
  description: string
}

export const BACKEND_TOOLS: ToolEntry[] = [
  {
    name: "Design queue",
    audience: "Design, HR Admin",
    path: "/design",
    description:
      "Central review location for every wrap and billboard mockup submitted from the labs, with full specs, briefs, contact info, and status controls.",
  },
  {
    name: "Recruiter queue",
    audience: "Recruiter, HR Admin",
    path: "/recruiter",
    description: "Applicant pipeline for reviewing candidates and moving them through hiring stages.",
  },
  {
    name: "HR admin",
    audience: "HR Admin",
    path: "/hr",
    description: "People management, role assignment, and oversight across the recruiting and design queues.",
  },
  {
    name: "Applicant dashboard",
    audience: "Applicant",
    path: "/dashboard",
    description: "Where applicants track approval status, documents, and campaign assignments.",
  },
  {
    name: "Ambassador Assist",
    audience: "Everyone",
    path: null,
    description: "In-app AI chat (bottom-corner button) that answers common questions about the site and program.",
  },
  {
    name: "Secure media storage",
    audience: "Design, HR Admin",
    path: null,
    description:
      "Uploaded photos and AI mockups are stored in private buckets and surfaced only through short-lived signed links to authorized staff.",
  },
]

