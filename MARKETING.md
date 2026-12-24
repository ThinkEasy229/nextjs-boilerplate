# Think Easy Agency — Marketing & Growth Kit

A copy-paste-ready pack to bring in **clients, customers, and employees**. Everything here is also live and copyable inside the app at **`/marketing`** (sign in as staff — Marketing appears in the top nav).

> Note: v0 cannot log into or post to LinkedIn for you, run ads, or create real clients. This kit gives you the assets and a repeatable plan so *you* can post consistently and convert the attention into leads. Consistency beats cleverness — posting 3x/week for 8 weeks is what actually works.

---

## 1. The core offer (say this everywhere)

**See a free, photorealistic mockup of your vehicle wrap or billboard before you spend a dollar.**

- Primary link to share everywhere: **https://app.thinkeasyagency.com/free-mockup**
- One team: design → production → install → managed campaign with reporting.
- Local (Southwest Georgia vehicle wraps) + nationwide (billboard placements).

---

## 2. LinkedIn profile & company page copy

### Personal headline (owner)
> Helping Southwest Georgia businesses get *seen* | Vehicle wraps & billboard advertising | Free mockups at Think Easy Agency

### Personal "About" section
> I run Think Easy Agency, where we turn vehicles and billboards into advertising that actually gets your business noticed.
>
> Most businesses know they should advertise but hesitate because they can't picture the result. So we fixed that: we'll show you a free, photorealistic mockup of your wrap or billboard before you commit to anything.
>
> From design to professional install to a managed campaign with real reporting — one team handles it all.
>
> Want to see what your brand looks like on the road? Get a free mockup: app.thinkeasyagency.com/free-mockup

### Company page tagline
> Vehicle wraps & billboard advertising that gets your business seen. Free mockups, no obligation.

### Company "About"
> Think Easy Agency designs, produces, and manages high-impact vehicle wraps and billboard campaigns for businesses across Southwest Georgia and nationwide. See your idea as a free photorealistic mockup before you spend a dollar, then let our team handle design, install, and a fully managed campaign with verified reporting.

---

## 3. Post pack (copy-paste)

Each post is written to be pasted directly into LinkedIn. Swap in real photos/results as you get them. Pair each with the matching image in `/public/marketing/`.

### POST 1 — Launch / intro (image: wrap-showcase.png)
> Your business drives past thousands of potential customers every day. Are they seeing you?
>
> At Think Easy Agency, we turn everyday vehicles into moving billboards — and static billboards into can't-miss local landmarks.
>
> Here's the part most people don't expect: we'll show you a free, photorealistic mockup of your wrap or billboard *before* you spend a dollar. No design fee. No obligation. Just a clear picture of what "getting seen" looks like for your brand.
>
> See yours here 👉 app.thinkeasyagency.com/free-mockup
>
> #VehicleWraps #Advertising #SmallBusiness #SouthGeorgia

### POST 2 — Free mockup hook (image: billboard-mockup.png)
> "I don't know what it would even look like."
>
> That's the #1 reason businesses put off advertising. So we removed it.
>
> Tell us your idea and we'll send back a free, photorealistic mockup — your logo, your colors, on a real vehicle or billboard. See it before you commit to anything.
>
> Free. No obligation. Takes seconds to start.
> 👉 app.thinkeasyagency.com/free-mockup

### POST 3 — Now hiring: creative team (image: now-hiring.png)
> We're growing, and we're hiring in Southwest Georgia. 📣
>
> • 2 Videographers / Photographers (1099, per-shoot + bonuses)
> • 2 In-House Content Creators (full-time, salary + benefits + quarterly bonuses)
> • 1 HR Generalist (fully remote, full-time)
>
> If you love making brands look great and want competitive pay with real upside, we want to meet you.
>
> See the roles and apply 👉 app.thinkeasyagency.com/careers
>
> #Hiring #ContentCreator #Videographer #RemoteJobs #GeorgiaJobs

### POST 4 — Ambassador recruitment (image: client-results.png)
> Got a car and some free time? Get paid to drive.
>
> Our Brand Ambassador Network pays everyday drivers to run a professionally wrapped vehicle for real campaigns. You drive like normal — the wrap does the advertising.
>
> Apply to become an ambassador 👉 app.thinkeasyagency.com/apply
>
> #SideHustle #EarnMoney #BrandAmbassador

### POST 5 — Education / authority (no image needed, or wrap-showcase.png)
> A vehicle wrap costs a fraction of what most businesses spend on ads every month — and it works 24/7 without a monthly bill.
>
> One wrapped vehicle can generate thousands of visual impressions a day in your local market. It parks outside your shop. It sits in traffic. It shows up at every job site. And it never stops.
>
> That's not a cost. That's a rolling asset.
>
> Curious what yours would look like? Free mockup, no obligation 👉 app.thinkeasyagency.com/free-mockup

### POST 6 — Referral ask (image: client-results.png)
> Know a local business that deserves to be seen?
>
> Refer them to Think Easy Agency. When they launch their first campaign with us, you earn a referral reward. Just send them our free mockup link — we'll take it from there.
>
> 👉 app.thinkeasyagency.com/free-mockup
>
> #Referral #SmallBusiness #WordOfMouth

---

## 4. Weekly content calendar (repeatable)

Pick **3 posting days** (e.g. Tue / Thu / Sat) and rotate these themes. Repeat the 3-week cycle; you'll never run out.

| Week | Day 1 (client) | Day 2 (proof / education) | Day 3 (team / community) |
|------|----------------|---------------------------|--------------------------|
| 1 | Free mockup hook (Post 2) | Education post (Post 5) | Now hiring (Post 3) |
| 2 | Before/after or new wrap photo | Client shout-out / testimonial | Ambassador recruitment (Post 4) |
| 3 | Free mockup reminder + CTA | "Why wraps work" stat/tip | Referral ask (Post 6) |

**Rules that make it work:**
1. End every client-facing post with the free-mockup link.
2. Post real photos the moment you complete a job — a phone photo of a finished wrap outperforms any stock image.
3. Reply to every comment within a few hours — engagement compounds reach.
4. Reshare your best-performing post to your personal profile *and* the company page.
5. Ask 3 happy customers for a 1-line testimonial each month; turn each into a Day-2 post.

---

## 5. Branded images (ready to use)

All in `/public/marketing/` — download from the deployed site or the repo:

- `wrap-showcase.png` — fleet of wrapped vehicles. Use for launch + authority posts.
- `billboard-mockup.png` — blank billboard at dusk. Use for the free-mockup hook.
- `now-hiring.png` — creative hiring background. Use for job posts.
- `client-results.png` — wrapped van in a busy downtown. Use for reach/referral posts.

These are also wired into the site: the homepage hero and the social link-preview (the image that shows when you paste your link into LinkedIn/Facebook/iMessage) now use `wrap-showcase.png`.

---

## 6. What's live on the site (conversion machinery)

- **Client-first homepage** — leads with "Get your business seen everywhere," free-mockup CTA, a value-props trust strip, and a referral block. Ambassador and careers are secondary paths.
- **Free mockup tool** — the main lead magnet at `/free-mockup`.
- **Lead capture** — every mockup/contact submission saves to the `/leads` dashboard and (once `RESEND_API_KEY` is added) emails `hello@thinkeasyagency.com`.
- **SEO** — `sitemap.xml` and `robots.txt` are live so Google can index you; rich link previews are set for social sharing.
- **`/marketing` page** — this whole kit, in-app, with copy buttons for each post (staff-only).

---

## 7. Your growth checklist

- [ ] Post 3x/week using the calendar above (biggest lever — do this first).
- [ ] Paste `app.thinkeasyagency.com/free-mockup` into your LinkedIn profile, company page, and every post.
- [ ] Update your LinkedIn headline + About with the copy in Section 2.
- [ ] Photograph every finished job and post it within 24 hours.
- [ ] Ask each happy customer for a 1-line testimonial + permission to post their wrap.
- [ ] Set up a Google Business Profile (free) so local searches find you.
- [ ] Add `RESEND_API_KEY` so you get emailed the instant a lead comes in (see HANDOFF.md).
- [ ] Connect your real LinkedIn company page URL and social links to `lib/business.ts`.
