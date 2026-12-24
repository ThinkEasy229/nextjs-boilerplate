/**
 * Ready-to-use email sequences for staff. Each sequence is an ordered set of
 * steps (initial contact + timed follow-ups) with a subject and plain-text
 * body. Bodies use {{placeholder}} tokens that are filled from the shared
 * variable inputs in the UI, so a rep can copy-paste or one-click send.
 *
 * This module is intentionally pure (no server-only imports) so the client
 * console can import the data and the renderTemplate helper directly.
 */

export type SequenceVariable = {
  key: string
  label: string
  placeholder: string
}

export type EmailStep = {
  id: string
  label: string
  timing: string
  subject: string
  body: string
}

export type EmailSequence = {
  id: string
  name: string
  audience: string
  description: string
  variables: SequenceVariable[]
  steps: EmailStep[]
}

const SENDER_VARS: SequenceVariable[] = [
  { key: "senderName", label: "Your name", placeholder: "e.g. Xavier" },
  { key: "senderTitle", label: "Your title", placeholder: "e.g. HR Admin" },
]

const FIRST_NAME: SequenceVariable = { key: "firstName", label: "Recipient first name", placeholder: "e.g. Jordan" }
const COMPANY: SequenceVariable = { key: "companyName", label: "Company name", placeholder: "e.g. Riverside Plumbing" }
const POSITION: SequenceVariable = { key: "position", label: "Position / role", placeholder: "e.g. Delivery Driver" }
const START_DATE: SequenceVariable = { key: "startDate", label: "Start date", placeholder: "e.g. Monday, June 3" }

/**
 * Replaces {{token}} occurrences with provided values. When a value is empty,
 * a readable [Label] placeholder is shown instead so the draft stays legible.
 */
export function renderTemplate(
  text: string,
  values: Record<string, string>,
  variables: SequenceVariable[],
): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const value = values[key]?.trim()
    if (value) return value
    const def = variables.find((v) => v.key === key)
    return def ? `[${def.label}]` : `[${key}]`
  })
}

export const EMAIL_SEQUENCES: EmailSequence[] = [
  {
    id: "new-hire",
    name: "New hire onboarding",
    audience: "New employees",
    description: "From offer acceptance through the 30-day check-in. Keeps new hires confident and informed.",
    variables: [FIRST_NAME, POSITION, START_DATE, ...SENDER_VARS],
    steps: [
      {
        id: "welcome",
        label: "Welcome",
        timing: "Day 0 — offer accepted",
        subject: "Welcome to Think Easy Agency, {{firstName}}!",
        body: `Hi {{firstName}},

Welcome to the team! We're thrilled you've accepted the {{position}} role and can't wait to have you on board starting {{startDate}}.

Over the next few days you'll receive everything you need to get set up — paperwork, your first-day schedule, and who to reach out to with questions. There's nothing you need to do right now except get excited.

If anything comes up before your start date, just reply to this email and I'll take care of it.

Welcome aboard,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "first-day-logistics",
        label: "First-day logistics",
        timing: "Day before start",
        subject: "Your first day at Think Easy — what to expect",
        body: `Hi {{firstName}},

We're looking forward to seeing you tomorrow, {{startDate}}! Here's what your first day looks like:

- Arrival: Please arrive at 9:00 AM. Ask for me at the front.
- Bring: A photo ID and any signed paperwork we sent over.
- Dress: Comfortable, business-casual attire.
- Lunch: On us — we'll show you around the area.

Your morning will cover a quick orientation, workspace setup, and introductions to the team. The afternoon eases you into your {{position}} responsibilities.

See you soon,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "day-one",
        label: "Day-one welcome",
        timing: "Start date",
        subject: "Glad you're here, {{firstName}}",
        body: `Hi {{firstName}},

Welcome to your first official day! A few quick things to help you settle in:

- Your accounts and logins are ready — reach out if anything doesn't work.
- Your onboarding checklist lives in your portal; work through it at your own pace this week.
- No question is too small. Everyone here was new once.

I'll check in with you at the end of the day to see how it went.

Here's to a great start,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "week-one-checkin",
        label: "Week 1 check-in",
        timing: "Day 5",
        subject: "How's your first week going?",
        body: `Hi {{firstName}},

You've made it through your first week as a {{position}} — nicely done. I'd love to hear how it's going:

- What's clicking so far?
- Anything still confusing or missing?
- Do you have everything you need to do your job well?

Reply here or grab me anytime. Your feedback this early genuinely helps us improve onboarding for everyone.

Proud to have you here,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "thirty-day-checkin",
        label: "30-day check-in",
        timing: "Day 30",
        subject: "Your 30-day check-in",
        body: `Hi {{firstName}},

Hard to believe it's already been a month! Let's set aside 20 minutes this week to talk through:

- How you're feeling in the {{position}} role
- Wins and challenges from your first month
- Goals and support for the months ahead

Send me a couple of times that work and I'll get it on the calendar.

Thanks for all you've brought to the team so far,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
    ],
  },
  {
    id: "new-client",
    name: "New client onboarding",
    audience: "New clients",
    description: "From signed agreement through install and the review ask. Keeps projects moving and clients reassured.",
    variables: [FIRST_NAME, COMPANY, ...SENDER_VARS],
    steps: [
      {
        id: "kickoff",
        label: "Welcome & kickoff",
        timing: "Day 0 — agreement signed",
        subject: "Welcome to Think Easy Agency, {{companyName}}!",
        body: `Hi {{firstName}},

Thank you for choosing Think Easy Agency — we're excited to get {{companyName}} on the road and turning heads.

Here's what happens next:
1. We'll collect your brand assets and vehicle details.
2. Our design team creates your proof.
3. You approve, we install, you get seen everywhere.

I'm your main point of contact through the whole process. Reply anytime with questions.

Let's build something great,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "asset-intake",
        label: "Design intake",
        timing: "Day 1",
        subject: "Quick items so we can start your design",
        body: `Hi {{firstName}},

To kick off {{companyName}}'s design, could you send over the following when you get a moment?

- Your logo (highest quality file you have)
- Brand colors or any brand guide
- Phone number, website, and any tagline you want on the wrap
- Year, make, and model of each vehicle
- Any inspiration or wraps you love

Once we have these, our designers get to work right away. Reply with the files attached and we're off.

Thanks,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "proof-nudge",
        label: "Proof approval",
        timing: "Day 5",
        subject: "Your {{companyName}} proof is ready for review",
        body: `Hi {{firstName}},

Great news — your design proof is ready! Please take a look and let us know:

- Does everything look correct (phone, website, spelling)?
- Are the colors and layout what you envisioned?
- Any tweaks before we move to production?

We hold your install slot for 5 business days once the proof goes out, so a quick reply keeps everything on schedule.

Excited for you to see it,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "install-scheduled",
        label: "Install scheduled",
        timing: "Day 10",
        subject: "You're on the calendar — install details inside",
        body: `Hi {{firstName}},

Your wrap is approved and scheduled! Here's what to know before install day:

- Please drop the vehicle off clean and with less than a quarter tank of fuel.
- Plan for the vehicle to be with us for the full day.
- Avoid washing the wrap for 48 hours afterward; we'll send full care instructions.

If the date needs to change, just let me know as early as you can.

Almost there,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "post-install-review",
        label: "Thank you + review",
        timing: "Day 20",
        subject: "How's {{companyName}} looking on the road?",
        body: `Hi {{firstName}},

Now that {{companyName}} has been turning heads for a couple of weeks, we'd love to hear how it's going — and if you're happy with the work, a quick review would mean the world to us.

It takes about a minute and helps other local businesses find us. I'll send the link if you reply, or you can leave one wherever you found us.

Thank you again for trusting us with your brand,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
    ],
  },
  {
    id: "recruiting",
    name: "Applicant / recruiting",
    audience: "Job applicants",
    description: "From application received through offer or a respectful decline. Keeps candidates informed at every step.",
    variables: [FIRST_NAME, POSITION, ...SENDER_VARS],
    steps: [
      {
        id: "received",
        label: "Application received",
        timing: "Day 0",
        subject: "We received your application, {{firstName}}",
        body: `Hi {{firstName}},

Thanks for applying for the {{position}} role at Think Easy Agency! This is a quick note to confirm we've received your application and it's in review.

We'll be in touch within a few business days about next steps. In the meantime, feel free to reply with any questions.

Thanks for your interest,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "interview-invite",
        label: "Interview invite",
        timing: "Day 2",
        subject: "Let's talk — interview for the {{position}} role",
        body: `Hi {{firstName}},

We enjoyed reviewing your application and would love to talk further about the {{position}} position.

Could you share a few times that work for you this week? The conversation takes about 30 minutes and can be by phone, video, or in person — whatever's easiest for you.

Looking forward to it,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "post-interview",
        label: "Post-interview follow-up",
        timing: "Day 3",
        subject: "Thanks for your time, {{firstName}}",
        body: `Hi {{firstName}},

Thank you for taking the time to meet with us about the {{position}} role — it was a pleasure getting to know you.

We're finishing up conversations with a few other candidates and expect to have an update for you shortly. We'll be in touch soon either way.

Appreciate your patience,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "offer",
        label: "Offer",
        timing: "Day 5",
        subject: "We'd love to offer you the {{position}} role!",
        body: `Hi {{firstName}},

We're excited to offer you the {{position}} position at Think Easy Agency! Your background and attitude stood out, and we think you'll be a great fit.

I'll follow up with the full offer details and paperwork separately. In the meantime, congratulations — and let me know if any questions come up.

Hope to have you on the team,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "decline",
        label: "Respectful decline",
        timing: "As needed",
        subject: "Update on your application",
        body: `Hi {{firstName}},

Thank you for your interest in the {{position}} role and for the time you invested with us. After careful consideration, we've decided to move forward with another candidate for this position.

This was a difficult decision, and it isn't a reflection of your talent. We'd genuinely welcome a future application as new roles open up.

Wishing you the very best,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
    ],
  },
  {
    id: "sales-follow-up",
    name: "Sales follow-up",
    audience: "Prospects & leads",
    description: "A persistent-but-polite outreach cadence from first contact through a clean break-up email.",
    variables: [FIRST_NAME, COMPANY, ...SENDER_VARS],
    steps: [
      {
        id: "first-contact",
        label: "After first contact",
        timing: "Day 0",
        subject: "Great connecting, {{firstName}}",
        body: `Hi {{firstName}},

Great connecting today! As promised, here's a quick recap of how Think Easy Agency helps businesses like {{companyName}}:

- Eye-catching vehicle wraps that turn your fleet into 24/7 advertising
- In-house design so your brand looks sharp and consistent
- A simple, managed process from proof to install

If it's helpful, I can put together a quick mockup for one of your vehicles — no cost, no obligation. Just say the word.

Talk soon,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "value-follow-up",
        label: "Value follow-up",
        timing: "Day 3",
        subject: "A quick idea for {{companyName}}",
        body: `Hi {{firstName}},

I was thinking about {{companyName}} and wanted to share a quick idea: even a single wrapped vehicle typically generates thousands of local impressions a day — often cheaper per view than any other advertising you're running.

Would it be worth a 15-minute call to see what that could look like for your vehicles? Happy to work around your schedule.

Best,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "proof",
        label: "Case study / proof",
        timing: "Day 7",
        subject: "How a business like yours got seen everywhere",
        body: `Hi {{firstName}},

Wanted to share a quick example: a local home-service company we wrapped started getting "I see your trucks everywhere" comments within weeks — and traced new calls directly back to the wraps.

I'd love to show you what we could do for {{companyName}}. Want me to send over a free mockup on one of your vehicles?

Cheers,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "check-in",
        label: "Check-in",
        timing: "Day 14",
        subject: "Still worth a conversation?",
        body: `Hi {{firstName}},

I know things get busy, so I'll keep this short. Is getting {{companyName}}'s vehicles wrapped still something you're considering this year?

If now isn't the right time, no problem at all — just let me know and I'll follow up down the road. If it is, I'm ready whenever you are.

Thanks,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
      {
        id: "break-up",
        label: "Break-up email",
        timing: "Day 30",
        subject: "Closing the loop",
        body: `Hi {{firstName}},

I don't want to keep cluttering your inbox, so this will be my last note for now. If wrapping {{companyName}}'s vehicles ever moves up the priority list, I'd be glad to pick things back up — just reply anytime.

Wishing you and the team continued success,
{{senderName}}
{{senderTitle}}, Think Easy Agency`,
      },
    ],
  },
]
