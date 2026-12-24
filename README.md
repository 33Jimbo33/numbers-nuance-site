# Karly's website

The marketing site for Karly Rector's boutique bookkeeping, controller and CFO
practice in Denver, Colorado.

This started as six competing design directions. **The "Boutique" direction
was chosen**, promoted to the project root, and the other five were deleted —
so what's here is now a single site under active development, not a prototype
set. (An archive of the full prototype set is at
`../Karly-prototypes-archive-2026-12-16.zip` if anything needs retrieving.)

Plain HTML, CSS and vanilla JavaScript. No build step, no npm install, no
framework. Six pages (five plus a 404).

**Read [ASSUMPTIONS.md](ASSUMPTIONS.md) before this goes public** — the
services, bio, credentials, two testimonials and both real photographs are
genuine. **The third testimonial is invented and nothing on the page says so**,
and the remaining stock photography is unlicensed.

---

## How to run it

Copy and paste these into Terminal **one at a time**, pressing Enter after each.

**1. Go to the project folder.**

```bash
cd ~/Desktop/Projects/Karly
```

*Points Terminal at the project. Nothing visible happens — that's correct.*

**2. Start the local web server.**

```bash
npx -y serve -l 4321
```

*Starts a small local web server. The first run downloads `serve` (a few
seconds), then it prints an address.*

**3. Open the site.**

```
http://localhost:4321
```

*Press `Ctrl` + `C` in Terminal to stop the server when you're done.*

---

## What's here

| | |
|---|---|
| `index.html` | **Home** |
| `services.html` | **Services** — nine service blocks |
| `about.html` | **About** — the firm, Karly's bio, credentials, location |
| `contact.html` | **Contact** — consultation form |
| `site.css` | All styling. Warm white ground, Marcellus over Figtree, the arch motif. |
| `site.js` | Renders each page from `shared/content.js`. |
| `shared/content.js` | **Every word of copy, every image, and the site config.** Edit here. |
| `shared/behaviors.js` | Form validation, success state, mobile nav. |
| `shared/placeholder.js` | SVG fallback so a failed image never shows a broken icon. |
| `assets/` | Local images. Currently Jaye Regincos's testimonial photo. |
| `copy-proof.html` | Every word on the site in one plain page, for reviewing copy without the design. |
| `ASSUMPTIONS.md` | What's real, what's placeholder, what needs Karly's sign-off. |
| `docs/` | The round-2 revision plan and the LinkedIn content plan. Both executed; kept for reference. |
| `privacy.html` | **Privacy policy** — a generic template, not lawyer-reviewed. |
| `404.html` | Shown for a bad address. GitHub Pages serves it automatically. |

## Name and colour are locked

**Numbers & Nuance** in **light blue**. The `?brand=` and `?palette=` switchers
are gone. To re-theme, change the two keys in `ACTIVE` near the top of
`shared/content.js`; the other names and palettes are still defined there.

## Hosting and deploys

Live at **https://numbers-nuance.com** (went live 24 Dec 2026).

- **Host:** GitHub Pages, free tier, from `33Jimbo33/numbers-nuance-site`
  (public — free Pages requires it, which is why `.gitignore` holds back the
  client details and the assumptions log).
- **Deploy:** push to `main`. Pages rebuilds in about a minute. There is no
  build step, no CI, nothing to run.
- **DNS:** stays at **GoDaddy** — four A records on the apex pointing at
  `185.199.108–111.153`, and `www` as a CNAME to `33jimbo33.github.io`.
  Deliberate: GoDaddy writes her business email's MX/SPF/DKIM records
  automatically, and moving nameservers elsewhere would break that.
- **HTTPS:** Let's Encrypt via GitHub, covering the apex and `www`,
  auto-renewing. `www` and the old `github.io` URL both 301 to the apex.
- **`CNAME`** in the repo root is what binds the domain. Do not delete it;
  removing it drops the custom domain.

To roll back a bad change: `git revert <sha> && git push`. Pages redeploys the
previous state within a minute.

## How the contact form sends mail

**This is set up and working.** A static site cannot send email on its own, so
[Web3Forms](https://web3forms.com) relays each submission to `SITE.email`.
Verified end to end on 23 Dec 2026 with a real submission.

Two settings in `shared/content.js`, nothing else:

```js
formEndpoint:  'https://api.web3forms.com/submit',
formAccessKey: '0ae6e279-…',   // public alias for karly@krconsulting.co
```

The access key is **not a secret** — it is a public alias for the email
address, it can only cause mail to be sent *to* her, and it is meant to ship in
client-side code. No account, password, or dashboard is involved.

**To point the form at a different inbox:** get a new key at web3forms.com
using that address and replace `formAccessKey`. There is nothing else to change
and nothing to log into.

How it behaves:

- **Normally** — posts JSON, shows the success state without leaving the page.
  Because the form collects the sender's email, Web3Forms sets reply-to to the
  prospect, so replying in a mail client goes to them.
- **If Web3Forms rejects it** — note that it answers `HTTP 200` with
  `success:false` for a bad key, so the code checks the `success` flag and not
  just the status. A status-only check would show a cheerful "message sent"
  while silently binning the enquiry.
- **If the key is ever blank** — the form does not post at all; it falls back to
  a pre-filled email to `SITE.email`, so an enquiry is never lost.

### Spam protection

Two invisible checks, no captcha — nothing for a real person to solve:

1. **Honeypot** — a text field named `botcheck`, positioned off-screen, out of
   the tab order and `aria-hidden`, so no visitor can reach it by mouse,
   keyboard or screen reader. Bots fill every field they find; anything that
   fills this one is automated. It is positioned off-screen rather than
   `display:none` because some bots skip hidden fields. `botcheck` is also the
   name Web3Forms watches, so it is caught at their end too.
2. **Timing trap** — five required fields including a message cannot be
   completed in under three seconds. Anything faster is automated.

A caught bot is shown the **ordinary success state** rather than an error.
Telling it what tripped the trap only helps it try again.

Neither check can fire for a real person: the honeypot is unreachable, and
three seconds is far below human speed on this form.

## SEO, AEO and GEO

Technical groundwork is done (23 Dec 2026). Domain: **numbers-nuance.com**.

| In place | Where |
|---|---|
| Search-ready titles + descriptions, per page | each `*.html` `<head>` |
| Canonical URLs, `og:url`, `og:image` | each `*.html` `<head>` |
| `AccountingService` structured data | each page's JSON-LD block |
| `sitemap.xml`, `robots.txt`, `.nojekyll` | project root |
| 1200×630 share card | `assets/share-card.png` |

Two deliberate choices worth knowing:

- **No `review` or `aggregateRating` markup.** One published testimonial is
  invented. Review schema on a fabricated review is precisely what Google's
  spam policy targets. Add ratings only once every testimonial is a real
  client.
- **Titles are static, in the HTML.** `site.js` used to prepend the brand at
  runtime, which produced `Numbers & Nuance — … | Numbers & Nuance` — the name
  twice, 80+ characters, keywords pushed past where Google truncates. That
  override was removed. **Edit titles in the HTML, not in JS.**

Regenerate the share card from `assets/share-card.png` only if the brand
changes; the source HTML for it is not kept in the repo.

### Still to do

- **Google Business Profile** — the single biggest lever for local search, and
  entirely off-site. Register as a *Service Area Business* so her home address
  stays private. Ask Jaye and Lorie for reviews there.
- **FAQ content + `FAQPage` schema** — the biggest on-site content gap, and the
  main lever for answer engines. Needs Karly's real answers.
- **Per-service and per-industry pages.** Nine services and five industries
  currently share one page; dedicated pages are what rank.
- **Her email is on `krconsulting.co`**, not `numbers-nuance.com`. That
  inconsistency splits the business's identity for search engines and AI
  alike. Once GoDaddy email is set up on the new domain, move to
  `karly@numbers-nuance.com` and get a fresh Web3Forms key for it.

## The design

Warm white ground (`#FDFCFA`) with soft charcoal ink — never stark black.
**Marcellus** for display, **Figtree** for body. One signature element, used
throughout: **the arch**, a round-topped mask on the hero image, the founder
portrait, testimonial cards, step numerals and the form's success state. The
pastel does the branding; feminine reads as softness and air rather than
decoration.

## What's verified

Audited across 6 pages × 3 widths — 18 combinations, all clean:

- No horizontal overflow at 375 / 768 / 1440
- No WCAG AA contrast failures
- No broken images; every image has an SVG fallback
- One `h1` per page, no skipped heading levels, landmarks, labelled controls,
  visible focus, `prefers-reduced-motion`, tap targets at least 32px
- Section headings and their eyebrows always share an alignment
- Every page carries a meta description and Open Graph tags
- The contact form POSTs a complete payload, shows its success state, and on
  failure shows an error with a working mailto fallback
- Regression guards that fail the audit on any dollar amount, referral mention,
  "closed by the 12th", "Centennial", or the old fabricated degree
- Three testimonials present, each with a photo or an initials monogram, and
  each quoting Karly by name in the first person

## Before this can go live

These are blockers, roughly in the order they bite:

- **The fabricated testimonial.** Garrett Lind / Northbound Goods is invented.
  As of 23 Dec 2026 the page carries **no indication of this** — the visible
  note and the `data-fabricated` attribute were both removed at James's
  request, so a visitor cannot tell it apart from the two real quotes. The only
  record left is `fabricated: true` in `shared/content.js`. Replace it with a
  real client, or cut the row to two cards.
- **Photography.** Karly's portrait and Jaye's headshot are real and cleared.
  Everything else is unlicensed Unsplash stock, plus one randomuser.me face on
  the invented testimonial. Replace before launch.
- **Confirm the QuickBooks ProAdvisor certification** before it stays on the
  About page.
- **Lorie Theobald's company name** — "Crystal CommuniTea Shop" was inferred
  from her email address, not confirmed.
- **The invented testimonial is still published** (Garrett Lind, Northbound
  Goods). `noindex` was removed from the five content pages on 23 Dec 2026 at
  James's direction, so this is no longer gated by anything — the moment the
  site is deployed, a fabricated testimonial for a real business becomes
  publicly discoverable. Replace it with a real client, or run two
  testimonials.
- **Fill in `og:url` and `og:image`** in each page's head once the domain is
  known, or link previews stay plain text.
- **Have a lawyer read the privacy policy.** It is written to match what the
  site actually does, but it is a template, not legal advice.
