/* ==================================================================
   SITE · render module (formerly the "Boutique" direction)
   Reads the round-2 CONTENT schema and emits Boutique markup.
   Interaction logic (forms, mobile nav) lives in shared/behaviors.js.
   ================================================================== */
(function (global) {
  'use strict';

  var C = global.CONTENT;
  var B = global.BEHAVIORS;
  var img = C.img;
  var esc = B.esc;
  var mount = B.mount;
  var fieldHTML = B.fieldHTML;

  /* ---------------------------------------------------------- pieces */
  /* `center` must drive the whole header, not just the eyebrow ornament.
     It used to rely on the section carrying .sec--center in the HTML, which
     meant a centred eyebrow could sit above a left-aligned heading wherever
     that class was missing. */
  function sechead(eyebrow, title, lede, center) {
    return '<header class="sechead' + (center ? ' sechead--center' : '') + '">' +
      '<p class="eyebrow' + (center ? ' eyebrow--center' : '') + '">' + esc(eyebrow) + '</p>' +
      '<h2>' + esc(title) + '</h2>' +
      (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') +
      '</header>';
  }

  function orn() {
    return '<div class="orn" aria-hidden="true"><i></i></div>';
  }

  function arch(image, ratio, cap, framed) {
    if (!image) return '';
    var inner = '<div class="arch ' + (ratio || 'r-wide') + '">' + img(image) + '</div>';
    if (framed) {
      inner = '<div class="arch--frame arch"><div class="arch__inner ' + (ratio || 'r-wide') + '">' + img(image) + '</div></div>';
    }
    return '<figure style="margin:0">' + inner +
      (cap ? '<figcaption class="shot__cap">' + esc(cap) + '</figcaption>' : '') +
      '</figure>';
  }

  /* ---------------------------------------------------------- chrome */
  function header(current) {
    var b = C.brand;
    var links = C.NAV.map(function (n) {
      return '<li><a href="' + n.href + '"' + (n.href === current ? ' aria-current="page"' : '') + '>' +
        esc(n.label) + '</a></li>';
    }).join('');

    return '<div class="hdr__in">' +
        '<a class="mark" href="index.html">' +
          '<span class="mark__name">' + esc(b.name) + '</span>' +
          '<span class="mark__sub">' + esc(C.SITE.city) + '</span>' +
        '</a>' +
        '<nav class="nav" aria-label="Primary"><ul>' + links + '</ul></nav>' +
        '<a class="btn hdr__cta" href="' + C.SITE.primaryCta.href + '">' + esc(C.SITE.primaryCta.label) + '</a>' +
        '<button class="navtoggle" type="button" id="navToggle" aria-expanded="false" aria-controls="mobNav">Menu</button>' +
      '</div>' +
      '<div class="mobnav" id="mobNav" data-open="false"><ul>' + links + '</ul>' +
        '<a class="btn" href="' + C.SITE.primaryCta.href + '">' + esc(C.SITE.primaryCta.label) + '</a></div>';
  }

  function footer() {
    var b = C.brand, F = C.FOOTER, S = C.SITE;
    var cols = F.columns.map(function (col) {
      return '<div><h2 class="ftr__h">' + esc(col.title) + '</h2><ul>' +
        col.links.map(function (l) { return '<li><a href="' + l.href + '">' + esc(l.label) + '</a></li>'; }).join('') +
        '</ul></div>';
    }).join('');

    return '<div class="wrap"><div class="ftr__grid">' +
        '<div><span class="mark">' +
          '<span class="mark__name">' + esc(b.name) + '</span>' +
          '<span class="mark__sub">' + esc(b.tagline) + '</span></span>' +
          '<p class="ftr__blurb">' + esc(F.blurb) + '</p></div>' + cols +
        '<div><h2 class="ftr__h">' + esc(F.contactTitle) + '</h2><ul>' +
          '<li><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a></li>' +
          '<li>' + esc(S.city) + '</li>' +
          '<li>' + esc(S.hours) + '</li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="ftr__bottom">' +
        '<p class="ftr__legal">' + esc(F.legal) + '</p>' +
        '<p class="ftr__copy">' + esc(F.copyright()) +
          (F.bottomLinks || []).map(function (l) {
            return ' · <a href="' + l.href + '">' + esc(l.label) + '</a>';
          }).join('') +
        '</p>' +
      '</div></div>';
  }

  /* ---------------------------------------------------------- HOME */
  function home() {
    var H = C.HOME, S = C.SITE;

    mount('s-hero',
      '<div class="wrap">' +
        '<p class="eyebrow eyebrow--center">' + esc(H.hero.eyebrow) + '</p>' +
        '<h1>' + esc(H.hero.headline) + '</h1>' +
        '<p class="lede">' + esc(H.hero.sub) + '</p>' +
        '<p class="hero__note">' + esc(H.hero.note) + '</p>' +
        '<div class="btnrow btnrow--center">' +
          '<a class="btn" href="' + S.primaryCta.href + '">' + esc(S.primaryCta.label) + '</a>' +
          '<a class="btn btn--ghost" href="services.html">See our services</a>' +
        '</div>' +
        '<div class="hero__arch">' + arch(H.hero.image, 'r-wide', null, true) + '</div>' +
      '</div>');

    var T = H.testimonials;
    mount('s-quotes',
      '<div class="wrap">' +
        sechead(T.eyebrow, T.headline, null, true) +
        '<div class="quotes">' +
          T.items.map(function (t) {
            /* No photo? Fall back to initials in the same circular frame, so
               the three cards stay visually consistent. */
            var avatar = t.image
              ? '<span class="quote__ph">' + img(t.image, { width: 116, height: 116 }) + '</span>'
              : '<span class="quote__ph quote__ph--initials" aria-hidden="true">' +
                  esc(t.initials || t.name.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2)) +
                '</span>';
            return '<figure class="quote">' +
              '<blockquote>' + esc(t.quote) + '</blockquote>' +
              '<figcaption>' + avatar +
              '<span><span class="quote__nm">' + esc(t.name) + '</span>' +
              '<span class="quote__rl">' + esc(t.role) + ' · ' + esc(t.company) + '</span></span>' +
              '</figcaption></figure>';
          }).join('') +
        '</div>' +
      '</div>');

    var I = H.industries;
    mount('s-inds',
      '<div class="wrap">' +
        sechead(I.eyebrow, I.headline, I.sub, true) +
        '<div class="cards cards--five">' +
          I.cards.map(function (c) {
            return '<article class="card">' +
              '<div class="arch">' + img(c.image) + '</div>' +
              '<div class="card__body">' +
                '<span class="card__n">' + esc(c.n) + '</span>' +
                '<h3>' + esc(c.title) + '</h3>' +
                '<p>' + esc(c.body) + '</p>' +
              '</div></article>';
          }).join('') +
        '</div>' +
      '</div>');

    var V = H.services;
    mount('s-svcs',
      '<div class="wrap">' +
        sechead(V.eyebrow, V.headline, V.sub, true) +
        '<div class="svclist">' +
          V.cards.map(function (c) {
            return '<a class="svc" href="' + c.href + '">' +
              '<span class="svc__n">' + esc(c.n) + '</span>' +
              '<h3>' + esc(c.title) + '</h3>' +
              '<span class="svc__go">Details</span>' +
              '<p>' + esc(c.body) + '</p></a>';
          }).join('') +
        '</div>' +
        '<div class="btnrow btnrow--center" style="margin-top:36px">' +
          '<a class="btn btn--soft" href="' + V.cta.href + '">' + esc(V.cta.label) + '</a>' +
        '</div>' +
      '</div>');

    var P = H.process;
    mount('s-process',
      '<div class="wrap">' +
        sechead(P.eyebrow, P.headline, null, true) +
        '<div class="steps">' +
          P.steps.map(function (s) {
            return '<article class="step"><span class="step__n">' + esc(s.n) + '</span>' +
              '<h3>' + esc(s.title) + '</h3><p>' + esc(s.body) + '</p></article>';
          }).join('') +
        '</div>' +
      '</div>');

    mount('s-closer',
      '<div class="wrap">' + orn() +
        '<h2>' + esc(H.closing.headline) + '</h2>' +
        '<p>' + esc(H.closing.body) + '</p>' +
        '<div class="btnrow btnrow--center">' +
          '<a class="btn" href="' + H.closing.cta.href + '">' + esc(H.closing.cta.label) + '</a>' +
        '</div>' +
      '</div>');
  }

  /* ---------------------------------------------------------- SERVICES */
  function services() {
    var V = C.SERVICES;

    mount('s-phero',
      '<div class="wrap">' +
        '<p class="eyebrow eyebrow--center">' + esc(V.hero.eyebrow) + '</p>' +
        '<h1>' + esc(V.hero.headline) + '</h1>' +
        '<p class="lede">' + esc(V.hero.sub) + '</p>' +
      '</div>');

    mount('s-blocks', V.blocks.map(function (b) {
      return '<section class="sblock" id="' + b.id + '">' +
        '<div class="wrap"><div class="sblock__grid">' +
          '<div>' +
            '<p class="eyebrow">Service ' + esc(b.n) + '</p>' +
            '<h2>' + esc(b.title) + '</h2>' +
            '<p class="sblock__lede">' + esc(b.lede) + '</p>' +
          '</div>' +
          '<ul class="checks">' +
            b.includes.map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('') +
          '</ul>' +
        '</div></div></section>';
    }).join(''));

    var Bd = V.boundaries;
    mount('s-bounds',
      '<div class="wrap">' +
        sechead(Bd.eyebrow, Bd.headline, Bd.sub, true) +
        '<ul class="bounds">' +
          Bd.items.map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('') +
        '</ul>' +
      '</div>');

    mount('s-closer',
      '<div class="wrap">' + orn() +
        '<h2>' + esc(V.cta.headline) + '</h2>' +
        '<p>' + esc(V.cta.body) + '</p>' +
        '<div class="btnrow btnrow--center">' +
          '<a class="btn" href="' + V.cta.cta.href + '">' + esc(V.cta.cta.label) + '</a>' +
        '</div>' +
      '</div>');
  }

  /* ---------------------------------------------------------- ABOUT */
  function about() {
    var A = C.ABOUT;

    mount('s-phero',
      '<div class="wrap">' +
        '<p class="eyebrow eyebrow--center">' + esc(A.hero.eyebrow) + '</p>' +
        '<h1>' + esc(A.hero.headline) + '</h1>' +
        '<p class="lede">' + esc(A.hero.sub) + '</p>' +
      '</div>');

    mount('s-firm',
      '<div class="wrap"><div class="split">' +
        '<div class="split__text">' +
          '<p class="eyebrow">' + esc(A.firm.eyebrow) + '</p>' +
          '<h2 style="margin:18px 0 20px">' + esc(A.firm.headline) + '</h2>' +
          A.firm.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '</div>' +
        arch(C.IMG.workspace, 'r-portrait', null, true) +
      '</div></div>');

    mount('s-founder',
      '<div class="wrap"><div class="split split--founder">' +
        '<div class="founder-arch">' + arch(A.founder.image, 'r-portrait', A.founder.caption) + '</div>' +
        '<div class="split__text">' +
          '<p class="eyebrow">' + esc(A.founder.eyebrow) + '</p>' +
          '<h2 style="margin:18px 0 20px">' + esc(A.founder.name) + '</h2>' +
          A.founder.bio.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '</div>' +
      '</div></div>');

    mount('s-values',
      '<div class="wrap">' +
        sechead(A.values.eyebrow, 'Three things that are true of every engagement.', null, true) +
        '<div class="values">' +
          A.values.items.map(function (v) {
            return '<article class="value"><span class="value__n">' + esc(v.n) + '</span>' +
              '<h3>' + esc(v.title) + '</h3><p>' + esc(v.body) + '</p></article>';
          }).join('') +
        '</div>' +
      '</div>');

    var K = A.credentials;
    mount('s-creds',
      '<div class="wrap">' +
        sechead(K.eyebrow, K.headline, null, true) +
        '<div class="creds">' +
          K.items.map(function (c) {
            return '<div class="cred"><div class="cred__l">' + esc(c.label) + '</div>' +
              '<div class="cred__m">' + esc(c.meta) + '</div></div>';
          }).join('') +
        '</div>' +
        '<div class="stack"><h3 class="stack__h">' + esc(K.stack.title) + '</h3><ul>' +
          K.stack.items.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') +
        '</ul></div>' +
      '</div>');

    mount('s-place',
      '<div class="wrap"><div class="split">' +
        '<div class="split__text">' +
          '<p class="eyebrow">' + esc(A.place.eyebrow) + '</p>' +
          '<h2 style="margin:18px 0 20px">' + esc(A.place.headline) + '</h2>' +
          '<p>' + esc(A.place.body) + '</p>' +
        '</div>' +
        arch(A.place.image, 'r-wide') +
      '</div></div>');

    mount('s-closer',
      '<div class="wrap">' + orn() +
        '<h2>' + esc(A.cta.headline) + '</h2>' +
        '<p>' + esc(A.cta.body) + '</p>' +
        '<div class="btnrow btnrow--center">' +
          '<a class="btn" href="' + A.cta.cta.href + '">' + esc(A.cta.cta.label) + '</a>' +
        '</div>' +
      '</div>');
  }

  /* ---------------------------------------------------------- CONTACT */
  function contact() {
    var K = C.CONTACT;

    mount('s-phero',
      '<div class="wrap">' +
        '<p class="eyebrow eyebrow--center">' + esc(K.hero.eyebrow) + '</p>' +
        '<h1>' + esc(K.hero.headline) + '</h1>' +
        '<p class="lede">' + esc(K.hero.sub) + '</p>' +
      '</div>');

    mount('s-expect',
      '<div class="wrap">' +
        sechead(K.expectations.eyebrow, 'Four steps, no mystery.', null, true) +
        '<div class="steps">' +
          K.expectations.steps.map(function (s) {
            return '<article class="step"><span class="step__n">' + esc(s.n) + '</span>' +
              '<h3>' + esc(s.title) + '</h3><p>' + esc(s.body) + '</p></article>';
          }).join('') +
        '</div>' +
      '</div>');

    var F = K.form;
    mount('s-form',
      '<div class="wrap wrap--form">' +
        '<div class="formerr" id="conErr" role="alert" hidden></div>' +
        '<form class="bf" id="conForm" novalidate>' +
          '<fieldset><legend>' + esc(F.legend) + '</legend>' +
            '<div class="fgrid">' + F.fields.map(function (f) { return fieldHTML(f); }).join('') + '</div>' +
          '</fieldset>' +
          /* Honeypot. Real people never see or reach this: it is off-screen,
             out of the tab order, and hidden from screen readers, so filling
             it in marks the sender as a bot. `botcheck` is the field name
             Web3Forms itself watches, so it is caught server-side too. */
          '<div class="hp" aria-hidden="true">' +
            '<input type="text" id="cBotcheck" name="botcheck" tabindex="-1" autocomplete="off">' +
          '</div>' +
          '<div class="btnrow"><button class="btn" type="submit">' + esc(F.submit) + '</button></div>' +
        '</form>' +
        '<div class="formok" id="conOk" hidden tabindex="-1">' +
          '<span class="formok__tick" aria-hidden="true">✓</span>' +
          '<h3>' + esc(F.success.title) + '</h3><p>' + esc(F.success.body) + '</p>' +
          '<div class="btnrow btnrow--center" style="margin-top:24px">' +
            '<button class="btn btn--ghost" type="button" id="conAgain">' + esc(F.success.again) + '</button></div>' +
        '</div>' +
      '</div>');

    B.wireContactForm(C);
  }

  /* ---------------------------------------------------------- boot */
  function boot(page) {
    /* The <title> is NOT touched here any more. Each page now carries a full,
       search-ready title of its own ending in the brand, so prepending the
       brand produced "Numbers & Nuance — … | Numbers & Nuance": the name
       twice, 80+ characters, and the keywords pushed past where Google
       truncates. Titles live in the HTML; edit them there. */

    var hdr = document.getElementById('siteHeader');
    if (hdr) hdr.innerHTML = header(page);
    var ftr = document.getElementById('siteFooter');
    if (ftr) ftr.innerHTML = footer();

  /* ------------------------------------------------------- PRIVACY */
  function privacy() {
    var P = C.PRIVACY, S = C.SITE;

    mount('s-phero',
      '<div class="wrap">' +
        '<p class="eyebrow eyebrow--center">' + esc(P.eyebrow) + '</p>' +
        '<h1>' + esc(P.title) + '</h1>' +
        '<p class="lede">' + esc(P.lede) + '</p>' +
        '<p class="prose__date">' + esc(P.effective) + '</p>' +
      '</div>');

    mount('s-policy',
      '<div class="wrap wrap--prose">' +
        P.sections.map(function (sec) {
          return '<section class="prose__sec">' +
            '<h2>' + esc(sec.h) + '</h2>' +
            (sec.p || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
            (sec.list
              ? '<ul class="prose__list">' +
                  sec.list.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') +
                '</ul>'
              : '') +
            (sec.after ? '<p>' + esc(sec.after) + '</p>' : '') +
          '</section>';
        }).join('') +
        '<section class="prose__sec">' +
          '<h2>' + esc(P.contactTitle) + '</h2>' +
          '<p>' + esc(P.contactBody) + ' ' +
            '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a></p>' +
        '</section>' +
      '</div>');
  }

    ({ home: home, services: services, about: about, contact: contact,
       privacy: privacy }[page] || function () {})();

    B.wireMobileNav('Menu', 'Close');
    C.preserveParamsInLinks(C.brandKey, C.paletteKey);
    if (global.PLACEHOLDER) global.PLACEHOLDER.sweep();
  }

  global.SITE_UI = { boot: boot };
})(window);
