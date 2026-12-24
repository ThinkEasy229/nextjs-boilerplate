# Think Easy Agency — Launch Handoff

This document explains what the app is, how it connects to the main Framer
site, what you need to finish before launch, and how to run day-to-day
operations. You can paste it into Framer, Notion, or a Google Doc.

---

## 1. What this is

A full web application for Think Easy Agency that runs **alongside** your main
Framer marketing site. It handles everything the Framer site can't:

- **Public marketing pages** — home, contact, our work, free mockup, careers/hiring, training hub
- **Two interactive design tools** — the Wrap Lab (vehicle wrap mockups) and the Billboard Lab
- **Brand Ambassador program** — application, review, and onboarding flow
- **Company hiring** — five open positions with an apply-by-email flow
- **Staff back office** — leads, applications, reviews, design queue, and HR/role management

The app lives on a **subdomain**: **`app.thinkeasyagency.com`**
(Framer stays on `thinkeasyagency.com`).

---

## 2. How it connects to your Framer site

Framer is the front door; this app is the interactive/back-office layer. Link
between them like this:

- On the **Framer site**, point buttons/links (e.g. "Get a Free Mockup",
  "Apply", "Careers") to the matching app URL:
  - Free mockup → `https://app.thinkeasyagency.com/free-mockup`
  - Wrap Lab → `https://app.thinkeasyagency.com/studio`
  - Billboard Lab → `https://app.thinkeasyagency.com/billboards`
  - Contact → `https://app.thinkeasyagency.com/contact`
  - Careers / hiring → `https://app.thinkeasyagency.com/careers`
  - Training hub → `https://app.thinkeasyagency.com/training`
- Keep the visual style consistent (navy + amber) so the jump from Framer to
  the app feels seamless.

> If you'd rather use a different subdomain, that's a one-line change in the app
> (`lib/business.ts` → `url`). Just tell your developer the subdomain you want.

---

## 3. Page map

**Public (anyone can view):**

| Page | URL |
| --- | --- |
| Home | `/` |
| Contact / quote | `/contact` |
| Our work | `/work` |
| Free mockup | `/free-mockup` |
| Wrap Lab | `/studio` |
| Billboard Lab | `/billboards` |
| Careers & hiring | `/careers` |
| Training hub | `/training` |
| Apply (ambassador) | `/apply` |
| Staff / Owner login | `/sign-in` |

**Staff-only (require login + the right role):**

| Page | URL | Who can see it |
| --- | --- | --- |
| HR admin + role manager | `/hr` | HR Admin |
| Leads dashboard | `/leads` | HR Admin |
| Reviews | `/reviews` | HR Admin, Recruiter, Design |
| Recruiter queue | `/recruiter` | Recruiter |
| Design queue | `/design` | Design |
| Applicant dashboard | `/dashboard` | Applicant (their own) |

---

## 4. Logins & roles

- **There is no shared master password.** Everyone signs in with their own
  email + password through **Clerk** (the login provider).
- Access is controlled by a **role** on each account. Roles are:
  - **HR Admin** — full access (HR, leads, reviews, design, role management)
  - **Recruiter** — recruiter queue + reviews
  - **Design** — design queue + reviews
  - **Applicant** — their own application only (this is the default for new signups)
- **Sign-in link:** the "Staff & Owner login" link in the site footer, or go to
  `/sign-in` directly.

### First-time owner setup (do this once)

New accounts start as **Applicant**, so your first admin has to be set manually:

1. Sign in on the site once at `/sign-in` to create your account.
2. Go to **dashboard.clerk.com** → your app → **Users** → click your user.
3. Under **Public metadata**, click **Edit** and add:
   ```json
   { "role": "hr_admin" }
   ```
4. Save, then sign out and back in on the site.
5. The HR/Leads/Reviews links now appear in your header.

### After that — manage roles in-app

Once you're an HR Admin, open **`/hr`** → **Team access**. You can change any
team member's role from a dropdown — no more editing Clerk by hand. Safety rails
prevent you from removing your own admin access or the last remaining admin.

---

## 5. Before you launch — your checklist

These are configuration/account steps (the code is ready):

- [ ] **Confirm `hello@thinkeasyagency.com` is a real, monitored inbox.** This
      is now the ONLY contact channel — the contact page, footer, and all five
      "Apply by email" job buttons send here.
- [ ] **Set your first HR Admin** in Clerk (see Section 4).
- [ ] **Switch Clerk to a production instance** tied to `app.thinkeasyagency.com`
      (test keys work for demos but are rate-limited for real traffic). Do this
      in the Clerk dashboard, then update the app's Clerk env vars.
- [ ] **Point the `app` subdomain** at the deployment (Vercel → Domains).
- [ ] **Turn on email alerts** for new leads & applications (see Section 6).
- [ ] **Cancel the old Twilio ("Vilio") subscription** at console.twilio.com so
      billing stops. Its code has been fully removed from the app.
- [ ] *(Optional)* Add social links, Google Business Profile ID, and exact
      street address in `lib/business.ts`.

---

## 6. Notifications (leads & applications)

- New leads and ambassador applications **always save** and appear in the
  dashboards (`/leads`, `/hr`) — nothing is lost.
- **Email alerts** to `hello@thinkeasyagency.com` are built in but **dormant**
  until an email provider is connected. To turn them on:
  1. Create a **Resend** account (resend.com) and verify your sending domain.
  2. Add these environment variables to the project:
     - `RESEND_API_KEY` — your Resend API key
     - `ALERTS_FROM_EMAIL` — e.g. `Think Easy Agency <alerts@thinkeasyagency.com>`
  3. That's it — alerts start sending automatically, no code change needed.

---

## 7. Phone / SMS / AI phone line

Twilio has been removed. When you're ready to add texting or an AI phone line,
the recommended setup is:

- **Text alerts (SMS):** **Telnyx** or **Plivo** — cheaper than Twilio, simple
  API. Drops into the existing `sendSms()` function in `lib/notify.ts`.
- **AI phone receptionist:** **Vapi** or **Bland.ai** — purpose-built AI voice
  agents that give you a real number, a configurable assistant, and call
  transcripts out of the box.

No phone number is shown publicly anywhere right now. To display a business line
later, fill in the phone fields in `lib/business.ts` and it reappears on the
contact page, footer, SEO data, and share images automatically.

---

## 8. Open positions currently live on `/careers`

- **Videographer / Photographer (1099 contractor)** — 2 openings
- **In-House Content Creator (full-time)** — 2 openings
- **HR Generalist (full-time, fully remote)** — 1 opening

Compensation, bonuses, and perks for each are defined in one place
(`lib/openings.ts`) so you can adjust any number without touching the page.
All roles apply via a pre-filled email to `hello@thinkeasyagency.com`.

---

## 9. Making changes

- **Business info** (name, email, address, hours, phone, social, site URL):
  `lib/business.ts`
- **Open job listings & pay:** `lib/openings.ts`
- **Notifications (email/SMS):** `lib/notify.ts`
- **Who can access what:** the `/hr` role manager, or Clerk public metadata

For anything beyond these config files, work with your developer.

---

## 10. Connected services (reference)

- **Clerk** — user accounts, login, roles
- **Supabase** — database + file storage (applications, leads, documents, mockups)
- **BambooHR** — HR sync for approved ambassadors/employees
- **Resend** *(to be connected)* — email alerts

_Last updated at handoff. Keep this doc with your launch materials._
