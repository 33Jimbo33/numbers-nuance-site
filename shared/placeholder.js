/* ------------------------------------------------------------------
   placeholder.js
   Generates inline SVG data-URI placeholders so that a failed image
   request never renders as a broken-image icon.

   Usage in markup (content.js emits this automatically):
     <img src="..." onerror="PLACEHOLDER.swap(this)" data-ph-label="Warehouse">

   Usage in JS:
     img.src = PLACEHOLDER.svg({ w: 800, h: 600, label: 'Portrait' });
   ------------------------------------------------------------------ */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Deterministic hue from the label so the same slot is always the
     same colour across reloads — matters for a design review. */
  function hueFrom(str) {
    var h = 0;
    for (var i = 0; i < String(str).length; i++) {
      h = (h * 31 + String(str).charCodeAt(i)) % 360;
    }
    return h;
  }

  /**
   * Build an SVG placeholder as a data URI.
   * @param {{w?:number,h?:number,label?:string,tone?:string}} opts
   */
  function svg(opts) {
    opts = opts || {};
    var w = Math.max(1, Math.round(opts.w || 800));
    var h = Math.max(1, Math.round(opts.h || 600));
    var label = opts.label || 'Image';
    var hue = hueFrom(label);

    /* tone: 'ink' = dark neutral, 'paper' = light neutral,
       anything else = subtle deterministic colour wash. */
    var bg, fg, line;
    if (opts.tone === 'ink') {
      bg = '#1b1f22'; fg = '#8d979c'; line = '#2c3237';
    } else if (opts.tone === 'paper') {
      bg = '#e9ebe6'; fg = '#6a726c'; line = '#d2d6cf';
    } else {
      bg = 'hsl(' + hue + ', 14%, 88%)';
      fg = 'hsl(' + hue + ', 18%, 38%)';
      line = 'hsl(' + hue + ', 14%, 79%)';
    }

    /* Font size scales with the smaller edge, clamped to stay legible
       in a 96px avatar and not absurd in a 1600px hero. */
    var fs = Math.max(11, Math.min(20, Math.round(Math.min(w, h) / 14)));
    var showLabel = Math.min(w, h) >= 120;
    var cx = w / 2;
    var cy = h / 2;
    var r = Math.min(w, h) * 0.13;

    var parts = [];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
      '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + ' placeholder">');
    parts.push('<rect width="' + w + '" height="' + h + '" fill="' + bg + '"/>');

    /* Ruled grid — reads as "placeholder", not as a real photo. */
    var step = Math.max(24, Math.round(Math.min(w, h) / 8));
    for (var x = step; x < w; x += step) {
      parts.push('<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + h +
        '" stroke="' + line + '" stroke-width="1"/>');
    }
    for (var y = step; y < h; y += step) {
      parts.push('<line x1="0" y1="' + y + '" x2="' + w + '" y2="' + y +
        '" stroke="' + line + '" stroke-width="1"/>');
    }

    /* Simple aperture glyph. */
    parts.push('<circle cx="' + cx + '" cy="' + (showLabel ? cy - fs : cy) + '" r="' + r +
      '" fill="none" stroke="' + fg + '" stroke-width="' + Math.max(1.5, r / 12) + '"/>');
    parts.push('<circle cx="' + cx + '" cy="' + (showLabel ? cy - fs : cy) + '" r="' + (r * 0.34) +
      '" fill="' + fg + '" opacity="0.55"/>');

    if (showLabel) {
      parts.push('<text x="' + cx + '" y="' + (cy + r + fs * 1.4) +
        '" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif"' +
        ' font-size="' + fs + '" letter-spacing="' + (fs * 0.06).toFixed(2) + '" fill="' + fg + '">' +
        esc(label) + '</text>');
    }

    parts.push('</svg>');

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(parts.join(''));
  }

  /**
   * onerror handler. Swaps a failed <img> for a placeholder of the same
   * box, using data-ph-label / data-ph-tone for the caption and palette.
   * Clears onerror first so a failed data URI can't loop.
   */
  function swap(img) {
    if (!img || img.dataset.phDone === '1') return;
    img.dataset.phDone = '1';
    img.onerror = null;

    var w = img.getAttribute('width') || img.naturalWidth || img.clientWidth || 800;
    var h = img.getAttribute('height') || img.naturalHeight || img.clientHeight || 600;
    var label = img.dataset.phLabel || img.getAttribute('alt') || 'Image';

    img.src = svg({
      w: parseInt(w, 10) || 800,
      h: parseInt(h, 10) || 600,
      label: label,
      tone: img.dataset.phTone
    });
    img.classList.add('is-placeholder');
  }

  /* Catch images that failed before this script parsed (cached 404s,
     slow-loading pages). Runs once on DOMContentLoaded. */
  function sweep() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.complete && im.naturalWidth === 0 && im.dataset.phDone !== '1') swap(im);
    }
  }

  global.PLACEHOLDER = { svg: svg, swap: swap, sweep: sweep };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sweep);
  } else {
    sweep();
  }
})(window);
