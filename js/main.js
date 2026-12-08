// UPNEXT / AGENCY — site behaviour (no dependencies)
(function () {
  'use strict';
  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RO = doc.documentElement.lang === 'ro';
  var T = RO ? { close: 'Închide', menu: 'Meniu', invalid: 'Completează numele, emailul și ce vrei să obții.', name: 'Nume: ', brand: 'Brand: ', opening: 'Se deschide aplicația de email. Mulțumim!', sending: 'Se trimite…', sent: 'Gata, am primit brief-ul. Revenim în curând!' }
             : { close: 'Close', menu: 'Menu', invalid: 'Please add your name, email and what you want to achieve.', name: 'Name: ', brand: 'Brand: ', opening: 'Opening your email app. Thank you!', sending: 'Sending…', sent: 'Got it. We’ll be in touch soon!' };

  // Remove the opener from the DOM after it plays
  var intro = doc.querySelector('.intro');
  if (intro) setTimeout(function () { intro.remove(); }, reduce ? 0 : 1900);

  // Solid nav after scrolling past the top
  var nav = doc.querySelector('.nav');
  function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Full-screen menu
  var menuBtn = doc.querySelector('.nav__menu');
  var menu = doc.getElementById('menu');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? T.close : T.menu;
    doc.body.classList.toggle('menu-open', open);
    doc.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  // Roster filter tabs
  var tabs = doc.querySelectorAll('.tabs [role="tab"]');
  var tiles = doc.querySelectorAll('.tile');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.dataset.filter;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      tiles.forEach(function (tile) { tile.hidden = !(f === 'all' || tile.dataset.cat === f); });
    });
  });

  // Links that pre-fill the brief subject
  var subject = doc.getElementById('subject');
  doc.querySelectorAll('[data-subject]').forEach(function (a) {
    a.addEventListener('click', function () { if (subject) subject.value = a.dataset.subject; });
  });

  // Reveal on scroll
  var reveals = doc.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: .15 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (reduce ? 0 : 1.2 + i * 0.08) + 's'; io.observe(el); });
  }

  // Brief form: posts to Netlify Forms; if that fails (e.g. local preview), opens the visitor's email app instead.
  var form = doc.getElementById('brief');
  var status = form.querySelector('.form__status');
  function mailFallback(d) {
    var body = T.name + d.get('name') + '\nEmail: ' + d.get('email') + '\n' + T.brand + (d.get('brand') || '-') + '\n\n' + d.get('message');
    var subj = 'Brief UPNEXT' + (d.get('subject') ? ' — ' + d.get('subject') : '');
    window.location.href = 'mailto:office@weupnext.ro?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    status.textContent = T.opening;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { status.textContent = T.invalid; form.reportValidity(); return; }
    var d = new FormData(form);
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; status.textContent = T.sending;
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); status.textContent = T.sent; })
      .catch(function () { mailFallback(d); })
      .then(function () { btn.disabled = false; });
  });

  // Hero panels: load and play only the panels visible at the current screen shape
  var panels = doc.querySelectorAll('.hero__panel');
  function syncPanels() {
    panels.forEach(function (v) {
      var shown = getComputedStyle(v).display !== 'none';
      if (shown) {
        if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('is-ready'); }, { once: true }); }
        if (reduce) { v.classList.add('is-ready'); }
        else { var pp = v.play(); if (pp && pp.catch) pp.catch(function () { v.classList.add('is-ready'); }); }
      } else if (v.src) { v.pause(); }
    });
  }
  syncPanels();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(syncPanels, 200); });

  // Work reels: previews load and play only while on screen
  var reelVids = doc.querySelectorAll('.reel__vid');
  function loadPreview(v) { if (!v.src && v.dataset.src) { v.src = v.dataset.src; } }
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { loadPreview(v); if (!reduce) { var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } }
        else { v.pause(); }
      });
    }, { threshold: .4 });
    reelVids.forEach(function (v) { rio.observe(v); });
  } else { reelVids.forEach(loadPreview); }

  // Filter tabs for reels
  var reelTabs = doc.querySelectorAll('[data-reel-filter]');
  reelTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.dataset.reelFilter;
      reelTabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      doc.querySelectorAll('.reel').forEach(function (r) { r.hidden = !(f === 'all' || r.dataset.kind === f); });
      doc.getElementById('reels').scrollTo({ left: 0 });
    });
  });

  // Scroller arrows
  var reelList = doc.getElementById('reels');
  doc.querySelectorAll('.reels-nav').forEach(function (b) {
    b.addEventListener('click', function () {
      var dir = b.classList.contains('reels-nav--next') ? 1 : -1;
      reelList.scrollBy({ left: dir * reelList.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // Full player with sound
  var player = doc.getElementById('player'), pv = player.querySelector('video'), cap = player.querySelector('.player__caption'), cur = 0, lastFocus = null;
  function visibleReels() { return [].slice.call(doc.querySelectorAll('.reel:not([hidden]) .reel__btn')); }
  function openAt(i) {
    var list = visibleReels(); if (!list.length) return;
    cur = (i + list.length) % list.length; var b = list[cur];
    pv.src = b.dataset.src;
    cap.querySelector('.player__title').textContent = b.querySelector('strong').textContent + ' · ' + b.querySelector('.reel__meta span:last-child').textContent;
    cap.querySelector('.player__desc').textContent = b.dataset.desc || '';
    player.hidden = false; doc.body.style.overflow = 'hidden';
    var pp = pv.play(); if (pp && pp.catch) pp.catch(function () {});
  }
  function closePlayer() { pv.pause(); pv.removeAttribute('src'); pv.load(); player.hidden = true; doc.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  doc.querySelectorAll('.reel__btn').forEach(function (b) {
    b.addEventListener('click', function () { lastFocus = b; openAt(visibleReels().indexOf(b)); player.querySelector('.player__close').focus(); });
  });
  player.querySelector('.player__close').addEventListener('click', closePlayer);
  player.querySelector('.player__nav--prev').addEventListener('click', function () { openAt(cur - 1); });
  player.querySelector('.player__nav--next').addEventListener('click', function () { openAt(cur + 1); });
  player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
  doc.addEventListener('keydown', function (e) {
    if (player.hidden) return;
    if (e.key === 'Escape') closePlayer();
    if (e.key === 'ArrowRight') openAt(cur + 1);
    if (e.key === 'ArrowLeft') openAt(cur - 1);
  });

  var y = doc.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
