/* ==================================================================
   content.js — single source of truth for every word on the site.

   ROUND 2 (Aug 2026). Rebuilt after Karly's feedback call and her
   real documents (service menu + three client proposals). Changes:
     · voice is "we" — the firm speaks, not Karly
     · white-glove positioning carries the hero
     · services are her REAL menu (8 sections, near-verbatim)
     · five equal target industries, no revenue bands
     · NO prices or dollar amounts anywhere
     · NO referral program — the site is 4 pages
     · stats bar replaced by 3 testimonial slots (placeholders)
     · bio + photo live on About only
     · months close by the 20th (her real commitment — never the 12th)
     · brand name toggle (?brand=) is DECOUPLED from a new palette
       toggle (?palette=blue|lavender|pink)

   >>> REMAINING FABRICATIONS ARE LISTED IN /ASSUMPTIONS.md <<<
   ================================================================== */
(function (global) {
  'use strict';

  /* ----------------------------------------------------------------
     1. BRAND CONFIG — name/wordmark ONLY. Colors live in PALETTES.
     Switch with ?brand=nn|ff|bb (default nn).
     ---------------------------------------------------------------- */
  /* The name is decided: Numbers & Nuance, on numbers-nuance.com. The two
     rejected candidates were removed on 23 Dec 2026 — they shipped in this
     file, so anything reading the source (a person, a crawler, an LLM) could
     have picked up the wrong business name. One name, everywhere. */
  var BRANDS = {
    nn: {
      key: 'nn',
      name: 'Numbers & Nuance',
      short: 'N&N',
      tagline: 'Precision with judgment.'
    }
  };

  /* ----------------------------------------------------------------
     2. PALETTES — Karly wants to choose a color. Three options, each a
     tint + deep pair (a pastel can't be text on white, so the deep
     companion carries text/buttons/links at AA).
     Switch with ?palette=blue|lavender|pink (default blue).

     Token contract every direction consumes:
       --accent       deep companion — text, buttons, links (AA on white)
       --accent-deep  darker still — hovers
       --accent-tint  the pastel itself — blocks, fills, illustration
       --accent-soft  near-white wash — section backgrounds
       --accent-ink   text color on --accent (white)
     ---------------------------------------------------------------- */
  var PALETTES = {
    blue: {
      key: 'blue',
      name: 'Light blue',
      // Teal-leaning, echoing the accent she already uses on proposals.
      accent: '#16697A',
      accentDeep: '#0E4956',
      accentTint: '#A7DCE8',
      accentSoft: '#EDF6F9',
      accentInk: '#FFFFFF'
    },
    lavender: {
      key: 'lavender',
      name: 'Light purple',
      accent: '#5D4E9C',
      accentDeep: '#40356E',
      accentTint: '#CAC2EC',
      accentSoft: '#F2F0FA',
      accentInk: '#FFFFFF'
    },
    pink: {
      key: 'pink',
      name: 'Pink',
      accent: '#A8365D',
      accentDeep: '#772440',
      accentTint: '#F4C6D4',
      accentSoft: '#FBF0F3',
      accentInk: '#FFFFFF'
    }
  };

  /* ----------------------------------------------------------------
     3. IMAGE MANIFEST — all URLs verified 200 via curl.
     Real photography lives in assets/ and is cleared: Karly's portrait
     (supplied by James) and Jaye's headshot (written permission confirmed
     23 Dec 2026).

     LAUNCH BLOCKER: every Unsplash URL below is still an unlicensed
     stand-in, and the one remaining randomuser.me face belongs to a
     stranger. Replace them with licensed or original photography before
     the site goes public. Tracked in ASSUMPTIONS.md.
     ---------------------------------------------------------------- */
  var U = 'https://images.unsplash.com/';
  var Q = '?auto=format&fit=crop&q=70';

  function unsplash(id, w, h) {
    return U + id + Q + '&w=' + w + (h ? '&h=' + h : '');
  }
  function face(gender, n) {
    return 'https://randomuser.me/api/portraits/' + gender + '/' + n + '.jpg';
  }

  var IMG = {
    heroCalm: {
      src: unsplash('photo-1497366216548-37526070297c', 1600, 1000),
      alt: 'A calm, orderly office interior in soft light',
      label: 'Calm office'
    },
    workspace: {
      src: unsplash('photo-1518976024611-28bf4b48222e', 1200, 800),
      alt: 'A laptop and open notebook on a tidy work surface',
      label: 'Workspace'
    },

    // --- industries (5) ---------------------------------------------
    indCPG: {
      src: unsplash('photo-1760463921697-6ab2c0caca20', 1000, 750),
      alt: 'Packaged consumer products lined up on a retail shelf',
      label: 'Consumer packaged goods'
    },
    indEcom: {
      src: unsplash('photo-1770013413878-2530e2c3d82b', 1000, 750),
      alt: 'An operator checking an online order beside packed boxes',
      label: 'E-commerce'
    },
    indCRE: {
      src: unsplash('photo-1486406146926-c627a92ad1ab', 1000, 750),
      alt: 'The facades of modern commercial buildings',
      label: 'Commercial real estate'
    },
    indPro: {
      src: unsplash('photo-1556761175-b413da4baf72', 1000, 750),
      alt: 'Colleagues working together at a table in a bright office',
      label: 'Business services'
    },
    indMulti: {
      src: unsplash('photo-1454165804606-c3d57bc86b40', 1000, 750),
      alt: 'Plans and documents spread across a desk in review',
      label: 'Multi-entity businesses'
    },

    // --- owner (About page ONLY) ------------------------------------
    /* Karly's real photo, supplied by James 23 Dec 2026. Cropped to 4:5 from
       the original so the arch mask leaves headroom above her head. */
    ownerPortrait: {
      src: 'assets/karly-rector.jpg',
      alt: 'Karly Rector, founder of the practice',
      label: 'Founder portrait'
    },
    colorado: {
      src: unsplash('photo-1663289236654-47c18050f4c0', 1600, 900),
      alt: 'The Denver skyline with the Front Range behind it',
      label: 'Colorado Front Range'
    },

    // --- contact -----------------------------------------------------
    consult: {
      src: unsplash('photo-1460925895917-afdab827c52f', 1200, 800),
      alt: 'A laptop showing financial charts on a clean desk',
      label: 'Consultation'
    }
  };

  /* ----------------------------------------------------------------
     4. SITE-WIDE
     ---------------------------------------------------------------- */
  var SITE = {
    owner: 'Karly Rector',
    ownerFirst: 'Karly',
    city: 'Denver, Colorado',
    region: 'Serving businesses across Colorado and beyond',
    email: 'karly@krconsulting.co',
    hours: 'Monday–Friday, 8am–5pm Mountain',
    /* The contact form posts here. A static site cannot send mail by itself,
       so Web3Forms relays the submission to SITE.email.

       TO TURN THE FORM ON: get a free access key at https://web3forms.com
       (enter karly@krconsulting.co — no account needed, the key is emailed
       to you) and paste it into formAccessKey below. The key is a public
       alias for the email address and is safe to ship in client-side code.

       While formAccessKey is empty the form falls back to opening a
       pre-filled email to SITE.email, which still reaches her inbox, just
       less smoothly. So the form is never broken, only less good. */
    formEndpoint: 'https://api.web3forms.com/submit',
    formAccessKey: '0ae6e279-ad7a-4e85-8ab5-87a237fc9911',
    primaryCta: { label: 'Book a consultation', href: 'contact.html' }
  };

  /* No "Contact" item — the header's "Book a consultation" button already
     points at contact.html, and two links to one page is noise. */
  var NAV = [
    { label: 'Services', href: 'services.html' },
    { label: 'About', href: 'about.html' }
  ];

  /* ----------------------------------------------------------------
     5. HOME — simplified per the call: hero, testimonials, industries,
     services, how it works, closing CTA. Nothing else.
     ---------------------------------------------------------------- */
  var HOME = {
    hero: {
      eyebrow: 'Bookkeeping · Controller · CFO services',
      headline: 'White-glove financial operations for growing businesses.',
      sub: 'We keep the books, run the back office, and deliver financials your bank, your investors, and your CPA can rely on — with the kind of personal, hands-on service that automated firms can’t offer.',
      note: 'A boutique practice, by design. You work with the people who actually do the work.',
      image: IMG.heroCalm
    },

    /* Stats bar replaced by testimonials, per the call.
       ALL THREE ARE PLACEHOLDERS awaiting real client quotes — the
       crystal-shop client is the likeliest first yes. No client
       financial details may appear in any real quote. */
    testimonials: {
      eyebrow: 'What clients say',
      headline: 'Trusted with the books, and with the peace of mind.',
      items: [
        /* REAL — Jaye Regincos, emailed to Karly 9 Dec 2026 in response to a
           direct request for a website testimonial, forwarded by Karly.
           `quote` is a four-sentence selection using her exact words with no
           rewording; `quoteFull` is everything she wrote, kept here so the
           full version is one swap away and nothing is lost.
           Her photo is a capture of her LinkedIn profile picture — SHE HAS NOT
           BEEN ASKED FOR IT. See ASSUMPTIONS.md before launch. */
        {
          real: true,
          quote: 'Karly has been a game changer for our business. Her breakdowns are organized, accurate, and easy to understand, so I always know where things stand. No guessing. If you want someone who brings order, clarity, and peace of mind to your finances, Karly is the one.',
          quoteFull: 'Karly has been a game changer for our business. She takes the numbers and clarifies them. Her breakdowns are organized, accurate, and easy to understand, so I always know where things stand. No guessing. What I value most is her consistency. She shows up, follows through, and cares about getting it right. That kind of reliability gives me the freedom to focus on my priorities. If you want someone who brings order, clarity, and peace of mind to your finances, Karly is the one.',
          name: 'Jaye Regincos',
          role: 'Founder',
          company: 'The Waterbar',
          image: {
            src: 'assets/jaye-regincos.jpg',
            alt: 'Jaye Regincos, founder of The Waterbar',
            label: 'Jaye Regincos'
          }
        },

        /* REAL — Lorie Theobald, emailed to Karly 18 Dec 2026. Website use is
           explicitly authorised: Karly wrote "I'm going to post it on my
           website, so you can just email it over," and this is what came back.
           Quoted in full, verbatim. NO PHOTO — none was provided, so the card
           falls back to initials. Company name is INFERRED from her email
           address (crystalcommuniteashop@yahoo.com); Karly should confirm the
           exact spelling. See ASSUMPTIONS.md. */
        {
          real: true,
          quote: 'I can’t say enough good things about Karly! She is incredibly thorough, honest, and detail oriented, and she truly does an amazing job every single time. It gives me so much peace of mind knowing my finances are in such capable hands. I honestly couldn’t ask for a better accountant. I highly recommend!',
          name: 'Lorie Theobald',
          role: 'Owner',
          company: 'Crystal CommuniTea Shop',
          initials: 'LT'
          /* no `image` — intentional */
        },

        /* FABRICATED — not a real client. Written to make the third card read
           as finished for review. The name, the company and the photo are all
           invented ("Northbound Goods" was checked against real businesses and
           found clear).

           !! MUST BE REPLACED BEFORE THE SITE GOES PUBLIC. !!
           At James's request (23 Dec 2026) the card no longer carries any
           visible or markup marker, so nothing on the page distinguishes it
           from the two real testimonials. The `fabricated` flag below is the
           only remaining record, and it renders nothing. Keep `noindex` on
           until this is a real client quote.

           Voice deliberately matched to the two real testimonials above, which
           share a pattern: open on a personal claim, name Karly and use "she"
           (never "they" or "the firm"), an adjective triplet, a payoff about
           trust or peace of mind, and a direct recommendation to close. Plain
           language throughout — neither real client uses jargon, so this one
           says "our online store and our wholesale accounts" rather than
           "multi-channel Shopify and wholesale". */
        {
          fabricated: true,
          quote: 'Hiring Karly was the best decision we made last year. She untangled two years of messy books across our online store and our wholesale accounts, and never once made me feel behind. She is thorough, responsive, and genuinely invested in getting it right. For the first time, I trust our numbers. I recommend her without hesitation.',
          name: 'Garrett Lind',
          role: 'Co-founder',
          company: 'Northbound Goods',
          image: { src: face('men', 41), alt: 'Garrett Lind', label: 'Garrett Lind' }
        }
      ]
    },

    /* Five equal industries — real target list from the call, written
       from the actual work in her proposals. No revenue figures. */
    industries: {
      eyebrow: 'Who we work with',
      headline: 'Operationally complex businesses are our specialty.',
      sub: 'The common thread isn’t an industry — it’s complexity: multiple entities, multiple channels, inventory, intercompany activity, and books that a generalist can’t keep straight.',
      cards: [
        {
          n: '01',
          title: 'Consumer packaged goods',
          body: 'Inventory, cost of goods sold, and margin clarity for physical-product brands. We reconcile the operational reality — production, fulfillment, returns — into books you can price from.',
          image: IMG.indCPG
        },
        {
          n: '02',
          title: 'E-commerce & retail',
          body: 'Shopify, payment processors, and multi-channel revenue reconciled correctly: holding accounts, merchant fees, discounts, returns, and gift cards each recorded where they belong.',
          image: IMG.indEcom
        },
        {
          n: '03',
          title: 'Commercial real estate',
          body: 'Entity-by-entity books for property portfolios: rent rolls, CAM budgets and reconciliations, tenant correspondence, and annual cash-flow projections.',
          image: IMG.indCRE
        },
        {
          n: '04',
          title: 'Business services',
          body: 'Clean monthly financials for firms that sell expertise — consultancies, agencies, practices — with payroll, receivables, and partner-level reporting handled.',
          image: IMG.indPro
        },
        {
          n: '05',
          title: 'Multi-entity businesses',
          body: 'Consolidated closes across related companies: intercompany expenses tracked and reconciled, each entity’s ledger clean on its own, and the full picture visible on top.',
          image: IMG.indMulti
        }
      ]
    },

    /* Real service menu, compact. Links into services.html. */
    services: {
      eyebrow: 'Services',
      headline: 'The full back office, or exactly the piece you need.',
      sub: 'Engagements are scoped in writing around your operation — from core bookkeeping to fractional CFO work.',
      cards: [
        { n: '01', title: 'Bookkeeping', body: 'Transactions categorized, every account reconciled to statement, monthly.', href: 'services.html#bookkeeping' },
        { n: '02', title: 'Accounts payable & receivable', body: 'Bills processed and paid, invoices sent and collected, vendors managed.', href: 'services.html#apar' },
        { n: '03', title: 'Controller services', body: 'Journal entries, payment-processor reconciliation, internal controls, audit prep, cash flow.', href: 'services.html#controller' },
        { n: '04', title: 'Sales tax management', body: 'Registration, filings, and agency correspondence — including automated systems.', href: 'services.html#salestax' },
        { n: '05', title: 'Payroll', body: 'Setup and ongoing processing, tax notices, new hires and terminations.', href: 'services.html#payroll' },
        { n: '06', title: '1099 preparation', body: 'Annual contractor filings, handled end to end.', href: 'services.html#ten99' },
        { n: '07', title: 'Historical clean up', body: 'Prior periods corrected and reconciled so the books can be trusted again.', href: 'services.html#cleanup' },
        { n: '08', title: 'CFO services', body: 'Planning, analysis, budgeting, and board- or investor-ready financial insight.', href: 'services.html#cfo' },
        { n: '09', title: 'Custom consulting projects', body: 'One-off engagements — assessments, migrations, and cleanup scoped up front.', href: 'services.html#projects' }
      ],
      cta: { label: 'See all services', href: 'services.html' }
    },

    process: {
      eyebrow: 'How it works',
      headline: 'A clear path from first call to a monthly rhythm.',
      steps: [
        {
          n: '01',
          title: 'Consultation',
          body: 'We walk through your entities, your systems, and what’s actually bothering you. If we’re not the right fit, we’ll say so and point you somewhere better.'
        },
        {
          n: '02',
          title: 'Written proposal',
          body: 'A written scope tailored to your operation — what we’ll do, what we’ll need from you, and when you’ll have it. No open-ended engagements.'
        },
        {
          n: '03',
          title: 'Onboarding',
          body: 'Access set up, prior periods reviewed, and any cleanup scoped separately and agreed before it starts. You get a summary of everything we change and why.'
        },
        {
          n: '04',
          title: 'Monthly rhythm',
          body: 'Books closed by the 20th of the following month, financials delivered, and questions answered by the people who did the work.'
        }
      ]
    },

    closing: {
      headline: 'Let’s talk about your books.',
      body: 'A consultation costs nothing and comes with no pitch. Bring the thing that’s bothering you — behind on reconciliation, numbers that don’t make sense, or an operation that’s outgrown its bookkeeper.',
      cta: { label: 'Book a consultation', href: 'contact.html' }
    }
  };

  /* ----------------------------------------------------------------
     6. SERVICES PAGE — her real menu, near-verbatim. NO PRICING.
     ---------------------------------------------------------------- */
  var SERVICES = {
    hero: {
      eyebrow: 'Services',
      headline: 'What we do, and what it includes.',
      sub: 'Every engagement is scoped in writing around your operation. No hourly surprises, no open-ended meters — you’ll always know what’s being done and when it lands.',
      image: IMG.workspace
    },

    blocks: [
      {
        id: 'bookkeeping',
        n: '01',
        title: 'Bookkeeping',
        lede: 'The foundation: accurate, reconciled, on time, every month.',
        includes: [
          'Bank and credit card transactions categorized and classified',
          'Bank accounts and credit cards reconciled to the monthly statement',
          'General ledger and chart of accounts managed and kept clean',
          'Revenue reconciled and classified by channel — including Shopify and other platform payouts, with holding accounts, merchant fees, discounts, returns, and gift cards recorded correctly',
          'Cost of goods sold recorded accurately for inventory businesses',
          'Multi-stream revenue recognition for businesses selling across more than one channel',
          'Books closed by the 20th of the following month'
        ]
      },
      {
        id: 'apar',
        n: '02',
        title: 'Accounts payable & receivable',
        lede: 'The money in and the money out, run on a schedule instead of in a panic.',
        includes: [
          'Bill pay processed, with approval workflows that fit how you operate',
          'W-9s collected from vendors and stored in your accounting or bill-pay system',
          'Vendor records managed and kept current',
          'Invoices prepared and sent, with payment links generated and managed',
          'AR reporting and reconciliations, with follow-up before invoices age out'
        ]
      },
      {
        id: 'controller',
        n: '03',
        title: 'Controller services',
        lede: 'The layer above bookkeeping: controls, accuracy, and financial operations that scale.',
        includes: [
          'Financial adjustments requiring journal entries',
          'Payment processors reconciled — Stripe, PayPal, Shopify, and others',
          'Internal controls implemented and monitored to safeguard assets and ensure accurate financial data',
          'Audit preparation and coordination with auditors',
          'Cash flow management',
          'Inventory, deferred revenue, equity, and other accrual reconciliations',
          'Transitions from cash to accrual accounting, planned and executed',
          'Intercompany expenses tracked and reconciled across related entities',
          'Accounting systems, policies, and workflows managed and improved'
        ]
      },
      {
        id: 'salestax',
        n: '04',
        title: 'Sales tax management',
        lede: 'Registered, filed, and answered for — in every state where you owe it.',
        includes: [
          'Nexus studies completed and analyzed, so you know where you actually owe',
          'Registration with state and local sales tax agencies',
          'Sales tax returns filed',
          'Correspondence managed and issues resolved with tax agencies',
          'Automated sales tax systems managed — Avalara, TaxHero, and others'
        ]
      },
      {
        id: 'payroll',
        n: '05',
        title: 'Payroll',
        lede: 'From first hire to every pay run after.',
        includes: [
          'One-time setup: business registered with state and local tax agencies, employees organized and imported into the payroll system, first payroll run',
          'Ongoing payroll processed on schedule',
          'Payroll-related tax notices managed',
          'New hires and terminations set up and handled in the payroll system'
        ]
      },
      {
        id: 'ten99',
        n: '06',
        title: '1099 preparation',
        lede: 'Contractor filings, handled once a year without the January scramble.',
        includes: [
          'Annual 1099 filings prepared and submitted',
          'Contractor information collected during the year, not after it',
          'Filing submissions tracked to acceptance'
        ]
      },
      {
        id: 'cleanup',
        n: '07',
        title: 'Historical clean up',
        lede: 'For books that are behind, tangled, or simply wrong.',
        includes: [
          'Current state assessed and a written cleanup plan provided before work begins',
          'Prior periods categorized, corrected, and reconciled',
          'Multi-entity and multi-account activity untangled and allocated correctly',
          'A clean handoff into an ongoing monthly rhythm'
        ]
      },
      {
        id: 'cfo',
        n: '08',
        title: 'CFO services',
        lede: 'Senior financial thinking, at the scale you actually need.',
        includes: [
          'Strategic financial planning',
          'Financial analysis and variance analysis against your budget',
          'Modeling and budgeting — forecasts, cash flow models, scenarios',
          'Pricing strategy and margin analysis',
          'Capital allocation',
          'Stakeholder management and C-suite advisory',
          'Support for fundraising and investor relations — preparing the financials and analysis your raise depends on'
        ]
      },
      {
        id: 'projects',
        n: '09',
        title: 'Custom consulting projects',
        lede: 'One-off engagements, scoped and priced before the work starts.',
        includes: [
          'Current-state assessment of your financial systems and reporting, with written recommendations',
          'Formalizing financials for a newly formed entity or business unit',
          'Combining activity across related entities into a single cumulative presentation',
          'Systems migrations and accounting tech stack implementation',
          'Preparing financials for a transaction, a lender, or a diligence request'
        ]
      }
    ],

    /* Kept, per the call — reframed to "we". */
    boundaries: {
      eyebrow: 'Scope',
      headline: 'What we don’t do.',
      sub: 'Naming this is part of doing the job well. A firm that claims all of it is telling you something.',
      items: [
        'We don’t prepare or file income tax returns, and we don’t give tax advice. We make the books clean enough that your CPA’s job is fast and unremarkable, and we work with them directly.',
        'We don’t give investment, legal, or personal financial planning advice. If you need any of it, we know people and we’ll introduce you.',
        'We don’t represent clients before the IRS or state revenue agencies.',
        'We don’t take on work we can’t do to the standard on this page. If your operation needs something different, we’ll say so on the first call.'
      ]
    },

    cta: {
      headline: 'Not sure which of these you need?',
      body: 'That’s what the consultation is for. Bring your questions, or just a description of what feels wrong.',
      cta: { label: 'Book a consultation', href: 'contact.html' }
    }
  };

  /* ----------------------------------------------------------------
     7. ABOUT — Karly's bio + photo live here, not on Home.
     Bio remains FABRICATED apart from her name; flagged for rewrite.
     ---------------------------------------------------------------- */
  var ABOUT = {
    hero: {
      eyebrow: 'About',
      headline: 'A boutique firm, built around the way the work should be done.',
      sub: 'Based in Denver, Colorado. Working with clients across the state and beyond, in person and remotely.',
      image: IMG.workspace
    },

    firm: {
      eyebrow: 'The firm',
      headline: 'White glove isn’t a tagline here. It’s the operating model.',
      body: [
        'We’re a deliberately small practice. The people who reconcile your accounts are the people who answer your questions — there’s no account manager relaying messages to a team you’ll never meet, and no offshore queue your books wait in.',
        'That structure is the point. Automated, high-volume firms are built to keep costs down; we’re built to notice things. When a chargeback repeats, when an intercompany balance drifts, when cash is going to be tight in six weeks — you hear about it from us, early, from someone who knows your file.'
      ]
    },

    founder: {
      eyebrow: 'Founder',
      name: 'Karly Rector',
      /* Drawn from her real career history (LinkedIn, Aug 2026). Former
         employers are deliberately not named — the work is described instead.
         See LINKEDIN-UPDATE-PLAN.md. */
      bio: [
        'Karly Rector founded the practice in 2025, after most of a decade spent inside other people’s back offices.',
        'She came to accounting sideways — through operations rather than through an accounting degree. Grants management and audit resolution for a federal early-childhood program. The back office of a boutique investment bank. Then fund operations for a venture firm, where she ran the books for two dozen entities and handled the back end of the firm’s first IPO. She earned an MBA in finance from the University of Denver along the way.',
        'The specialty came next, as a fractional accountant, controller and CFO for e-commerce and consumer packaged goods startups: multi-stream revenue recognition, inventory reconciliations, sales tax nexus studies, and more than one company’s move from cash to accrual accounting. She then led accounting onboarding for a national firm — assessing what new clients’ books actually looked like, and rebuilding them to standard.',
        'That’s the work she does now, for her own clients. The practice stays small on purpose, because the part that matters — noticing something is off before the client does — doesn’t scale.',
        'Outside the practice, she founded Fortuna’s Club, which ran events for women working in male-dominated industries — finance, accounting, law, real estate and entrepreneurship — and chaired the junior board of Florence Crittenton Services of Colorado.'
      ],
      image: IMG.ownerPortrait,
      caption: 'Karly Rector · Founder'
    },

    values: {
      eyebrow: 'How we work',
      items: [
        {
          n: '01',
          title: 'Discretion is part of the service',
          body: 'We see payroll, draws, and margins. We don’t discuss clients with other clients, and we don’t use your name in marketing without asking first.'
        },
        {
          n: '02',
          title: 'We’d rather tell you early',
          body: 'Bad news doesn’t improve with age. If something in the numbers deserves your attention, you hear it the month we see it.'
        },
        {
          n: '03',
          title: 'Small on purpose',
          body: 'A boutique practice with a deliberate ceiling. It’s why the person who knows your file is the person who answers.'
        }
      ]
    },

    /* MBA is verified (LinkedIn). The ProAdvisor certification is ASSUMED at
       James's direction and is the one unverified credential on the site —
       flagged in ASSUMPTIONS.md for Karly to confirm or remove. */
    credentials: {
      eyebrow: 'Credentials & tools',
      headline: 'On paper, and in practice.',
      items: [
        { label: 'MBA, Finance', meta: 'University of Denver' },
        { label: 'QuickBooks Online ProAdvisor', meta: 'Certified' },
        { label: 'Woman-owned and operated', meta: 'Denver, Colorado' }
      ],
      stack: {
        title: 'Systems we work in daily',
        items: ['QuickBooks Online', 'BILL', 'Shopify', 'Stripe', 'PayPal', 'Gusto', 'Wise', 'Track1099', 'Avalara', 'TaxHero', 'Excel']
      }
    },

    place: {
      eyebrow: 'Where',
      headline: 'Denver, Colorado — and wherever your books are.',
      body: 'We’re based in Denver. Most of the work is remote and always has been, so a client in the mountains or out of state gets the same service as one across town. For Front Range clients, we’re available in person when it’s useful.',
      image: IMG.colorado
    },

    cta: {
      headline: 'The first call is a conversation, not a pitch.',
      body: 'Tell us what’s going on with your books, and we’ll tell you honestly whether we’re the right fit.',
      cta: { label: 'Book a consultation', href: 'contact.html' }
    }
  };

  /* ----------------------------------------------------------------
     8. CONTACT — form screens inbound requests. No revenue dropdown
     (no dollar references sitewide). Industry list = the real five.
     ---------------------------------------------------------------- */
  var CONTACT = {
    hero: {
      eyebrow: 'Contact',
      headline: 'Book a consultation.',
      sub: 'Tell us a little about your operation and what’s going on. We’ll reply within one business day, and if we’re not the right fit, we’ll say so and point you somewhere better.',
      image: IMG.consult
    },

    expectations: {
      eyebrow: 'What happens next',
      steps: [
        { n: '01', title: 'You send this form', body: 'Or email us directly — whichever you prefer.' },
        { n: '02', title: 'We reply within one business day', body: 'With a few questions, or a time to talk.' },
        { n: '03', title: 'We meet', body: 'Video, phone, or in person on the Front Range.' },
        { n: '04', title: 'You get a written proposal', body: 'A clear scope tailored to your operation.' }
      ]
    },

    form: {
      legend: 'Tell us about your business',
      fields: [
        { id: 'cName', name: 'name', label: 'Your name', type: 'text', required: true, autocomplete: 'name' },
        { id: 'cEmail', name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
        { id: 'cPhone', name: 'phone', label: 'Phone', type: 'tel', required: false, autocomplete: 'tel', hint: 'Optional' },
        { id: 'cCompany', name: 'company', label: 'Company', type: 'text', required: true, autocomplete: 'organization' },
        {
          id: 'cIndustry', name: 'industry', label: 'What kind of business?', type: 'select', required: true,
          options: [
            'Consumer packaged goods',
            'E-commerce / retail',
            'Commercial real estate',
            'Business services',
            'Multi-entity business',
            'Something else'
          ]
        },
        {
          id: 'cSoftware', name: 'software', label: 'What are your books in now?', type: 'select', required: false,
          options: ['QuickBooks Online', 'QuickBooks Desktop', 'Xero', 'Spreadsheets', 'Nothing yet', 'Not sure']
        },
        {
          id: 'cMessage', name: 'message', label: 'What’s going on?', type: 'textarea', required: true,
          hint: 'Behind on reconciliation, numbers that don’t make sense, an outgoing bookkeeper, an audit coming — whatever brought you here.'
        },
        {
          id: 'cHeard', name: 'heardFrom', label: 'How did you hear about us?', type: 'select', required: false,
          options: ['Referred by a client', 'Referred by a CPA or attorney', 'Referred by a friend', 'Networking or Chamber of Commerce', 'Search', 'Other']
        }
      ],
      submit: 'Book a consultation',
      submitting: 'Sending…',
      success: {
        title: 'Consultation requested.',
        body: 'Thank you — your message is on its way. We reply within one business day, usually the same day if it is before mid-afternoon Mountain time.',
        again: 'Send another message'
      },
      errorSummary: 'Something needs fixing before this can be sent.'
    }
  };

  /* ----------------------------------------------------------------
     8b. PRIVACY POLICY

     GENERIC TEMPLATE — written to describe what this site actually does
     (a contact form, Google Fonts, static hosting; no analytics, no
     cookies, no accounts, no payments). It is accurate as the site
     stands, but it is not legal advice and has not been reviewed by a
     lawyer. Karly should have one read it before launch, and it must be
     updated if analytics, a booking tool, or a newsletter is ever added.

     The client-data section matters most: it draws the line between
     website visitors and bookkeeping clients, whose data is governed by
     their engagement letter, not by this page.
     ---------------------------------------------------------------- */
  var PRIVACY = {
    eyebrow: 'Privacy',
    title: 'Privacy policy.',
    lede: 'What this website collects, why, and what we do with it. In short: ' +
      'the contact form, and nothing else.',
    effective: 'Last updated 23 December 2026',
    sections: [
      {
        h: 'Who we are',
        p: ['This website is operated by ' + 'Karly Rector' + ', trading as a ' +
            'bookkeeping, controller, and CFO practice based in Denver, Colorado. ' +
            'If you have a question about this policy or about information we ' +
            'hold, write to us and we will answer.']
      },
      {
        h: 'What we collect',
        p: ['Only what you type into the contact form, and only when you ' +
            'submit it. That is your name, email address, company name, and ' +
            'optionally your phone number, your industry, the software you ' +
            'use, how you heard about us, and whatever you write in the ' +
            'message field.'],
        list: [
          'We do not use analytics, tracking pixels, or advertising cookies.',
          'We do not set cookies of our own.',
          'There are no user accounts, and we take no payments through this site.',
          'We do not buy contact information, and we do not sell or rent yours.'
        ]
      },
      {
        h: 'Why we collect it',
        p: ['To read your enquiry and reply to it, and if we go on to work ' +
            'together, to prepare a proposal. That is the whole purpose. We do ' +
            'not add you to a mailing list, and we will not send you marketing ' +
            'you did not ask for.']
      },
      {
        h: 'Who else sees it',
        p: ['Three kinds of service provider, each limited to what it needs:'],
        list: [
          'A form-delivery service, which relays your submission to our inbox.',
          'Our email provider, which stores the message as ordinary email.',
          'Our web host, which records standard server logs (including IP ' +
            'addresses) as part of serving the page.'
        ],
        after: 'This site also loads fonts from Google Fonts, which means your ' +
          'browser requests those files from Google and Google receives your IP ' +
          'address as part of that request. We share your information with no ' +
          'one else, except where the law requires it.'
      },
      {
        h: 'How long we keep it',
        p: ['Enquiries that do not become engagements are deleted within two ' +
            'years. If we do work together, your records are kept for as long ' +
            'as our professional and tax obligations require, which is ' +
            'generally seven years after the engagement ends.']
      },
      {
        h: 'Client information is different',
        p: ['This policy covers visitors to this website. If you become a ' +
            'client, the financial records and account access you give us are ' +
            'governed by your engagement letter, not by this page. That ' +
            'information is treated as confidential, is never used in ' +
            'marketing without your written permission, and is not discussed ' +
            'with other clients.']
      },
      {
        h: 'Security',
        p: ['The site is served over HTTPS, and access to our email and ' +
            'document storage is protected by strong passwords and ' +
            'multi-factor authentication. No method of transmission over the ' +
            'internet is completely secure, so please do not send bank ' +
            'credentials, card numbers, or Social Security numbers through the ' +
            'contact form. If we need something sensitive, we will arrange a ' +
            'secure way to send it.']
      },
      {
        h: 'Your choices',
        p: ['Write to us and we will tell you what we hold about you, correct ' +
            'it, or delete it. Colorado residents have rights under the ' +
            'Colorado Privacy Act, including access, correction, deletion, and ' +
            'data portability. We honour these requests whether or not the law ' +
            'formally requires us to, and we will not treat you differently for ' +
            'making one.']
      },
      {
        h: 'Children',
        p: ['This site is for businesses. It is not directed at children, and ' +
            'we do not knowingly collect information from anyone under 16.']
      },
      {
        h: 'Changes',
        p: ['If this policy changes, the date at the top of the page changes ' +
            'with it. Material changes will be described here rather than made ' +
            'quietly.']
      }
    ],
    contactTitle: 'Questions',
    contactBody: 'Email us and we will respond within one business day.'
  };

  /* ----------------------------------------------------------------
     9. FOOTER — no referral links; palette + brand switchers.
     ---------------------------------------------------------------- */
  var FOOTER = {
    blurb: 'White-glove bookkeeping, controller, and CFO services for operationally complex businesses — from consumer brands and e-commerce to commercial real estate and multi-entity operations.',
    columns: [
      {
        title: 'Pages',
        links: [
          { label: 'Home', href: 'index.html' },
          { label: 'Services', href: 'services.html' },
          { label: 'About', href: 'about.html' },
          { label: 'Contact', href: 'contact.html' }
        ]
      },
      {
        title: 'Services',
        links: [
          { label: 'Bookkeeping', href: 'services.html#bookkeeping' },
          { label: 'AP & AR', href: 'services.html#apar' },
          { label: 'Controller', href: 'services.html#controller' },
          { label: 'Payroll', href: 'services.html#payroll' },
          { label: 'CFO services', href: 'services.html#cfo' }
        ]
      }
    ],
    contactTitle: 'Contact',
    legal: 'Bookkeeping, controller, and CFO services. Not a CPA firm. No tax, legal, or investment advice is offered.',
    /* Legal links sit in the bottom bar, away from the main navigation. */
    bottomLinks: [
      { label: 'Privacy policy', href: 'privacy.html' }
    ],
    copyright: function () {
      return '© ' + new Date().getFullYear() + ' ' + BRANDS[ACTIVE.brandKey].name + '. All rights reserved.';
    }
  };

  /* ----------------------------------------------------------------
     10. PARAM RESOLUTION + CSS VARIABLE INJECTION
     ?brand= and ?palette= are independent.
     ---------------------------------------------------------------- */
  /* Production: the business name and the palette are decided, so there is
     no switching any more. Change the two keys in ACTIVE below to re-theme. */
  function param(name, table, fallback) { return fallback; }

  function applyPalette(p) {
    var r = document.documentElement;
    r.style.setProperty('--accent', p.accent);
    r.style.setProperty('--accent-deep', p.accentDeep);
    r.style.setProperty('--accent-tint', p.accentTint);
    r.style.setProperty('--accent-soft', p.accentSoft);
    r.style.setProperty('--accent-ink', p.accentInk);
    r.setAttribute('data-palette', p.key);
  }

  /* Preserve ?brand= and ?palette= across internal navigation, keeping
     fragments intact. Defaults are omitted to keep URLs clean. */
  function preserveParamsInLinks(brandKey, paletteKey) {
    var parts = [];
    if (brandKey !== 'nn') parts.push('brand=' + brandKey);
    if (paletteKey !== 'blue') parts.push('palette=' + paletteKey);
    if (!parts.length) return;
    var qs = parts.join('&');
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href');
      if (!href) continue;
      if (/^(https?:|mailto:|tel:|#|data:)/i.test(href)) continue;
      if (href.indexOf('brand=') !== -1 || href.indexOf('palette=') !== -1) continue;
      var hash = '';
      var hi = href.indexOf('#');
      if (hi !== -1) { hash = href.slice(hi); href = href.slice(0, hi); }
      a.setAttribute('href', href + (href.indexOf('?') === -1 ? '?' : '&') + qs + hash);
    }
  }

  /* Image tag helper — guarantees the onerror fallback is never forgotten. */
  function img(obj, opts) {
    opts = opts || {};
    if (!obj) return '';
    var cls = opts.className ? ' class="' + opts.className + '"' : '';
    var sizes = (opts.width ? ' width="' + opts.width + '"' : '') +
      (opts.height ? ' height="' + opts.height + '"' : '');
    var loading = opts.eager ? '' : ' loading="lazy" decoding="async"';
    return '<img src="' + obj.src + '" alt="' + (obj.alt || '') + '"' + cls + sizes + loading +
      ' data-ph-label="' + (obj.label || obj.alt || 'Image') + '"' +
      (opts.tone ? ' data-ph-tone="' + opts.tone + '"' : '') +
      ' onerror="PLACEHOLDER.swap(this)">';
  }

  /* ----------------------------------------------------------------
     EXPORT
     ---------------------------------------------------------------- */
  var ACTIVE = {
    brandKey: param('brand', BRANDS, 'nn'),
    paletteKey: param('palette', PALETTES, 'blue')
  };

  global.CONTENT = {
    BRANDS: BRANDS,
    PALETTES: PALETTES,
    brandKey: ACTIVE.brandKey,
    brand: BRANDS[ACTIVE.brandKey],
    paletteKey: ACTIVE.paletteKey,
    palette: PALETTES[ACTIVE.paletteKey],
    IMG: IMG,
    SITE: SITE,
    NAV: NAV,
    HOME: HOME,
    SERVICES: SERVICES,
    ABOUT: ABOUT,
    CONTACT: CONTACT,
    PRIVACY: PRIVACY,
    FOOTER: FOOTER,
    applyPalette: applyPalette,
    preserveParamsInLinks: preserveParamsInLinks,
    img: img
  };

  /* Apply palette immediately (before paint) to avoid a color flash. */
  applyPalette(PALETTES[ACTIVE.paletteKey]);
})(window);
