// UPNEXT / AGENCY — cookie banner for the Google tag (Google Ads).
// The head of every page sets Google Consent Mode v2 to "denied" and only loads the tag
// after the visitor accepts (window.upnLoadTag). This file shows the banner and stores the choice.
(function () {
  'use strict';
  var doc = document;
  var KEY = 'upn-consent';
  var RO = doc.documentElement.lang !== 'en';
  var T = RO
    ? { text: 'Folosim cookies Google Ads ca să măsurăm ce reclame aduc brief-uri. Le activăm doar dacă ești de acord.', more: 'Detalii', href: '/confidentialitate', yes: 'Accept', no: 'Refuz', label: 'Cookies' }
    : { text: 'We use Google Ads cookies to measure which ads bring in briefs. They are only switched on if you agree.', more: 'Details', href: '/privacy', yes: 'Accept', no: 'Decline', label: 'Cookies' };

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function setConsent(state) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('consent', 'update', { ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: state });
  }
  function clearAdCookies() {
    doc.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^(_gcl_|_ga|_gid|_gat|FPGCL)/.test(name)) {
        doc.cookie = name + '=; Max-Age=0; path=/';
        doc.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
      }
    });
  }

  var bar;
  function close() { if (bar) { bar.remove(); bar = null; } }
  function choose(v) {
    save(v);
    if (v === 'granted') { setConsent('granted'); if (window.upnLoadTag) window.upnLoadTag(); }
    else { setConsent('denied'); clearAdCookies(); }
    close();
  }
  function open() {
    if (bar) return;
    bar = doc.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', T.label);
    bar.innerHTML = '<p class="consent__text"></p><div class="consent__actions">'
      + '<button type="button" class="btn btn--ghost consent__no"></button>'
      + '<button type="button" class="btn btn--burgundy consent__yes"></button></div>';
    var p = bar.querySelector('.consent__text');
    p.textContent = T.text + ' ';
    var a = doc.createElement('a'); a.href = T.href; a.textContent = T.more; p.appendChild(a);
    bar.querySelector('.consent__yes').textContent = T.yes;
    bar.querySelector('.consent__no').textContent = T.no;
    bar.querySelector('.consent__yes').addEventListener('click', function () { choose('granted'); });
    bar.querySelector('.consent__no').addEventListener('click', function () { choose('denied'); });
    doc.body.appendChild(bar);
  }

  // "Setări cookies" / "Cookie settings" links in the footer reopen the banner.
  doc.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-consent-open]');
    if (t) { e.preventDefault(); open(); }
  });

  var v = read();
  if (v !== 'granted' && v !== 'denied') {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', open); else open();
  }
})();
