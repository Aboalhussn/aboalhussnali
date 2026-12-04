/* Progressive enhancement only: all content is already in the HTML. */
(function () {
  var d = document, root = d.documentElement;
  var TITLES = window.__TITLES || {};

  /* ---- language: every page exists as a real AR URL and a real EN URL (/en/...).
     The toggle is a plain link; with JS it switches instantly (both languages are in the HTML),
     updates the URL to the other language's page and points internal links at that language. ---- */
  function counterpart(path, l) {
    if (/^\/assets\//.test(path)) return path;
    var isEn = path === '/en' || path.indexOf('/en/') === 0;
    if (l === 'en') return isEn ? path : (path === '/' ? '/en/' : '/en' + path);
    if (!isEn) return path;
    var p = path.slice(3); return p || '/';
  }
  function retarget(l) {
    d.querySelectorAll('a[href^="/"]').forEach(function (a) {
      if (a.id === 'langBtn') return;
      var h = a.getAttribute('href'), i = h.search(/[?#]/), path = i < 0 ? h : h.slice(0, i), rest = i < 0 ? '' : h.slice(i);
      a.setAttribute('href', counterpart(path, l) + rest);
    });
  }
  function setLang(l) {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (TITLES[l]) d.title = TITLES[l];
    d.querySelectorAll('[data-alt-ar]').forEach(function (el) { el.alt = el.getAttribute('data-alt-' + l); });
    d.querySelectorAll('[data-label-ar]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-label-' + l)); });
    var b = d.getElementById('langBtn');
    if (b) {
      var to = l === 'ar' ? 'en' : 'ar';
      b.textContent = to === 'en' ? 'EN' : 'ع';
      b.setAttribute('lang', to); b.setAttribute('hreflang', to);
      b.setAttribute('aria-label', to === 'en' ? 'Switch to English' : 'التبديل إلى العربية');
      b.setAttribute('href', counterpart(location.pathname, to));
    }
    retarget(l);
  }
  var lb = d.getElementById('langBtn');
  if (lb) lb.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    var to = root.lang === 'ar' ? 'en' : 'ar';
    try { history.replaceState(null, '', lb.getAttribute('href') + location.hash); } catch (err) {}
    setLang(to);
  });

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

  /* ---- case study image lightbox: links already open the full image without JS ---- */
  var zooms = [].slice.call(d.querySelectorAll('a.zoom'));
  if (zooms.length && typeof HTMLDialogElement === 'function') {
    var chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 6l-6 6 6 6"/></svg>';
    var dlg = d.createElement('dialog');
    dlg.className = 'lb';
    dlg.innerHTML = '<div class="lb-bar"><span class="lb-count" aria-live="polite"></span><a class="lb-full" target="_blank" rel="noopener"></a>' +
      '<button class="lb-btn lb-close" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="lb-stage"><button class="lb-btn lb-prev" type="button">' + chevron + '</button><img alt=""><button class="lb-btn lb-next" type="button">' + chevron + '</button></div>' +
      '<p class="lb-cap" id="lbCap"></p>';
    d.body.appendChild(dlg);
    dlg.setAttribute('aria-describedby', 'lbCap');
    var img = dlg.querySelector('img'), cap = dlg.querySelector('.lb-cap'), cnt = dlg.querySelector('.lb-count'), full = dlg.querySelector('.lb-full');
    var bClose = dlg.querySelector('.lb-close'), bPrev = dlg.querySelector('.lb-prev'), bNext = dlg.querySelector('.lb-next');
    var lbCur = 0, opener = null;
    function L(ar, en) { return root.lang === 'ar' ? ar : en; }
    function show(i) {
      lbCur = (i + items.length) % items.length;
      var a = items[lbCur], c = a.getAttribute('data-cap-' + root.lang) || '';
      img.src = a.getAttribute('href'); img.alt = c;
      img.width = +a.getAttribute('data-w') || 0; img.height = +a.getAttribute('data-h') || 0;
      cap.textContent = c;
      cnt.textContent = (lbCur + 1) + ' / ' + items.length;
      full.href = a.getAttribute('href'); full.textContent = L('افتح الأصل', 'Open original');
      dlg.setAttribute('aria-label', L('عارض الصور', 'Image viewer'));
      bClose.setAttribute('aria-label', L('إغلاق', 'Close'));
      bPrev.setAttribute('aria-label', L('الصورة السابقة', 'Previous image'));
      bNext.setAttribute('aria-label', L('الصورة التالية', 'Next image'));
      bPrev.hidden = bNext.hidden = items.length < 2;
    }
    function open(i, from) { opener = from; show(i); dlg.showModal(); d.body.classList.add('lb-open'); bClose.focus(); }
    /* one entry per image (the hero cover repeats a gallery screen) */
    var items = [], idx = {};
    zooms.forEach(function (a) { var h = a.getAttribute('href'); if (!(h in idx)) { idx[h] = items.length; items.push(a); } });
    zooms.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault(); open(idx[a.getAttribute('href')], a);
      });
    });
    function step(n) { show(lbCur + n); }
    bClose.addEventListener('click', function () { dlg.close(); });
    bPrev.addEventListener('click', function () { step(-1); });
    bNext.addEventListener('click', function () { step(1); });
    dlg.addEventListener('close', function () {
      d.body.classList.remove('lb-open');
      if (opener) { opener.focus(); opener = null; }
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        var fwd = e.key === 'ArrowRight' ? 1 : -1;
        step(root.dir === 'rtl' ? -fwd : fwd);   /* arrow follows the visual side of the buttons */
      }
    });
    /* swipe on touch screens */
    var sx = null, sy = 0;
    dlg.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } else sx = null; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        var fwd = dx < 0 ? 1 : -1;            /* swipe left = next in LTR */
        step(root.dir === 'rtl' ? -fwd : fwd);
      }
    }, { passive: true });
  }
})();
