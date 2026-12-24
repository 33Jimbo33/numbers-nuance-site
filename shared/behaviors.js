/* ==================================================================
   behaviors.js — interaction logic shared by all four directions.

   Markup and styling belong to each direction. The *behaviour* —
   validation rules, error handling, the success state, the mock partner
   dashboard, the mobile nav — is identical everywhere, so it lives here
   once. Four copies of this would be four places for it to drift.

   Class names emitted here (.field, .hint, .err, .req, .checkfield) are
   styled independently by each direction's stylesheet.
   ================================================================== */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function mount(id, html) {
    var n = document.getElementById(id);
    if (n) n.innerHTML = html;
  }

  /* ---------------------------------------------------------- fields */
  /**
   * Emit one labelled form control.
   * @param {object} f      field config from content.js
   * @param {object} [opts] { fullWidthTypes: [] } — direction may widen more
   */
  function fieldHTML(f, opts) {
    opts = opts || {};
    var wide = f.type === 'textarea' || (opts.wide || []).indexOf(f.id) !== -1;
    var req = f.required ? ' required' : '';
    var star = f.required ? ' <span class="req" aria-hidden="true">*</span>' : '';

    var describedBy = [];
    if (f.hint) describedBy.push('hint-' + f.id);
    describedBy.push('err-' + f.id);
    var db = ' aria-describedby="' + describedBy.join(' ') + '"';

    var control;
    if (f.type === 'textarea') {
      control = '<textarea id="' + f.id + '" name="' + f.name + '"' + req + db + '></textarea>';
    } else if (f.type === 'select') {
      control = '<select id="' + f.id + '" name="' + f.name + '"' + req + db + '>' +
        '<option value="">Choose one…</option>' +
        f.options.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') +
        '</select>';
    } else {
      control = '<input type="' + f.type + '" id="' + f.id + '" name="' + f.name + '"' + req +
        (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : '') + db + '>';
    }

    return '<div class="field' + (wide ? ' f--full' : '') + '" id="wrap-' + f.id + '">' +
      '<label for="' + f.id + '">' + esc(f.label) + star + '</label>' +
      (f.hint ? '<p class="hint" id="hint-' + f.id + '">' + esc(f.hint) + '</p>' : '') +
      control +
      '<p class="err" id="err-' + f.id + '" aria-live="polite"></p>' +
    '</div>';
  }

  function consentHTML(c) {
    return '<div class="checkfield" id="wrap-' + c.id + '">' +
      '<input type="checkbox" id="' + c.id + '" name="' + c.name + '" required>' +
      '<label for="' + c.id + '">' + esc(c.label) +
        ' <span class="req" aria-hidden="true">*</span></label>' +
      '<p class="err" id="err-' + c.id + '" aria-live="polite"></p>' +
    '</div>';
  }

  /* ---------------------------------------------------------- validation */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateField(f) {
    var el = document.getElementById(f.id);
    if (!el) return null;
    var v = (el.value || '').trim();
    if (f.required && !v) return 'This field is required.';
    if (v && f.type === 'email' && !EMAIL_RE.test(v)) return 'Enter a valid email address.';
    if (v && f.type === 'tel' && v.replace(/[^\d]/g, '').length < 10) {
      return 'Enter a phone number with at least 10 digits.';
    }
    if (f.required && f.type === 'textarea' && v.length < 10) {
      return 'A little more detail, please — at least 10 characters.';
    }
    return null;
  }

  function setFieldError(id, msg) {
    var wrap = document.getElementById('wrap-' + id);
    var err = document.getElementById('err-' + id);
    var ctl = document.getElementById(id);
    if (!wrap || !err) return;
    if (msg) {
      wrap.setAttribute('data-invalid', 'true');
      err.textContent = msg;
      if (ctl) ctl.setAttribute('aria-invalid', 'true');
    } else {
      wrap.removeAttribute('data-invalid');
      err.textContent = '';
      if (ctl) ctl.removeAttribute('aria-invalid');
    }
  }

  /* ---------------------------------------------------------- form wiring */
  function wireForm(opts) {
    var form = document.getElementById(opts.formId);
    if (!form) return;

    var errBox = document.getElementById(opts.errId);
    var okBox = document.getElementById(opts.okId);
    var again = document.getElementById(opts.againId);
    var btn = form.querySelector('button[type="submit"]');
    var fields = opts.fields.slice();
    var loadedAt = Date.now();

    /* Re-check a field only once it has already failed, so nothing shouts at
       someone who is still typing their first answer. */
    fields.forEach(function (f) {
      var el = document.getElementById(f.id);
      if (!el) return;
      var recheck = function () {
        var wrap = document.getElementById('wrap-' + f.id);
        if (wrap && wrap.hasAttribute('data-invalid')) setFieldError(f.id, validateField(f));
      };
      el.addEventListener('blur', recheck);
      el.addEventListener('input', recheck);
      el.addEventListener('change', recheck);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var problems = [];

      fields.forEach(function (f) {
        var msg = validateField(f);
        setFieldError(f.id, msg);
        if (msg) problems.push({ id: f.id, label: f.label, msg: msg });
      });

      if (opts.consent) {
        var cb = document.getElementById(opts.consent.id);
        var cwrap = document.getElementById('wrap-' + opts.consent.id);
        if (cb && !cb.checked) {
          if (cwrap) cwrap.setAttribute('data-invalid', 'true');
          document.getElementById('err-' + opts.consent.id).textContent =
            'Please confirm they are okay being contacted.';
          problems.push({ id: opts.consent.id, label: 'Consent', msg: 'Required' });
        } else if (cwrap) {
          cwrap.removeAttribute('data-invalid');
          document.getElementById('err-' + opts.consent.id).textContent = '';
        }
      }

      if (problems.length) {
        errBox.hidden = false;
        errBox.innerHTML = '<strong>' + esc(opts.errorSummary) + '</strong><ul>' +
          problems.map(function (p) {
            return '<li><a href="#' + p.id + '">' + esc(p.label) + '</a> — ' + esc(p.msg) + '</li>';
          }).join('') + '</ul>';
        var first = document.getElementById(problems[0].id);
        if (first) first.focus();
        return;
      }

      errBox.hidden = true;

      /* Spam checks. Both are invisible to real people, and a caught bot is
         shown the ordinary success state rather than an error — telling it
         what tripped the trap only helps it try again. */
      var hp = document.getElementById('cBotcheck');
      var trippedHoneypot = !!(hp && hp.value);
      /* Five required fields, one a message: nobody types that in 3 seconds. */
      var tooFast = (Date.now() - loadedAt) < 3000;
      if (trippedHoneypot || tooFast) {
        console.warn('[FORM] submission blocked as automated (' +
          (trippedHoneypot ? 'honeypot' : 'submitted in under 3s') + ')');
        form.hidden = true;
        okBox.hidden = false;
        return;
      }

      var payload = {};
      fields.forEach(function (f) {
        var el = document.getElementById(f.id);
        payload[f.name] = el ? el.value.trim() : '';
      });
      if (opts.consent) {
        payload[opts.consent.name] = document.getElementById(opts.consent.id).checked;
      }
      payload.subject = opts.subject || 'Website enquiry';
      payload.submittedAt = new Date().toISOString();

      btn.disabled = true;
      btn.textContent = opts.submittingLabel;

      var done = function () {
        form.hidden = true;
        okBox.hidden = false;
        okBox.focus();
        btn.disabled = false;
        btn.textContent = opts.submitLabel;
      };

      var failed = function (why) {
        btn.disabled = false;
        btn.textContent = opts.submitLabel;
        errBox.hidden = false;
        errBox.innerHTML = '<strong>That didn\u2019t send.</strong> <p>Please try again, or email us directly at ' +
          '<a href="mailto:' + opts.mailto + '">' + opts.mailto + '</a>.</p>';
        errBox.scrollIntoView({ block: 'center' });
        console.error('[FORM] submission failed:', why);
      };

      /* A static site cannot send mail on its own, so Web3Forms relays the
         submission to SITE.email. Without an access key, fall back to opening
         a pre-filled message to SITE.email so the enquiry still reaches a
         real inbox rather than vanishing. */
      /* Read the endpoint at submit time rather than at wire time, so it is
         never frozen to whatever the config said on page load. */
      var endpoint = (opts.site && opts.site.formEndpoint) || opts.endpoint || '';
      var accessKey = (opts.site && opts.site.formAccessKey) || '';

      if (endpoint && accessKey) {
        payload.access_key = accessKey;
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (res) {
          /* Web3Forms answers 200 with {"success":true,...}. Trust the flag
             when it is there and fall back to the status code if it is not,
             so a shape change cannot silently show a false success. */
          return res.json().catch(function () { return null; }).then(function (data) {
            if (data && typeof data.success === 'boolean') {
              if (data.success) { done(); }
              else { failed((data.message || (data.body && data.body.message) || 'rejected')); }
            } else if (res.ok) { done(); }
            else { failed('HTTP ' + res.status); }
          });
        }).catch(failed);
      } else {
        console.warn('[FORM] No Web3Forms access key in SITE.formAccessKey — falling ' +
          'back to a pre-filled email. See the setup steps in README.');
        var lines = fields.map(function (f) {
          return f.label + ': ' + (payload[f.name] || '—');
        }).join('\n');
        var href = 'mailto:' + opts.mailto +
          '?subject=' + encodeURIComponent(payload.subject) +
          '&body=' + encodeURIComponent(lines);
        global.location.href = href;
        setTimeout(done, 600);
      }
    });

    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        fields.forEach(function (f) { setFieldError(f.id, null); });
        if (opts.consent) {
          var cw = document.getElementById('wrap-' + opts.consent.id);
          if (cw) cw.removeAttribute('data-invalid');
          var ce = document.getElementById('err-' + opts.consent.id);
          if (ce) ce.textContent = '';
        }
        errBox.hidden = true;
        okBox.hidden = true;
        form.hidden = false;
        var f0 = document.getElementById(fields[0].id);
        if (f0) f0.focus();
      });
    }
  }

  /* Convenience wrapper so a page wires its form in one line. */
  function wireContactForm(C) {
    var F = C.CONTACT.form;
    wireForm({
      formId: 'conForm', errId: 'conErr', okId: 'conOk', againId: 'conAgain',
      fields: F.fields, consent: null,
      errorSummary: F.errorSummary,
      submitLabel: F.submit, submittingLabel: F.submitting,
      endpoint: C.SITE.formEndpoint,
      site: C.SITE,
      mailto: C.SITE.email,
      subject: 'Consultation request from the website'
    });
  }

  /* ---------------------------------------------------------- mobile nav */
  function wireMobileNav(openLabel, closeLabel) {
    var tog = document.getElementById('navToggle');
    var mob = document.getElementById('mobNav');
    if (!tog || !mob) return;
    tog.addEventListener('click', function () {
      var open = mob.getAttribute('data-open') === 'true';
      mob.setAttribute('data-open', String(!open));
      tog.setAttribute('aria-expanded', String(!open));
      tog.textContent = open ? (openLabel || 'Menu') : (closeLabel || 'Close');
    });
  }

  /* ---------------------------------------------------------- scrollbar */
  /* 100vw includes the classic scrollbar, so full-bleed elements sized with
     it overflow by the scrollbar's width on Windows and on macOS set to
     "always show scroll bars". Expose the real width as --sbw so bleed rules
     can subtract it. */
  function setScrollbarVar() {
    var sbw = global.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--sbw', (sbw > 0 ? sbw : 0) + 'px');
  }

  global.BEHAVIORS = {
    esc: esc,
    setScrollbarVar: setScrollbarVar,
    mount: mount,
    fieldHTML: fieldHTML,
    consentHTML: consentHTML,
    validateField: validateField,
    setFieldError: setFieldError,
    wireForm: wireForm,
    wireContactForm: wireContactForm,
    wireMobileNav: wireMobileNav
  };
})(window);
