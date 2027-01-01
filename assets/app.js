/* Shared card component: tap to enlarge, swipe / drag left and right, swipe down to close.
   Every element with [data-card] gets the same behavior automatically. Cards switch within their [data-group]. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- nav drawer ----- */
  var burger = $('.burger'), drawer = $('#drawer');
  function setDrawer(open) { drawer.hidden = !open; burger.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  burger.addEventListener('click', function () { setDrawer(drawer.hidden); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) setDrawer(false); });

  /* ----- language switch keeps the same section ----- */
  $$('[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () { if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash; });
  });

  /* ----- hero video: respect reduced motion ----- */
  var vid = $('.hero__video');
  if (vid && reduce) { vid.removeAttribute('autoplay'); vid.pause(); }

  /* ----- works tabs ----- */
  var tabs = $$('.tabs [role=tab]');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      var p = document.getElementById('wp-' + t.dataset.tab); p.hidden = !on;
      if (on) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); }
    });
  });

  /* ----- reveal ----- */
  var rv = $$('.card, .face, .sec__head, .prof, .voice__head, .therapy__info').filter(function (el) { return !el.closest('.grid--series'); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
        el.style.transitionDelay = Math.min(sib, 6) * 45 + 'ms';
        el.classList.add('in'); io.unobserve(el);
        setTimeout(function () { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; }, 900);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  }

  /* ----- modal carousel ----- */
  var modal = $('#modal'), stage = $('.modal__stage'), track = $('.modal__track'), count = $('.modal__count');
  var group = [], idx = 0, opener = null, busy = false, lockY = 0, nav = $('#nav');
  var GAP = 40;

  function buildSlide(card, pos) {
    var d = $('.card__detail', card), s = document.createElement('div');
    var text = card.dataset.layout === 'text' || !d.dataset.img;
    s.className = 'slide' + (text ? ' slide--text' : ''); s.dataset.pos = pos;
    var x = '<button class="slide__x" type="button" aria-label="' + window.I18N.close + '" data-close>×</button>';
    var h = '';
    if (!text) h += '<div class="slide__media' + (d.dataset.fit === 'cover' ? ' cover' : '') + '"><img src="' + d.dataset.img + '" alt="" draggable="false">' + x + '</div>';
    h += '<div class="slide__body">' + d.innerHTML + '</div>';
    if (text) h += x;
    s.innerHTML = h;
    if (pos !== 0) { s.setAttribute('aria-hidden', 'true'); s.inert = true; }
    return s;
  }
  function render() {
    track.innerHTML = ''; track.style.transition = 'none'; track.style.transform = '';
    var n = group.length;
    if (n > 1) track.appendChild(buildSlide(group[(idx - 1 + n) % n], -1));
    track.appendChild(buildSlide(group[idx], 0));
    if (n > 1) track.appendChild(buildSlide(group[(idx + 1) % n], 1));
    count.textContent = (idx + 1) + ' / ' + n;
    modal.classList.toggle('single', n < 2);
  }
  function open(card) {
    opener = card;
    group = $$('[data-card][data-group="' + card.dataset.group + '"]');
    idx = group.indexOf(card);
    modal.classList.remove('swapped'); render();
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    lockY = window.pageYOffset;
    modal.hidden = false; document.documentElement.classList.add('lock');
    document.body.style.position = 'fixed'; document.body.style.top = -lockY + 'px'; document.body.style.left = '0'; document.body.style.right = '0';
    if (sbw > 0) { document.body.style.paddingRight = sbw + 'px'; nav.style.paddingRight = (parseFloat(getComputedStyle(nav).paddingRight) + sbw) + 'px'; }
    requestAnimationFrame(function () { modal.classList.add('open'); var b = $('.slide[data-pos="0"] .slide__x', track); if (b) b.focus({ preventScroll: true }); });
  }
  function close() {
    if (modal.hidden) return;
    modal.classList.remove('open');
    var cur = $('.slide[data-pos="0"]', track);
    if (cur && !reduce) { cur.style.transition = 'transform .26s ease, opacity .26s ease'; cur.style.transform = (cur.style.transform || '') + ' scale(.94)'; cur.style.opacity = '0'; }
    setTimeout(function () {
      modal.hidden = true; track.innerHTML = '';
      document.documentElement.classList.remove('lock');
      document.body.style.position = ''; document.body.style.top = ''; document.body.style.left = ''; document.body.style.right = ''; document.body.style.paddingRight = ''; nav.style.paddingRight = '';
      document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, lockY); document.documentElement.style.scrollBehavior = '';   /* back to the exact scroll position */
      var back = group[idx] && group[idx].offsetParent ? group[idx] : opener;   /* scroll position is untouched */
      if (back) back.focus({ preventScroll: true });
    }, reduce ? 0 : 260);
  }
  function go(dir) {
    if (group.length < 2 || busy) return;
    busy = true; modal.classList.add('swapped');
    var w = stage.clientWidth + GAP;
    track.style.transition = reduce ? 'none' : 'transform .42s cubic-bezier(.3,1.3,.5,1)';
    track.style.transform = 'translateX(' + (-dir * w) + 'px)';
    setTimeout(function () { idx = (idx + dir + group.length) % group.length; render(); busy = false; var b = $('.slide[data-pos="0"] .slide__x', track); if (b) b.focus({ preventScroll: true }); }, reduce ? 0 : 430);
  }
  function snapBack() {
    track.style.transition = 'transform .36s cubic-bezier(.34,1.56,.64,1)'; track.style.transform = '';
    modal.querySelector('.modal__bg').style.opacity = '';
  }

  /* a link inside the floating card that points to a section of this page: close the card, then go there */
  modal.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var to = document.getElementById(a.getAttribute('href').slice(1)); if (!to) return;
    e.preventDefault(); close();
    setTimeout(function () { to.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, reduce ? 30 : 320);
  });

  /* open / close triggers */
  var dragged = false;
  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-card]');
    if (card && !e.target.closest('.modal')) { if (e.target.closest('a')) return; e.preventDefault(); open(card); return; }
    if (e.target.closest('[data-close]')) { if (dragged) { dragged = false; return; } close(); }
  });
  document.addEventListener('keydown', function (e) {
    var card = e.target.closest && e.target.closest('[data-card]');
    if (card && modal.hidden && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(card); return; }
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') {                                   /* focus trap */
      var f = $$('.slide[data-pos="0"] button, .slide[data-pos="0"] a[href], .modal__arrow', modal).filter(function (el) { return el.offsetParent; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('.modal__arrow--prev').addEventListener('click', function () { go(-1); });
  $('.modal__arrow--next').addEventListener('click', function () { go(1); });

  /* drag: touch (swipe) and mouse (drag with left button). 1:1 follow, flick aware. */
  var st = null;
  function start(x, y, target, touch) {
    if (busy || target.closest('.modal__arrow')) return;
    var body = target.closest('.slide__body');
    st = { x: x, y: y, t: Date.now(), axis: null, body: body, top: !body || body.scrollTop <= 0, touch: touch, dx: 0, dy: 0,
           interactive: !!target.closest('a,button') };
  }
  function move(x, y, ev) {
    if (!st) return;
    st.dx = x - st.x; st.dy = y - st.y;
    if (!st.axis) {
      if (Math.abs(st.dx) < 10 && Math.abs(st.dy) < 10) return;
      if (Math.abs(st.dx) > Math.abs(st.dy) * 1.2) st.axis = group.length > 1 ? 'x' : 'none';
      else if (st.dy > 0 && st.top && (st.touch || !st.body)) st.axis = 'y';
      else st.axis = 'none';                                      /* let the card body scroll */
      if (st.axis === 'x' || st.axis === 'y') { track.style.transition = 'none'; if (window.getSelection && !st.touch) { var s = getSelection(); if (s && s.removeAllRanges) s.removeAllRanges(); } }
    }
    if (st.axis === 'x') { if (ev.cancelable) ev.preventDefault(); track.style.transform = 'translateX(' + st.dx + 'px)'; }
    else if (st.axis === 'y') {
      if (ev.cancelable) ev.preventDefault();
      var d = Math.max(0, st.dy);
      track.style.transform = 'translateY(' + d + 'px) scale(' + Math.max(.86, 1 - d / 1800) + ')';
      modal.querySelector('.modal__bg').style.opacity = String(Math.max(.25, 1 - d / 500));
    }
  }
  function end() {
    if (!st) return;
    var s = st; st = null;
    var dt = Math.max(1, Date.now() - s.t);
    if (s.axis === 'x') {
      dragged = true; setTimeout(function () { dragged = false; }, 60);
      var v = Math.abs(s.dx) / dt, w = stage.clientWidth;
      if ((v > .25 && Math.abs(s.dx) > 18) || Math.abs(s.dx) > w * .14) {
        busy = true; modal.classList.add('swapped');
        var dir = s.dx < 0 ? 1 : -1;
        track.style.transition = 'transform .34s cubic-bezier(.3,1.25,.5,1)';
        track.style.transform = 'translateX(' + (-dir * (w + GAP)) + 'px)';
        setTimeout(function () { idx = (idx + dir + group.length) % group.length; render(); busy = false; }, 345);
      } else snapBack();
    } else if (s.axis === 'y') {
      dragged = true; setTimeout(function () { dragged = false; }, 60);
      if (s.dy > 110 || (s.dy > 40 && s.dy / dt > .45)) { modal.querySelector('.modal__bg').style.opacity = ''; close(); }
      else snapBack();
    }
  }
  stage.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target, true); }, { passive: true });
  stage.addEventListener('touchmove', function (e) { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
  stage.addEventListener('touchend', end); stage.addEventListener('touchcancel', end);
  stage.addEventListener('mousedown', function (e) { if (e.button === 0) start(e.clientX, e.clientY, e.target, false); });
  window.addEventListener('mousemove', function (e) { if (st && !st.touch) move(e.clientX, e.clientY, e); });
  window.addEventListener('mouseup', function () { if (st && !st.touch) end(); });
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  /* trackpad horizontal scroll */
  var wheelLock = 0;
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && Math.abs(e.deltaX) > 30 && Date.now() > wheelLock) { wheelLock = Date.now() + 700; go(e.deltaX > 0 ? 1 : -1); }
  }, { passive: true });

  /* deep link: #c-<index within page> is not needed for the sample; hash navigation keeps headings clear of the nav via scroll-padding */
})();
/* Art Works cube and opening cover.
   Cube: six faces, one series per face. Swipe or drag (finger, mouse, trackpad) in any direction to spin it; a flick keeps it spinning. A tap on a work opens the shared card viewer.
   Cover: on every load the same cube tumbles irregularly on a black screen for about 4 seconds, then opens into the site; tap, click, key or scroll skips it. */
(function () {
  'use strict';
  var root = document.documentElement;
  function coverDone() { root.classList.add('cover-done'); }
  var grids = Array.prototype.slice.call(document.querySelectorAll('.grid--works[role=tabpanel]'));
  var AW = false;   /* Art Works cover (Revision 32): set by the inline script of works/acrylics/ when the visitor came through the Art Works menu button */
  try { AW = root.getAttribute('data-cover') === 'aw'; } catch (e) {}
  /* remember a press on any link to the profile page: menu, footer, the Artist card on the home page (Revision 44) */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a') : null;
    if (a && /\/profile\/$/.test(a.pathname) && !a.classList.contains('lang')) { try { sessionStorage.setItem('pfCover', '1'); } catch (e) {} }
  }, true);
  /* remember a press on the Exhibition menu button (Revision 45) */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a') : null;
    if (a && /\/exhibition\/$/.test(a.pathname) && a.textContent.trim() === 'Exhibition') { try { sessionStorage.setItem('exCover', '1'); } catch (e) {} }
    if (a && /\/products\/$/.test(a.pathname) && !a.classList.contains('lang')) { try { sessionStorage.setItem('prCover', '1'); } catch (e) {} }
    if (a && /\/therapy\/$/.test(a.pathname) && !a.classList.contains('lang')) { try { sessionStorage.setItem('thCover', '1'); } catch (e) {} }
    if (a && /\/voice\/$/.test(a.pathname) && !a.classList.contains('lang')) { try { sessionStorage.setItem('voCover', '1'); } catch (e) {} }
  }, true);
  /* remember a press on the Art Works menu button, on every page */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[href$="works/acrylics/"]') : null;
    if (a && a.closest('.nav,.drawer,.foot,header,footer,nav')) { try { sessionStorage.setItem('awCover', '1'); } catch (e) {} }
  }, true);
  if (root.getAttribute('data-cover') === 'pf') { drawCover(); return; }
  if (root.getAttribute('data-cover') === 'ex') { wallCover(); return; }
  if (root.getAttribute('data-cover') === 'pr') { fallCover(); return; }
  if (root.getAttribute('data-cover') === 'th') { openCover(); return; }
  if (root.getAttribute('data-cover') === 'vo') { onAirCover(); return; }
  if (grids.length !== 6 || !('PointerEvent' in window)) { if (AW) antsCover(true); else coverDone(); return; }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ja = root.lang === 'ja';

  /* rotations are kept as 3x3 matrices so a cube can tumble freely in every direction (rows: m[0..2], m[3..5], m[6..8]) */
  var D = Math.PI / 180;
  function RX(a) { var c = Math.cos(a * D), s = Math.sin(a * D); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function RY(a) { var c = Math.cos(a * D), s = Math.sin(a * D); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function RZ(a) { var c = Math.cos(a * D), s = Math.sin(a * D); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(a, b) {
    var r = [], i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
    return r;
  }
  function ortho(m) {   /* remove rounding drift */
    var x = [m[0], m[3], m[6]], y = [m[1], m[4], m[7]], l, d, z;
    l = Math.sqrt(x[0] * x[0] + x[1] * x[1] + x[2] * x[2]); x = [x[0] / l, x[1] / l, x[2] / l];
    d = x[0] * y[0] + x[1] * y[1] + x[2] * y[2]; y = [y[0] - d * x[0], y[1] - d * x[1], y[2] - d * x[2]];
    l = Math.sqrt(y[0] * y[0] + y[1] * y[1] + y[2] * y[2]); y = [y[0] / l, y[1] / l, y[2] / l];
    z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  function css(m) {
    return 'matrix3d(' + [m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, 0, 0, 0, 1].map(function (v) { return v.toFixed(5); }).join(',') + ')';
  }

  /* ---------- the cube in the Art Works section ---------- */
  var wrap = document.createElement('div'); wrap.className = 'cube-wrap';
  var cube = document.createElement('div'); cube.className = 'cube'; wrap.appendChild(cube);
  grids[0].parentNode.insertBefore(wrap, grids[0]);
  var FACE = [[-6, -8], [-6, -98], [-6, 172], [-6, 82], [-80, -0], [80, -0]];   /* rotateX, rotateY that bring each face forward */
  var NORMAL = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, -1, 0], [0, 1, 0]];
  grids.forEach(function (g, i) {
    var tab = document.getElementById(g.getAttribute('aria-labelledby'));
    g.hidden = false; g.removeAttribute('role'); g.classList.remove('pop'); g.classList.add('cube__face'); g.setAttribute('data-f', i);
    var href = g.getAttribute('data-href');      /* the series name in the middle of a face opens that series' page with every work */
    var h = document.createElement(href ? 'a' : 'div'); h.className = 'cube__name';
    if (href) { h.href = href; h.draggable = false; }
    h.innerHTML = (tab ? tab.textContent : '') + (href ? '<span class="cube__more">' + (ja ? 'もっと見る' : 'View all') + ' ›</span>' : '');
    g.insertBefore(h, g.firstChild);
    Array.prototype.forEach.call(g.querySelectorAll('.card'), function (c) { c.classList.remove('rv', 'in'); c.style.transitionDelay = ''; });
    Array.prototype.forEach.call(g.querySelectorAll('img'), function (im) { im.draggable = false; im.loading = 'eager'; });
    cube.appendChild(g);
  });
  var hint = document.createElement('p'); hint.className = 'cube-hint';
  hint.textContent = ja ? 'スワイプでキューブが回ります。作品をタップで拡大、シリーズ名で全作品へ。' : 'Swipe to turn the cube. Tap a work to enlarge it, or a series name to see them all.';
  var wh = document.querySelector('#works .sec__head');      /* the hint sits under the series buttons, below the cube */
  if (wh) wh.appendChild(hint); else wrap.parentNode.insertBefore(hint, wrap.nextSibling);

  var tabsEl = document.querySelector('.tabs'), tabs = [];
  if (tabsEl) {
    tabsEl.removeAttribute('role');
    Array.prototype.slice.call(tabsEl.children).forEach(function (b, i) {
      var n = b.cloneNode(true); n.removeAttribute('role'); n.removeAttribute('aria-controls'); n.removeAttribute('aria-selected'); n.tabIndex = 0;
      b.parentNode.replaceChild(n, b); tabs.push(n);
      n.addEventListener('click', function () { goFace(i); });
    });
  }

  var m = mul(RX(-16), RY(-26)), vx = 0, vy = 0, drag = null, moved = false, auto = !reduce, raf = 0, visible = false;
  function turn(ax, ay) { m = mul(mul(RY(ay), RX(ax)), m); }      /* rotate in screen space */
  function apply() { cube.style.transform = css(m); }
  function mark() {
    var best = 0, bz = -2;
    NORMAL.forEach(function (n, i) { var z = m[6] * n[0] + m[7] * n[1] + m[8] * n[2]; if (z > bz) { bz = z; best = i; } });
    tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === best ? 'true' : 'false'); });
  }
  function goFace(i) {
    auto = false; vx = vy = 0;
    m = mul(RX(FACE[i][0]), RY(FACE[i][1]));
    cube.style.transition = reduce ? '' : 'transform .85s cubic-bezier(.3,1.25,.45,1)';
    apply(); mark();
    setTimeout(function () { cube.style.transition = ''; }, 900);
  }
  function tick() {
    raf = 0;
    if (drag) return;
    if (auto) { if (visible) { turn(0, -.14); apply(); raf = requestAnimationFrame(tick); } return; }
    if (Math.abs(vx) > .04 || Math.abs(vy) > .04) { turn(vy, vx); vx *= .975; vy *= .975; apply(); raf = requestAnimationFrame(tick); }
    else { m = ortho(m); mark(); }
  }
  function run() { if (!raf) raf = requestAnimationFrame(tick); }
  function cap(v) { return Math.max(-16, Math.min(16, v)); }

  function start(x, y) { drag = { x: x, y: y, lx: x, ly: y, t: 0 }; moved = false; auto = false; vx = vy = 0; cube.style.transition = ''; }
  function move(x, y) {
    if (!moved && Math.abs(x - drag.x) + Math.abs(y - drag.y) < 6) return;
    moved = true;
    var dx = (x - drag.lx) * .45, dy = (y - drag.ly) * .45;
    turn(-dy, dx); vx = cap(vx * .4 + dx * .6); vy = cap(vy * .4 - dy * .6);
    drag.lx = x; drag.ly = y; drag.t = Date.now(); apply();
  }
  function up() {
    if (!drag) return;
    var held = Date.now() - drag.t; drag = null;
    if (moved) { if (held > 90) vx = vy = 0; run(); }      /* a flick keeps spinning, a slow release stops */
  }
  /* fingers: touch events, so a vertical swipe turns the cube instead of scrolling the page */
  cube.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (!drag || !e.touches.length) return;
    if (e.cancelable) e.preventDefault();
    move(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });
  window.addEventListener('touchend', up); window.addEventListener('touchcancel', up);
  /* mouse and pen: pointer events */
  cube.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || (e.pointerType === 'mouse' && e.button !== 0)) return; start(e.clientX, e.clientY); });
  window.addEventListener('pointermove', function (e) { if (drag && e.pointerType !== 'touch') move(e.clientX, e.clientY); });
  window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') up(); });
  window.addEventListener('pointercancel', function (e) { if (e.pointerType !== 'touch') up(); });
  cube.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  cube.addEventListener('dragstart', function (e) { e.preventDefault(); });
  cube.addEventListener('wheel', function (e) {     /* trackpad: a sideways two finger swipe spins the cube; vertical scrolling stays with the page */
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); auto = false; vx = vy = 0; turn(0, -e.deltaX * .3); apply(); mark();
  }, { passive: false });
  cube.addEventListener('focusin', function (e) {
    var g = e.target.closest && e.target.closest('.cube__face');
    if (g && e.target.matches(':focus-visible') && document.getElementById('modal').hidden) goFace(+g.getAttribute('data-f'));
  });
  apply(); mark();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && auto) run(); }).observe(wrap);
  else { visible = true; run(); }

  /* ---------- opening cover 2: a black grid rushes over a white screen, her GRID works surface from it, and one bursts forward ---------- */
  function gridCover() {
    var c, craf = 0, closed = false, timer = 0, gl = null;
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function fallback() { if (c && c.parentNode) c.parentNode.removeChild(c); root.removeAttribute('data-cover'); coverDone(); }
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer);
      c.classList.add('out'); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      setTimeout(function () {
        cancelAnimationFrame(craf); if (c.parentNode) c.parentNode.removeChild(c);
        var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
      }, 950);
    }
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
      c = document.createElement('div'); c.className = 'cover cover--grid'; c.setAttribute('aria-hidden', 'true');
      var cv = document.createElement('canvas'); cv.className = 'cover__cv'; c.appendChild(cv);
      var nm = document.createElement('div'); nm.className = 'cover__name'; nm.textContent = 'RIO UMEZAWA'; c.appendChild(nm);
      var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
      gl = cv.getContext('webgl');
      var hp = gl && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
      if (!hp || !hp.precision) { coverDone(); return; }
      var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      var FS = [
        'precision highp float;',
        'uniform vec2 R;uniform float T,WT,HA;uniform sampler2D W,H;',
        'float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}',
        'float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
        'vec2 warp(vec2 p,float a,float t){',
        ' p+=a*vec2(sin(p.y*7.+t*4.1)+.5*sin(p.y*17.-t*3.3+p.x*5.),cos(p.x*6.+t*3.7)+.5*cos(p.x*15.+t*2.9+p.y*4.));',
        ' p+=a*1.6*(vec2(n(p*3.+t*.8),n(p*3.+9.-t*.7))-.5);return p;}',
        'void main(){',
        ' vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float m=min(R.x,R.y);',
        ' vec2 p=(px-.5*R)/m;float t=T;',
        ' vec2 q=warp(p,mix(.075,.012,smoothstep(1.7,3.4,t)),WT);',
        ' float zoom=mix(2.6,1.,1.-pow(1.-clamp(t/1.3,0.,1.),3.));',
        ' vec2 g=q*zoom*17.;vec2 f=abs(fract(g)-.5);',
        ' float lw=mix(.015,.04,smoothstep(0.,1.2,t));',   /* half of the line width, in grid cells */
        ' float aa=34./m*zoom;',
        ' float line=max(smoothstep(.5-lw-aa,.5-lw,f.x),smoothstep(.5-lw-aa,.5-lw,f.y));',
        ' float reach=smoothstep(0.,1.15,t)*(length(R)/m*.75+.3);',
        ' float front=1.-smoothstep(reach-.08,reach,length(p)+.28*(n(p*5.+t)-.5));',
        ' vec3 col=vec3(1.-line*front*.93);',
        ' vec2 uv=q*m/R+.5;',
        ' float ragged=n(q*4.2)*.75+n(q*13.)*.25;',
        ' float show=smoothstep(ragged-.04,ragged+.04,smoothstep(.85,2.15,t)*1.12-.05);',
        ' float a=texture2D(W,1.-abs(1.-mod(uv,2.))).r;a=smoothstep(.12,.80,a);',
        ' col=mix(col,vec3(a),show);',
        ' col=mix(col,vec3(1.),smoothstep(2.75,3.5,t)*.93);',
        ' float u=clamp((t-2.8)/1.15,0.,1.);',
        ' if(u>0.){',
        '  float e=1.+2.4*pow(u-1.,3.)+1.4*pow(u-1.,2.);',
        '  float base=min(R.x*.86,R.y*.62)/m;',
        '  float s=(R.x>R.y?min(.74,R.x/m*.6):base)*mix(.08,1.,e);',
        '  vec2 o=vec2(0.,-.045);',
        '  vec2 huv=(warp(p,.085*pow(1.-u,1.6),WT*1.3)-o)/vec2(s,s*HA)+.5;',
        '  vec2 d=abs(p-o-vec2(0.,.028))-vec2(s,s*HA)*.5;',
        '  col*=1.-(1.-smoothstep(-.045,.075,max(d.x,d.y)))*.22*u;',
        '  float soft=2./(s*m);',
        '  float inside=smoothstep(0.,soft,huv.x)*smoothstep(0.,soft,1.-huv.x)*smoothstep(0.,soft,huv.y)*smoothstep(0.,soft,1.-huv.y);',
        '  vec3 hc=texture2D(H,clamp(huv,0.,1.)).rgb;hc=clamp((hc-.04)*1.16,0.,1.);',
        '  col=mix(col,hc,inside*smoothstep(0.,.18,u));',
        ' }',
        ' gl_FragColor=vec4(col,1.);',
        '}'].join('\n');
      var pr = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) {
        var o = gl.createShader(x[0]); gl.shaderSource(o, x[1]); gl.compileShader(o); gl.attachShader(pr, o);
      });
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { coverDone(); return; }
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      var U = function (k) { return gl.getUniformLocation(pr, k); }, uT = U('T'), uWT = U('WT');
      var tex = function (unit, el) {
        var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        if (el) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      };
      document.body.appendChild(c);
      var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
      tex(0); tex(1);
      gl.uniform1i(U('W'), 0); gl.uniform1i(U('H'), 1); gl.uniform1f(U('HA'), 1); gl.uniform2f(U('R'), cv.width, cv.height);
      EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
      var ready = false;
      var js = document.querySelector('script[src*="app.js"]'), base = js.src.replace(/app\.js.*$/, 'img/w-g');
      var files = [];
      for (var i = 1; i <= 15; i++) files.push(base + i + '.webp');
      Promise.all(files.map(function (src) {
        return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = src; });
      })).then(function (im) {
        if (closed) return;
        var w = document.createElement('canvas'), k = Math.min(1, 2048 / Math.max(cv.width, cv.height));
        w.width = Math.round(cv.width * k); w.height = Math.round(cv.height * k);
        var g = w.getContext('2d'), wide = w.width > w.height, cols = wide ? 5 : 3, rows = wide ? 3 : 5, cw = w.width / cols, ch = w.height / rows;
        var order = [0, 8, 13, 10, 5, 12, 3, 7, 1, 14, 6, 11, 9, 4, 2];
        for (var i = 0; i < 15; i++) {
          var m = im[order[i]], s = Math.max(cw / m.width, ch / m.height), sw = cw / s, sh = ch / s;
          g.drawImage(m, (m.width - sw) / 2, (m.height - sh) / 2, sw, sh, (i % cols) * cw, Math.floor(i / cols) * ch, cw + 1, ch + 1);
        }
        tex(0, w); tex(1, im[3]); gl.uniform1f(U('HA'), im[3].height / im[3].width);   /* the work that comes forward: g4 */
        ready = true;
      }).catch(finish);
      var t = 0, wt = 0, last = 0;
      var frame = function (now) {
        var d = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
        wt += d; t = ready ? t + d : Math.min(.85, t + d);   /* hold on the grid until the works have loaded */
        gl.uniform1f(uT, t); gl.uniform1f(uWT, wt); gl.drawArrays(gl.TRIANGLES, 0, 3);
        nm.style.opacity = Math.max(0, Math.min(1, (t - 3.9) / .6));
        if (t > 5.1 || (!ready && wt > 6)) finish();
        if (!closed) craf = requestAnimationFrame(frame);
      };
      timer = setTimeout(finish, 12000);
      craf = requestAnimationFrame(frame);
    } catch (e) { fallback(); }
  }

  /* ---------- opening cover 1 (stored, not shown on the home page since 2026-12-31; see HOME_COVER in _source/build.py): every work crawls in from the edges of the screen, like ants gathering, and together they spell RIO ---------- */
  /* ---------- Profile cover (Revision 44): her pen drawing "Aphrodite" draws itself, line by line ---------- */
  function drawCover() {
    var c, craf = 0, closed = false, timer = 0;
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      if (!c) return;
      c.classList.add('out');
      setTimeout(function () { cancelAnimationFrame(craf); if (c.parentNode) c.parentNode.removeChild(c); }, 950);
    }
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
      var ja = (root.lang || '').indexOf('ja') === 0;
      c = document.createElement('div'); c.className = 'cover cover--grid cover--draw'; c.setAttribute('aria-hidden', 'true');
      var cv = document.createElement('canvas'); cv.className = 'cover__cv'; c.appendChild(cv);
      var cap = document.createElement('div'); cap.className = 'cover__cap'; cap.textContent = ja ? 'アフロディーテ' : 'Aphrodite'; c.appendChild(cap);
      var nm = document.createElement('div'); nm.className = 'cover__name'; nm.textContent = 'RIO UMEZAWA'; c.appendChild(nm);
      var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
      document.body.appendChild(c);
      EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
      timer = setTimeout(finish, 9000);
      var img = new Image(), js = document.querySelector('script[src*="app.js"]');
      img.onerror = finish;
      img.onload = function () { try { draw(img); } catch (e) { finish(); } };
      img.src = js.src.replace(/app\.js.*$/, 'img/w-m2.webp');
    } catch (e) { finish(); }

    function draw(img) {
      if (closed) return;
      var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      var iw = Math.min(img.naturalWidth, 1100), ih = Math.round(iw * img.naturalHeight / img.naturalWidth), n = iw * ih;
      var src = document.createElement('canvas'); src.width = iw; src.height = ih;
      var sg = src.getContext('2d'); sg.drawImage(img, 0, 0, iw, ih);
      var S = sg.getImageData(0, 0, iw, ih).data;
      var ink = new Uint8Array(n), left = 0, i;
      for (i = 0; i < n; i++) if (S[i * 4] * .3 + S[i * 4 + 1] * .59 + S[i * 4 + 2] * .11 < 175) { ink[i] = 1; left++; }
      /* several pens, each following the lines from its own starting place: the woman, the faces, then the plants around them */
      var B = 14, bw = Math.ceil(iw / B), bh = Math.ceil(ih / B), box = [];
      for (i = 0; i < bw * bh; i++) box.push([]);
      for (i = 0; i < n; i++) if (ink[i]) box[((i / iw | 0) / B | 0) * bw + ((i % iw) / B | 0)].push(i);
      var near = function (x, y) {
        var bx = x / B | 0, by = y / B | 0;
        for (var r = 0; r < Math.max(bw, bh); r++) {
          for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx += (Math.abs(dy) === r ? 1 : 2 * r || 1)) {
            var X = bx + dx, Y = by + dy; if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
            var L = box[Y * bw + X];
            while (L.length) { var q = L.pop(); if (ink[q]) return q; }
          }
        }
        return -1;
      };
      var pens = [[.40, .14], [.64, .34], [.14, .12], [.86, .10], [.12, .80], [.60, .78], [.88, .70]].map(function (p) { return { st: [], x: p[0] * iw, y: p[1] * ih }; });
      var order = new Int32Array(left), m = 0, DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
      while (m < left) {
        var moved = false;
        for (var k = 0; k < pens.length && m < left; k++) {
          var p = pens[k];
          for (var step = 0; step < 40 && m < left; step++) {
            var cur = -1;
            while (p.st.length && cur < 0) {
              var t = p.st[p.st.length - 1], tx = t % iw, ty = t / iw | 0, d0 = p.dir || 0;
              for (var a = 0; a < 8; a++) {
                var d = (d0 + [0, 1, 7, 2, 6, 3, 5, 4][a]) % 8, x = tx + DX[d], y = ty + DY[d];
                if (x >= 0 && y >= 0 && x < iw && y < ih && ink[y * iw + x]) { cur = y * iw + x; p.dir = d; break; }
              }
              if (cur < 0) p.st.pop();
            }
            if (cur < 0) cur = near(p.x, p.y);
            if (cur < 0) break;
            ink[cur] = 0; p.st.push(cur); p.x = cur % iw; p.y = cur / iw | 0; order[m++] = cur; moved = true;
          }
        }
        if (!moved) break;
      }
      var paper = document.createElement('canvas'); paper.width = iw; paper.height = ih;
      var pg = paper.getContext('2d'), P = pg.createImageData(iw, ih), D = P.data;
      for (i = 0; i < D.length; i++) D[i] = 255;
      var put = function (q) { var j = q * 4; D[j] = S[j]; D[j + 1] = S[j + 1]; D[j + 2] = S[j + 2]; };
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var g = cv.getContext('2d');
      var fit = Math.min(W * .94 / iw, H * .7 / ih), zoom = W < H ? 1.7 : 1.18, t0 = 0, done = 0, DUR = 4.6;
      clearTimeout(timer); timer = setTimeout(finish, (DUR + 2) * 1000);
      var frame = function (now) {
        if (!t0) t0 = now;
        var t = (now - t0) / 1000, u = Math.min(1, t / DUR), upto = Math.floor(m * (.25 * u + .75 * u * u));
        for (; done < upto; done++) {
          var q = order[done]; put(q);
          if (q % iw > 0) put(q - 1); if (q % iw < iw - 1) put(q + 1); if (q >= iw) put(q - iw); if (q < n - iw) put(q + iw);
        }
        pg.putImageData(P, 0, 0);
        var e = u * u * (3 - 2 * u), s = fit * (zoom + (1 - zoom) * e), w = iw * s, h = ih * s;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
        g.drawImage(paper, (W - w) / 2, (H - h) / 2 - H * .045, w, h);
        var f = Math.max(0, Math.min(1, (t - DUR + .5) / .8));       /* the finished painting settles in */
        if (f > 0) { g.globalAlpha = f; g.drawImage(img, (W - w) / 2, (H - h) / 2 - H * .045, w, h); g.globalAlpha = 1; }
        if (t > DUR - .2) c.classList.add('named');
        if (!closed) craf = requestAnimationFrame(frame);
      };
      craf = requestAnimationFrame(frame);
    }
  }
  /* ---------- Exhibition cover (Revision 45): all 175 works, one size, hung across a museum wall ---------- */
  function wallCover() {
    var c, craf = 0, closed = false, timer = 0;
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      if (!c) return;
      c.classList.add('out');
      setTimeout(function () { cancelAnimationFrame(craf); if (c.parentNode) c.parentNode.removeChild(c); }, 950);
    }
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
      c = document.createElement('div'); c.className = 'cover cover--grid cover--wall'; c.setAttribute('aria-hidden', 'true');
      var cv = document.createElement('canvas'); cv.className = 'cover__cv'; c.appendChild(cv);
      var cap = document.createElement('div'); cap.className = 'cover__cap'; cap.textContent = 'EXHIBITION'; c.appendChild(cap);
      var nm = document.createElement('div'); nm.className = 'cover__name'; nm.textContent = 'RIO UMEZAWA'; c.appendChild(nm);
      var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
      document.body.appendChild(c);
      EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
      timer = setTimeout(finish, 9000);
      var img = new Image(), js = document.querySelector('script[src*="app.js"]');
      img.onerror = finish;
      img.onload = function () { try { hang(img); } catch (e) { finish(); } };
      img.src = js.src.replace(/app\.js.*$/, 'img/wall-sprite.webp?v=1');
    } catch (e) { finish(); }

    function hang(img) {
      if (closed) return;
      var N = 175, SC = 16, ST = 112;
      var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var g = cv.getContext('2d'), floor = H * .8, aw = W * .95, ah = floor - H * .08, cell = 0, cols = 1, i, j;
      for (i = 5; i <= 40; i++) { var s = Math.min(aw / i, ah / Math.ceil(N / i)); if (s > cell) { cell = s; cols = i; } }
      var rows = Math.ceil(N / cols), top = H * .04 + (floor - H * .04 - rows * cell) / 2, size = cell * .82;
      var order = []; for (i = 0; i < N; i++) order.push(i);
      for (i = N - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
      var works = order.map(function (w, n) {
        var r = n / cols | 0, q = n % cols, inRow = Math.min(cols, N - r * cols);
        var x = (W - inRow * cell) / 2 + (q + .5) * cell, y = top + (r + .5) * cell;
        var far = Math.hypot(x - W / 2, y - floor / 2) / Math.hypot(W / 2, floor / 2);
        return { x: x, y: y, u: (w % SC) * ST, v: (w / SC | 0) * ST, d: .1 + far * 2.1 + Math.random() * .45 };
      });
      var t0 = 0, DUR = 4.2;
      clearTimeout(timer); timer = setTimeout(finish, (DUR + 1.6) * 1000);
      var frame = function (now) {
        if (!t0) t0 = now;
        var t = (now - t0) / 1000, u = Math.min(1, t / (DUR - .6)), e = 1 - Math.pow(1 - u, 3), z = 2.6 - 1.6 * e;   /* start close to the wall, then step back */
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        var wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#e9e6e0'); wall.addColorStop(.5, '#f7f5f1'); wall.addColorStop(1, '#e4e0d9');
        g.fillStyle = wall; g.fillRect(0, 0, W, H);
        var cx = W / 2, cy = floor / 2;
        g.setTransform(dpr * z, 0, 0, dpr * z, dpr * cx * (1 - z), dpr * cy * (1 - z));
        var fl = g.createLinearGradient(0, floor, 0, H); fl.addColorStop(0, '#b9aa96'); fl.addColorStop(1, '#d8cebf');
        g.fillStyle = fl; g.fillRect(-W, floor, W * 3, H);
        g.fillStyle = '#fff'; g.fillRect(-W, floor - 6, W * 3, 6);
        for (var i = 0; i < N; i++) {
          var p = works[i], k = Math.min(1, (t - p.d) / .45); if (k <= 0) continue;
          var o = 1 - Math.pow(1 - k, 3), s = size * (1.5 - .5 * o), mat = s * .07, x = p.x - s / 2, y = p.y - s / 2;
          g.globalAlpha = o;
          g.fillStyle = 'rgba(40,30,20,.16)'; g.fillRect(x + s * .04, y + s * .08, s, s);
          g.fillStyle = '#1d1b19'; g.fillRect(x, y, s, s);
          g.fillStyle = '#fff'; g.fillRect(x + s * .03, y + s * .03, s * .94, s * .94);
          g.drawImage(img, p.u, p.v, ST, ST, x + mat, y + mat, s - mat * 2, s - mat * 2);
          g.globalAlpha = 1;
        }
        if (t > DUR - 1.1) c.classList.add('named');
        if (!closed) craf = requestAnimationFrame(frame);
      };
      craf = requestAnimationFrame(frame);
    }
  }
  /* Products cover (Revision 46): the goods, cut out on white, float down slowly, swaying, and settle */
  function fallCover() {
    var c, craf = 0, closed = false, timer = 0;
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      if (!c) return;
      c.classList.add('out');
      setTimeout(function () { cancelAnimationFrame(craf); if (c.parentNode) c.parentNode.removeChild(c); }, 950);
    }
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
      c = document.createElement('div'); c.className = 'cover cover--grid cover--fall'; c.setAttribute('aria-hidden', 'true');
      var cap = document.createElement('div'); cap.className = 'cover__cap'; cap.textContent = 'PRODUCTS'; c.appendChild(cap);
      var nm = document.createElement('div'); nm.className = 'cover__name'; nm.textContent = 'RIO UMEZAWA'; c.appendChild(nm);
      var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
      document.body.appendChild(c);
      EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
      timer = setTimeout(finish, 11000);
      var base = document.querySelector('script[src*="app.js"]').src.replace(/app\.js.*$/, 'img/fl-');
      var W = window.innerWidth, H = window.innerHeight, wide = W > H * .9;
      /* [file, resting x, resting y (share of the screen), size (share of one cell), start delay, goods = 1] */
      var at = wide
        ? [['tote1', .2, .25, 1, .1, 1], ['mug', .5, .2, .78, 1.0, 1], ['tote2', .8, .27, 1, .45, 1], ['rice', .22, .62, .98, .8, 1], ['tote3', .5, .57, 1, .25, 1], ['cd', .79, .65, .7, 1.25, 1],
           ['butterfly', .355, .11, .34, .6], ['ladybug', .645, .42, .16, 1.5], ['cat', .93, .48, .28, 1.1], ['dragonfly', .08, .44, .34, .35]]
        : [['tote1', .28, .17, 1, .1, 1], ['mug', .74, .2, .8, 1.0, 1], ['rice', .27, .43, .96, .8, 1], ['tote2', .73, .42, 1, .35, 1], ['tote3', .3, .68, 1, .25, 1], ['cd', .73, .66, .72, 1.25, 1],
           ['butterfly', .52, .07, .36, .6], ['ladybug', .5, .55, .17, 1.5], ['cat', .91, .54, .26, 1.1], ['dragonfly', .09, .3, .34, .5]];
      var cell = wide ? Math.min(W * .25, H * .34) : Math.min(W * .43, H * .23);
      var items = at.map(function (d, i) {
        var im = new Image(); im.alt = ''; im.className = 'cover__fl' + (d[5] ? ' cover__fl--goods' : '');
        var s = cell * d[3]; im.style.width = im.style.height = s + 'px';
        im.style.transform = 'translate3d(' + (-2 * s) + 'px,0,0)';
        c.appendChild(im);
        return { el: im, x: d[1] * W - s / 2, y: d[2] * H - s / 2, s: s, d: d[4], ph: i * 1.9, side: i % 2 ? 1 : -1, file: d[0] };
      });
      var left = items.length, t0 = 0, DUR = 5;
      function start() {
        if (closed) return;
        clearTimeout(timer); timer = setTimeout(finish, 7600);
        var frame = function (now) {
          if (!t0) t0 = now;
          var t = (now - t0) / 1000;
          items.forEach(function (p) {
            var k = Math.max(0, Math.min(1, (t - p.d) / DUR)), e = Math.sin(k * Math.PI / 2), calm = 1 - e * .8;
            var sway = Math.sin(t * 1.7 + p.ph);
            var y = -p.s - 20 + (p.y + p.s + 20) * e + Math.sin(t * 1.3 + p.ph) * 6 * e;
            var x = p.x + sway * p.side * (6 + p.s * .22 * calm);
            p.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (Math.cos(t * 1.7 + p.ph) * p.side * (3 + 9 * calm)).toFixed(2) + 'deg)';
          });
          if (t > 3.6) c.classList.add('named');
          if (!closed) craf = requestAnimationFrame(frame);
        };
        craf = requestAnimationFrame(frame);
      }
      items.forEach(function (p) {
        p.el.onload = function () { if (--left === 0) start(); };
        p.el.onerror = function () { p.el.style.display = 'none'; if (--left === 0) start(); };
        p.el.src = base + p.file + '.webp?v=1';
      });
    } catch (e) { finish(); }
  }
  /* Art Therapy cover (Revision 47): the page's photograph opens from the middle to both sides */
  function openCover() {
    var c, closed = false, timer = 0;
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      if (!c) return;
      c.classList.add('out');
      setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 950);
    }
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
      c = document.createElement('div'); c.className = 'cover cover--grid cover--open'; c.setAttribute('aria-hidden', 'true');
      var box = document.createElement('div'); box.className = 'cover__ph'; c.appendChild(box);
      var img = new Image(); img.alt = ''; box.appendChild(img);
      var cap = document.createElement('div'); cap.className = 'cover__cap'; cap.textContent = 'ART THERAPY'; c.appendChild(cap);
      var nm = document.createElement('div'); nm.className = 'cover__name'; nm.textContent = 'RIO UMEZAWA'; c.appendChild(nm);
      var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
      document.body.appendChild(c);
      EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
      timer = setTimeout(finish, 9000);
      img.onerror = finish;
      img.onload = function () {
        if (closed) return;
        c.classList.add('go');
        clearTimeout(timer); timer = setTimeout(finish, 4200);
      };
      img.src = document.querySelector('script[src*="app.js"]').src.replace(/app\.js.*$/, 'img/therapy-hd.webp');
    } catch (e) { finish(); }
  }
  /* Voice cover (Revision 48): the ON AIR lamp lights and a voice waveform moves; silent */
  function onAirCover() {
    var c, closed = false, timer = 0;
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      if (!c) return;
      c.classList.add('out');
      setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 950);
    }
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
      c = document.createElement('div'); c.className = 'cover cover--grid cover--air'; c.setAttribute('aria-hidden', 'true');
      var box = document.createElement('div'); box.className = 'air'; c.appendChild(box);
      var lamp = document.createElement('div'); lamp.className = 'air__lamp'; lamp.textContent = 'ON AIR'; box.appendChild(lamp);
      var wave = document.createElement('div'); wave.className = 'air__wave'; box.appendChild(wave);
      var N = 56;
      for (var i = 0; i < N; i++) {
        var b = document.createElement('i');
        var env = Math.sin(Math.PI * (i + .5) / N);
        var h = .12 + env * (.45 + .55 * Math.abs(Math.sin(i * 2.17) * Math.cos(i * .73)));
        b.style.height = Math.round(h * 100) + '%';
        b.style.animationDuration = (.55 + (i * 37 % 11) / 20) + 's';
        b.style.animationDelay = (1 + i * .012) + 's, ' + (-(i * 53 % 17) / 17) + 's';
        wave.appendChild(b);
      }
      var cap = document.createElement('div'); cap.className = 'air__cap'; cap.textContent = 'VOICE'; box.appendChild(cap);
      var nm = document.createElement('div'); nm.className = 'air__name'; nm.textContent = 'RIO UMEZAWA'; box.appendChild(nm);
      var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
      document.body.appendChild(c);
      EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
      timer = setTimeout(finish, 4200);
    } catch (e) { finish(); }
  }

  function antsCover(aw) {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { coverDone(); return; }
    var N = 175, SC = 16, ST = 48;      /* cover sprite: 175 works, 16 columns, 48 px tiles (assets/img/cover-sprite.txt, WebP as base64 text) */
    var c = document.createElement('div'); c.className = 'cover cover--ants'; c.setAttribute('aria-hidden', 'true');
    var cv = document.createElement('canvas'); cv.className = 'cover__cv'; c.appendChild(cv);
    var logo = document.querySelector('.foot__logo img');
    if (logo) { var li = document.createElement('img'); li.className = 'cover__logo'; li.src = logo.getAttribute('src'); li.alt = ''; c.appendChild(li); }
    var sk = document.createElement('button'); sk.className = 'cover__skip'; sk.type = 'button'; sk.tabIndex = -1; sk.textContent = 'SKIP'; c.appendChild(sk);
    document.body.appendChild(c);
    var craf = 0, closed = false, timer = setTimeout(finish, 3500);
    var EV = ['click', 'keydown', 'wheel', 'touchmove'];
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer);
      c.classList.add('out'); coverDone();
      EV.forEach(function (ev) { window.removeEventListener(ev, finish); });
      setTimeout(function () { cancelAnimationFrame(craf); if (c.parentNode) c.parentNode.removeChild(c); }, 950);
    }
    EV.forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });

    /* the cells of the letters R I O: side by side on a wide screen, stacked on a tall one, with at least N cells so that every work has a place */
    var letters = function (W, H) {
      if (aw) return words(W, H);
      var vert = W < H * .8, bw = Math.round(vert ? W * .66 : Math.min(W * .88, 1000)), bh = Math.round(vert ? H * .66 : Math.min(H * .54, bw * .5));
      var o = document.createElement('canvas'); o.width = bw; o.height = bh;
      var g = o.getContext('2d'), F = '"Arial Black","Helvetica Neue",Helvetica,Arial,sans-serif', L = ['R', 'I', 'O'];
      g.font = '900 100px ' + F;
      var ws = L.map(function (ch) { return g.measureText(ch).width / 100; }), cap = (g.measureText('R').actualBoundingBoxAscent || 71.6) / 100, gap = .07, em;
      g.fillStyle = '#000'; g.textBaseline = 'alphabetic';
      if (vert) {
        var slot = bh / 3; em = Math.min(slot * .9 / cap, bw / Math.max.apply(null, ws));
        g.font = '900 ' + em + 'px ' + F;
        L.forEach(function (ch, i) { g.fillText(ch, (bw - ws[i] * em) / 2, slot * i + (slot + cap * em) / 2); });
      } else {
        var tw = ws[0] + ws[1] + ws[2] + gap * 2; em = Math.min(bw / tw, bh / cap);
        g.font = '900 ' + em + 'px ' + F;
        var x = (bw - tw * em) / 2;
        L.forEach(function (ch, i) { g.fillText(ch, x, (bh + cap * em) / 2); x += (ws[i] + gap) * em; });
      }
      var d = g.getImageData(0, 0, bw, bh).data, cells = [], cs = 0;
      var on = function (px, py) { px = Math.round(px); py = Math.round(py); return px >= 0 && py >= 0 && px < bw && py < bh && d[(py * bw + px) * 4 + 3] > 127 ? 1 : 0; };
      for (var cols = 8; cols <= 140; cols++) {
        cs = bw / cols; cells = [];
        for (var r = 0; r * cs < bh; r++) for (var q = 0; q < cols; q++) {
          var mx = (q + .5) * cs, my = (r + .5) * cs, k = cs * .27;
          if (on(mx, my) + on(mx - k, my - k) + on(mx + k, my - k) + on(mx - k, my + k) + on(mx + k, my + k) >= 3) cells.push([mx, my]);
        }
        if (cells.length >= N) break;
      }
      var ox = (W - bw) / 2, oy = (H - bh) / 2 - H * .035;
      return { s: cs, cells: cells.map(function (p) { return [p[0] + ox, p[1] + oy]; }) };
    };

    /* Art Works cover: the works spell ART WORKS, on one line on a wide screen and on two lines on a tall one; works repeat so that the letters stay readable */
    var words = function (W, H) {
      var vert = W < H * 1.05, LN = vert ? ['ART', 'WORKS'] : ['ART WORKS'], NEED = vert ? 300 : 380;
      var bw = Math.round(vert ? W * .9 : Math.min(W * .92, 1500)), bh = Math.round(vert ? Math.min(H * .5, bw * .78) : Math.min(H * .5, bw * .2));
      var o = document.createElement('canvas'); o.width = bw; o.height = bh;
      var g = o.getContext('2d'), F = '"Arial Black","Helvetica Neue",Helvetica,Arial,sans-serif';
      g.font = '900 100px ' + F;
      var cap = (g.measureText('R').actualBoundingBoxAscent || 71.6) / 100, sp = .06;
      var lw = function (tx) { var w = 0; for (var i = 0; i < tx.length; i++) w += (tx[i] === ' ' ? .32 : g.measureText(tx[i]).width / 100 + sp); return w - sp; };
      var LW = LN.map(lw), slot = bh / LN.length, em = Math.min.apply(null, LW.map(function (w) { return bw / w; }).concat([slot * .86 / cap]));
      g.font = '900 ' + em + 'px ' + F; g.fillStyle = '#000'; g.textBaseline = 'alphabetic';
      LN.forEach(function (tx, li) {
        var x = (bw - LW[li] * em) / 2, y = slot * li + (slot + cap * em) / 2;
        for (var i = 0; i < tx.length; i++) { if (tx[i] === ' ') { x += .32 * em; continue; } g.fillText(tx[i], x, y); x += g.measureText(tx[i]).width + sp * em; }
      });
      var d = g.getImageData(0, 0, bw, bh).data, cells = [], cs = 0;
      var on = function (px, py) { px = Math.round(px); py = Math.round(py); return px >= 0 && py >= 0 && px < bw && py < bh && d[(py * bw + px) * 4 + 3] > 127 ? 1 : 0; };
      for (var cols = 20; cols <= 220; cols++) {
        cs = bw / cols; cells = [];
        for (var r = 0; r * cs < bh; r++) for (var q = 0; q < cols; q++) {
          var mx = (q + .5) * cs, my = (r + .5) * cs, k = cs * .27;
          if (on(mx, my) + on(mx - k, my - k) + on(mx + k, my - k) + on(mx - k, my + k) + on(mx + k, my + k) >= 3) cells.push([mx, my]);
        }
        if (cells.length >= NEED) break;
      }
      var ox = (W - bw) / 2, oy = (H - bh) / 2 - H * .035;
      return { s: cs, cells: cells.map(function (p) { return [p[0] + ox, p[1] + oy]; }) };
    };

    var swarm = function (img) {
      if (closed) return;
      var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var g = cv.getContext('2d'), lay = letters(W, H), s = lay.s * .9, R0 = Math.sqrt(W * W + H * H) / 2;
      if (lay.cells.length < 12) { finish(); return; }
      /* every work once, in random order; cells beyond 175 take a work a second time */
      var order = []; for (var i = 0; i < N; i++) order.push(i);
      for (i = N - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
      var ps = lay.cells.map(function (p, i) {
        var a = Math.random() * 6.2832, R = R0 + 30 + Math.random() * 170, sx = W / 2 + Math.cos(a) * R, sy = H / 2 + Math.sin(a) * R;
        var dx = p[0] - sx, dy = p[1] - sy, len = Math.sqrt(dx * dx + dy * dy) || 1, w = i < N ? order[i] : Math.floor(Math.random() * N);
        return { tx: p[0], ty: p[1], sx: sx, sy: sy, nx: -dy / len, ny: dx / len, d: Math.pow(Math.random(), 1.4) * 1.35, T: 1.7 + Math.random() * .7,
          k: 4 + Math.random() * 5, ph: Math.random() * 6.2832, A: 9 + Math.random() * 20, u: (w % SC) * ST, v: Math.floor(w / SC) * ST };
      });
      clearTimeout(timer); timer = setTimeout(finish, 5000);
      var t0 = 0;
      var frame = function (now) {
        if (!t0) t0 = now;
        var t = (now - t0) / 1000;
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i], u = (t - p.d) / p.T; if (u <= 0) continue;
          var x = p.tx, y = p.ty, rot = 0;
          if (u < 1) {
            var e = 1 - Math.pow(1 - u, 3), wv = u * p.k * Math.PI + p.ph, off = Math.sin(wv) * p.A * (1 - e);   /* a wavering path that straightens as the work reaches its place */
            x = p.sx + (p.tx - p.sx) * e + p.nx * off; y = p.sy + (p.ty - p.sy) * e + p.ny * off; rot = Math.cos(wv) * .55 * (1 - e);
          }
          g.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr); if (rot) g.rotate(rot);
          g.drawImage(img, p.u, p.v, ST, ST, -s / 2, -s / 2, s, s);
        }
        if (!closed) craf = requestAnimationFrame(frame);
      };
      craf = requestAnimationFrame(frame);
    };
    var js = document.querySelector('script[src*="app.js"]'), im = new Image();
    im.onload = function () { swarm(im); }; im.onerror = finish;
    fetch(js.src.replace(/app\.js.*$/, 'img/cover-sprite.txt?v=1')).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (b) { im.src = 'data:image/webp;base64,' + b.replace(/\s+/g, ''); }).catch(finish);
  } catch (e) { coverDone(); }
  }
  if (root.getAttribute('data-cover') === 'grid') gridCover(); else if (!root.classList.contains('cover-done')) antsCover(false);
})();
/* Series pages: every series opens with its own entrance. Acrylics rain down from above, Abstract is dealt in from the right and swings open, Miniature bursts out from the center, Wooden board fans out from a stacked deck, Etching / Lithograph rises from below, Grid sweeps in from the left. */
(function () {
  'use strict';
  var grid = document.querySelector('.grid--series');
  if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var m = location.pathname.match(/works[/]([a-z-]+)[/]?(index[.]html)?$/);
  var FX = { 'acrylics': 'rain', 'abstract': 'deal', 'miniature': 'burst', 'wooden-board': 'fan', 'etching-lithograph': 'rise', 'grid': 'sweep' };
  var fx = FX[m ? m[1] : ''] || 'rain';
  var cards = Array.prototype.slice.call(grid.children);
  if (!cards.length) return;
  var g = grid.getBoundingClientRect(), cx = window.innerWidth / 2, cy = Math.min(window.innerHeight * .62, g.top + g.height / 2);
  var first = cards[0].getBoundingClientRect(), seed = 7, last = 0;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  cards.forEach(function (c, i) {
    var r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, d = 0, s = c.style;
    if (fx === 'rain') { d = rnd() * .95; s.setProperty('--r', (rnd() * 56 - 28).toFixed(1) + 'deg'); }
    else if (fx === 'deal') { d = i * .07; }
    else if (fx === 'burst') {
      s.setProperty('--dx', (cx - x).toFixed(0) + 'px'); s.setProperty('--dy', (cy - y).toFixed(0) + 'px'); s.setProperty('--r', (rnd() * 300 - 150).toFixed(0) + 'deg');
      d = .2 + Math.sqrt((cx - x) * (cx - x) + (cy - y) * (cy - y)) / 3000;
    }
    else if (fx === 'fan') {
      s.setProperty('--dx', (first.left - r.left).toFixed(0) + 'px'); s.setProperty('--dy', (first.top - r.top).toFixed(0) + 'px'); s.setProperty('--r', ((i % 9) * 8 - 32) + 'deg');
      s.zIndex = String(cards.length - i); d = .5 + i * .05;
    }
    else if (fx === 'rise') { d = i * .12; }
    else { d = i * .06; }
    d = Math.min(d, 2.4); if (d > last) last = d;
    s.setProperty('--d', d.toFixed(2) + 's');
  });
  grid.classList.add('fx', 'fx-' + fx);
  setTimeout(function () {
    grid.classList.add('fx-done'); grid.classList.remove('fx', 'fx-' + fx);
    cards.forEach(function (c) { ['--d', '--r', '--dx', '--dy'].forEach(function (k) { c.style.removeProperty(k); }); c.style.zIndex = ''; });
  }, (last + 1.3) * 1000);
})();
