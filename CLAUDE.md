# Numbers & Nuance — marketing site

Static marketing site for Karly Rector's bookkeeping / controller / CFO
practice. Plain HTML, CSS and vanilla JS. **No build step, no framework, no
npm install.** Open the files, edit, push.

## Read this first: two people edit this site

Karly and James both update this site from their own Claude sessions, and
more than one session may be open at once. There is no lock. If two sessions
edit the same file from different starting points, one set of changes is lost.

**So, every time, without exception:**

```bash
git pull --rebase        # BEFORE you change anything
# ...make the change...
git add -A && git commit -m "what changed" && git push
```

Push when the change is done rather than batching up a day's work — a short
-lived change is a change that cannot collide. If `git pull --rebase` reports a
conflict, stop and show the person the conflict instead of guessing which side
to keep.

Pushing to `main` deploys. GitHub Pages rebuilds in about a minute.

## Where things live

| File | What it is |
|---|---|
| `shared/content.js` | **Every word on the site.** Single source of truth. |
| `site.js` | Renders the markup from that content. |
| `shared/behaviors.js` | Form validation, spam checks, mobile nav. |
| `site.css` | All styling. Palette is CSS custom properties at the top. |
| `*.html` | Thin shells — `<head>` metadata plus empty mount points. |

**To change wording, edit `shared/content.js` — not the HTML.** The page
bodies are generated. Editing the HTML directly will be overwritten on the
next render and will also make the same text differ between pages.

`<head>` content (title, description, canonical, Open Graph, JSON-LD) *is*
real markup in each `.html` file, because crawlers read it before JS runs.
That is the one place to edit HTML directly — and there are six pages, so
change all of them together.

## Previewing locally

```bash
npx -y serve -l 4321 .
```

Then open `http://localhost:4321/`. Do not open the files with `file://` —
the JS will not load.

## Rules that are easy to break by accident

- **No prices or dollar amounts anywhere.** Deliberate: she quotes per
  engagement.
- **No phone number.** The site is email-only; don't add copy implying a
  phone line ("give us a call").
- **Company voice — "we", not "I".** Even though it is mostly her.
- **She is not a CPA.** Never describe her as one, and never imply tax,
  legal or investment advice. The footer disclaimer says so; keep it.
- **Every `<img>` needs its SVG fallback** (`shared/placeholder.js` wires
  this). Don't add a bare `<img>`.
- **Accessibility is held to WCAG AA.** Text contrast ≥ 4.5:1 (≥ 3:1 for
  large text). Check before changing any colour.

## The contact form

Posts to Web3Forms, which relays to her inbox. The access key in
`SITE.formAccessKey` is **public by design** — it is an alias for the email
address and can only cause mail to be sent *to* her. It is not a leaked
secret.

Spam is handled by two invisible checks in `behaviors.js`: an off-screen
honeypot field named `botcheck`, and a trap that rejects anything submitted
within three seconds. Both show the bot the normal success state. There is no
captcha and nothing for a real visitor to solve.

If the key is ever blank the form falls back to opening a pre-filled email,
so an enquiry is never silently lost.

## Before changing anything visual

Check it at **375px, 768px and 1440px**. The layout is mobile-first and most
regressions show up as horizontal overflow at 375px. A quick check:

```js
document.documentElement.scrollWidth - document.documentElement.clientWidth
```

That must be `0`. Anything above zero means something is pushing the page
sideways.
