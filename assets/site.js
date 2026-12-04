/* Progressive enhancement only: all content is already in the HTML. */
(function () {
  var d = document, root = d.documentElement;
  var TITLES = window.__TITLES || {};

  /* ---- language toggle ---- */
  function setLang(l, save) {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (TITLES[l]) d.title = TITLES[l];
    if (save) { try { localStorage.setItem('aa-lang', l); } catch (e) {} }
    d.querySelectorAll('[data-alt-ar]').forEach(function (el) { el.alt = el.getAttribute('data-alt-' + l); });
    d.querySelectorAll('[data-label-ar]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-label-' + l)); });
    var b = d.getElementById('langBtn');
    if (b) {
      var to = l === 'ar' ? 'en' : 'ar';
      b.textContent = to === 'en' ? 'EN' : 'ع';
      b.setAttribute('lang', to);
      b.setAttribute('aria-label', to === 'en' ? 'Switch to English' : 'التبديل إلى العربية');
    }
  }
  setLang(root.lang === 'en' ? 'en' : 'ar', false);
  var lb = d.getElementById('langBtn');
  if (lb) lb.addEventListener('click', function () { setLang(root.lang === 'ar' ? 'en' : 'ar', true); });

  /* ---- mobile menu: Escape, focus trap, X state, page inert ---- */
  var mb = d.getElementById('menuBtn'), mn = d.getElementById('mnav'), main = d.getElementById('main'), foot = d.querySelector('.foot');
  function focusables() {
    return [mb].concat([].slice.call(mn.querySelectorAll('a,button'))).filter(function (el) { return el.offsetParent !== null; });
  }
  function setMenu(open, restore) {
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mn.classList.toggle('open', open);
    d.body.classList.toggle('menu-open', open);
    [main, foot].forEach(function (el) { if (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); } });
    if (open) { var f = mn.querySelector('a'); if (f) f.focus(); }
    else if (restore) mb.focus();
  }
  if (mb && mn) {
    mb.addEventListener('click', function () { setMenu(mb.getAttribute('aria-expanded') !== 'true', true); });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false, false); });
    d.addEventListener('keydown', function (e) {
      if (mb.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { e.preventDefault(); setMenu(false, true); return; }
      if (e.key === 'Tab') {
        var f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) setMenu(false, false); });
  }

  /* ---- copy email ---- */
  var toast = d.getElementById('toast');
  d.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      var done = function () {
        if (!toast) return;
        toast.textContent = root.lang === 'ar' ? 'تم نسخ البريد الإلكتروني' : 'Email copied';
        toast.classList.add('show'); setTimeout(function () { toast.classList.remove('show'); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () {}); else done();
    });
  });

  /* ---- section reveal: one subtle fade/translate, only when motion is OK ---- */
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!rm && 'IntersectionObserver' in window) {
    root.classList.add('motion');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    d.querySelectorAll('.rv').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add('in'); else io.observe(el);
    });
    /* never leave focused content hidden */
    d.addEventListener('focusin', function (e) { var r = e.target.closest && e.target.closest('.rv'); if (r) r.classList.add('in'); });
  }

  /* ---- case study: highlight current section in the in-page nav ---- */
  var toc = d.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var cur = null;
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (cur) cur.removeAttribute('aria-current');
          cur = map[e.target.id]; if (cur) {
            cur.setAttribute('aria-current', 'true');
            var ol = cur.closest('ol');
            if (ol && ol.scrollWidth > ol.clientWidth) {
              var r = cur.getBoundingClientRect(), o = ol.getBoundingClientRect();
              if (r.left < o.left || r.right > o.right) ol.scrollBy({ left: r.left - o.left - 24, behavior: 'auto' });
            }
          }
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
  }
})();
