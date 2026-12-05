// Landing, privacy and terms pages: fills in seller settings from js/site-config.js.
(function () {
  var C = window.JOBTRACK_SITE || {};
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safe = function (u) { return /^https:\/\//i.test(u || '') ? u : ''; };

  // Without a store link the product is presented as free to use, so no price or refund is shown.
  var selling = /^https:\/\//i.test(C.buyUrl || '');
  if (!selling) $$('[data-sell-only]').forEach(function (el) { el.hidden = true; });
  if (!selling) { C.price = ''; C.refundDays = 0; C.priceNote = 'Free to use in your browser.'; }
  $$('[data-cfg]').forEach(function (el) {
    var v = C[el.getAttribute('data-cfg')];
    if (v) el.textContent = v; else el.hidden = true;
  });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // App links: point at appUrl, or hide them all on a marketing-only site.
  var appUrl = C.appUrl === undefined ? 'app.html' : String(C.appUrl || '');
  if (appUrl && !/^(https:\/\/|[\w./-]+$)/i.test(appUrl)) appUrl = 'app.html';
  $$('[data-app-link]').forEach(function (a) {
    if (!appUrl) a.hidden = true; else a.href = appUrl + (a.getAttribute('data-app-suffix') || '');
  });

  // Buy buttons: go to the store if configured, otherwise straight into the app (never a dead link).
  var buy = safe(C.buyUrl);
  $$('[data-buy]').forEach(function (a) {
    if (buy) {
      a.href = buy;
      a.rel = 'noopener';
    } else if (a.closest('#pricing')) {
      if (appUrl) { a.href = appUrl; a.textContent = 'Open JobTrack Pro'; } else a.hidden = true;
    }
  });

  var days = Number(C.refundDays) || 0;
  $$('[data-refund]').forEach(function (el) {
    if (days) el.textContent = days + '-day money-back guarantee.'; else el.hidden = true;
  });
  $$('[data-refund-faq]').forEach(function (el) {
    el.textContent = days
      ? 'Yes. If JobTrack Pro is not right for you, ask for a refund within ' + days + ' days of purchase' + (C.supportEmail ? ' by emailing ' + C.supportEmail : '') + '.'
      : '';
  });
  $$('[data-refund-terms]').forEach(function (el) {
    if (days) el.textContent = 'If you are not satisfied, you can request a full refund within ' + days + ' days of purchase' + (C.supportEmail ? ' by emailing ' + C.supportEmail : ' through the store where you bought the App') + '. This does not affect any other rights you have under the law of your country.';
  });
  $$('[data-cfg-show]').forEach(function (el) { if (!C[el.getAttribute('data-cfg-show')]) el.hidden = true; });

  $$('[data-cfg-mail]').forEach(function (a) {
    if (C.supportEmail) { a.href = 'mailto:' + C.supportEmail; a.hidden = false; if (!a.textContent) a.textContent = C.supportEmail; }
  });

  // Legal pages: fill in business details, or neutral wording when they are not set yet.
  $$('[data-seller]').forEach(function (el) { el.innerHTML = C.sellerName ? esc(C.sellerName) : 'the seller of this copy of ' + esc(C.productName || 'JobTrack Pro'); });
  $$('[data-country]').forEach(function (el) { el.innerHTML = C.sellerCountry ? esc(C.sellerCountry) : 'the country where the seller is established'; });
  $$('[data-contact]').forEach(function (el) {
    el.innerHTML = C.supportEmail ? '<a href="mailto:' + esc(C.supportEmail) + '">' + esc(C.supportEmail) + '</a>' : 'the contact details provided where you bought JobTrack Pro';
  });
  $$('[data-updated]').forEach(function (el) {
    var d = C.legalUpdated ? new Date(C.legalUpdated + 'T00:00:00') : null;
    el.textContent = d && !isNaN(d) ? d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  });

  // Returning users: label the button "Open my dashboard".
  try {
    if (appUrl && localStorage.getItem('jt_welcomed')) $$('[data-open-app]').forEach(function (a) { a.textContent = 'Open my dashboard'; a.href = appUrl + '#/dashboard'; });
  } catch (e) { /* storage blocked: keep defaults */ }

  // Full-site builds cache the landing and app for offline use. Landing-only marketing
  // artifacts deliberately omit the service worker and set enableOfflineLanding to false.
  if (C.enableOfflineLanding !== false && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(function () {});
})();
