/**
 * Ready-to-post marketing content for the team. Copy-paste into LinkedIn,
 * Instagram, Facebook, etc. Edit freely — this is a starting library, not
 * fixed rules. Kept honest for a launching brand: no fabricated client counts
 * or testimonials. Fill in the [bracketed] blanks with real details.
 */

export type Audience = "Clients" | "Ambassadors" | "Hiring" | "Brand"

export interface SocialPost {
  id: string
  audience: Audience
  title: string
  /** The post body, ready to paste. */
  body: string
  hashtags: string[]
  /** Which generated image pairs well with this post. */
  suggestedImage?: string
}

export const PROFILE_COPY = {
  companyTagline: "Vehicle wraps & billboard advertising that get local businesses seen — Southwest Georgia & nationwide.",
  companyAbout: `Think Easy Agency turns vehicles and billboards into advertising that actually gets noticed. We design, produce, and manage campaigns for local businesses and national brands — and you can see a free, photorealistic mockup of your idea in seconds before you spend a dollar.

Based in Camilla, GA. Vehicle wraps across Southwest Georgia; billboard placements nationwide.

• Free mockups, no design fee
• In-house design + professional install
• Managed campaigns with verified reporting
• A vetted Brand Ambassador network putting brands on the road

Get your free mockup: [your app link]`,
  founderHeadline: "Founder at Think Easy Agency | Helping local businesses get seen with vehicle wraps & billboards",
}

export const SOCIAL_POSTS: SocialPost[] = [
  {
    id: "client-launch",
    audience: "Clients",
    title: "Launch announcement (clients)",
    body: `Your business deserves to be seen.

We just launched Think Easy Agency — vehicle wraps and billboard advertising for local businesses across South Georgia (and brands nationwide).

Here's what makes us different: you see a free, photorealistic mockup of your wrap or billboard BEFORE you spend a dollar. No guessing. No design fee just to look.

If you've ever driven past a wrapped truck and thought "that's smart marketing" — that could be your business on every road in town.

Want to see what yours would look like? Comment "MOCKUP" or DM me and I'll send you the link.`,
    hashtags: ["#SouthGeorgia", "#CamillaGA", "#SmallBusiness", "#VehicleWraps", "#Advertising", "#LocalBusiness"],
    suggestedImage: "/marketing/wrap-showcase.png",
  },
  {
    id: "client-problem",
    audience: "Clients",
    title: "Problem/solution (clients)",
    body: `Billboards you rent by the month. Ads people scroll past. Flyers that hit the trash.

Now picture this instead: your brand on a professionally wrapped vehicle, seen by thousands of people a day, every day, for one flat investment — parked outside your shop, driving your routes, sitting in traffic where everyone's already looking.

That's the math that makes vehicle wraps one of the lowest cost-per-impression ads out there.

We design it, produce it, and install it. You just approve the mockup.

Free mockup, zero design fee → [your app link]`,
    hashtags: ["#OutOfHomeAdvertising", "#FleetWraps", "#MarketingTips", "#SmallBusinessMarketing"],
    suggestedImage: "/marketing/client-results.png",
  },
  {
    id: "client-billboard",
    audience: "Clients",
    title: "Billboard angle (clients)",
    body: `Big brands don't advertise because they're big. They're big because they advertise.

You can put your business on a billboard too — and it's more affordable than most owners think. We handle design and placement, local or nationwide.

The first step costs you nothing: see a photorealistic mockup of your billboard before you commit.

DM me "BILLBOARD" and I'll walk you through it.`,
    hashtags: ["#Billboards", "#Advertising", "#BrandAwareness", "#GrowYourBusiness"],
    suggestedImage: "/marketing/billboard-mockup.png",
  },
  {
    id: "hiring-videographer",
    audience: "Hiring",
    title: "Now hiring: Videographers/Photographers",
    body: `WE'RE HIRING — Videographers & Photographers (2 spots) 🎥

Think Easy Agency is booking creators for ongoing client campaign work across South Georgia. This isn't one-off gig hunting — it's steady, recurring shoots.

• $350–$600 per shoot day
• $50–$150 per approved deliverable on top
• Monthly volume bonuses
• 1099 flexibility — set your own availability

You bring your own gear and a portfolio. We bring the bookings.

Know someone with a great reel? Tag them. Apply: [careers link]`,
    hashtags: ["#Hiring", "#Videographer", "#Photographer", "#SouthGeorgiaJobs", "#FreelanceCreative", "#CamillaGA"],
    suggestedImage: "/marketing/now-hiring.png",
  },
  {
    id: "hiring-content",
    audience: "Hiring",
    title: "Now hiring: Content Creators",
    body: `WE'RE HIRING — In-House Content Creators (2 full-time roles)

Want to build a brand's presence from the ground up? We're hiring creators to own Think Easy Agency's OWN social channels — not client work, our story.

• $48K–$60K/yr + quarterly performance bonuses
• Health, PTO, paid holidays
• Company gear + creative budget
• Real growth path as the team scales

Camilla, GA (in-office/hybrid). If you live and breathe short-form video and know how to grow an audience, let's talk.

Apply or tag someone great: [careers link]`,
    hashtags: ["#Hiring", "#ContentCreator", "#SocialMediaJobs", "#MarketingJobs", "#CamillaGA", "#NowHiring"],
    suggestedImage: "/marketing/now-hiring.png",
  },
  {
    id: "hiring-hr",
    audience: "Hiring",
    title: "Now hiring: HR Generalist (remote)",
    body: `WE'RE HIRING — HR Generalist (Full-time, Fully Remote, U.S.)

We're growing fast and need someone to run people operations — hiring, onboarding, compliance, and culture — for our team and ambassador network.

• $58K–$72K/yr + annual bonus
• 100% remote, flexible hours
• Health, PTO, paid holidays
• Direct impact on how the whole company grows

3+ years HR generalist experience, multi-state 1099/W-2 know-how, HRIS fluency (BambooHR a plus).

Apply: [careers link] — and please share with your network.`,
    hashtags: ["#Hiring", "#RemoteJobs", "#HumanResources", "#HRJobs", "#PeopleOps", "#NowHiring"],
    suggestedImage: "/marketing/now-hiring.png",
  },
  {
    id: "ambassador-recruit",
    audience: "Ambassadors",
    title: "Recruit ambassadors",
    body: `Get paid to drive.

We're adding Brand Ambassadors to our network across South Georgia. If you've got a vehicle and you're already on the road every day, you could be earning from it.

Here's how it works:
• We professionally wrap your vehicle with a brand campaign
• You drive your normal routes + occasional local events
• You get paid for verified visibility

No experience needed. You keep your day-to-day — you just get paid while you're out there.

Apply in a few minutes: [apply link]`,
    hashtags: ["#SideHustle", "#SouthGeorgia", "#MakeMoney", "#BrandAmbassador", "#CamillaGA", "#GigWork"],
    suggestedImage: "/marketing/client-results.png",
  },
  {
    id: "brand-behindscenes",
    audience: "Brand",
    title: "Behind the scenes (brand building)",
    body: `Ever wonder how a vehicle wrap actually comes together?

1. You send us your idea (or just your logo)
2. We generate a photorealistic mockup — you see it on a real vehicle in seconds
3. You tweak colors and layout until it's perfect
4. Our team produces and installs it
5. Your brand hits the road

The best part? Step 2 is free. See your idea before you invest a cent.

Try the mockup tool yourself: [free mockup link]`,
    hashtags: ["#BehindTheScenes", "#VehicleWraps", "#DesignProcess", "#SmallBusiness"],
    suggestedImage: "/marketing/wrap-showcase.png",
  },
]

export interface CalendarDay {
  day: string
  focus: Audience
  idea: string
}

/** A simple, repeatable weekly rhythm. Repeat it every week. */
export const CONTENT_CALENDAR: CalendarDay[] = [
  { day: "Monday", focus: "Clients", idea: "Value/education post — why wraps or billboards work (use a problem/solution angle)." },
  { day: "Tuesday", focus: "Brand", idea: "Behind-the-scenes — mockup process, a design in progress, or a wrap install." },
  { day: "Wednesday", focus: "Hiring", idea: "Rotate one open role (videographer → content creator → HR). Ask people to tag/share." },
  { day: "Thursday", focus: "Clients", idea: "Showcase — a mockup or finished wrap. Invite DMs for a free mockup." },
  { day: "Friday", focus: "Ambassadors", idea: "Recruit drivers — 'get paid to drive' post with the apply link." },
  { day: "Saturday", focus: "Brand", idea: "Lighter/personal — founder story, a win, or a local community shout-out." },
  { day: "Sunday", focus: "Clients", idea: "Soft CTA — reshare your best post of the week or a testimonial once you have one." },
]

export const POSTING_TIPS = [
  "Post consistently at the same times — LinkedIn rewards regularity over volume.",
  "Always end with ONE clear call to action (comment a keyword, DM, or click the link).",
  "Reply to every comment within the first hour — it boosts reach dramatically.",
  "Use 3–5 relevant hashtags, not 15. Mix local (#CamillaGA) with topical (#VehicleWraps).",
  "Pair every post with an image or short video — visual posts far outperform text-only.",
  "Ask employees and ambassadors to like/share company posts to widen the first-hour reach.",
  "Replace [bracketed] placeholders with your real links before posting.",
]
