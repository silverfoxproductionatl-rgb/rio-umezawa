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
  /* remember a press on the Art Works menu button, on every page */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[href$="works/acrylics/"]') : null;
    if (a && a.closest('.nav,.drawer,.foot,header,footer,nav')) { try { sessionStorage.setItem('awCover', '1'); } catch (e) {} }
  }, true);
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
  hint.textContent = ja ? 'キューブは上下左右にスワイプすると回ります。作品をタップすると拡大、中央のシリーズ名からそのシリーズの全作品へ。' : 'Swipe the cube in any direction to spin it. Tap a work to enlarge it, or tap the series name in the middle to see every work in that series.';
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

  /* ---------- opening cover: every work crawls in from the edges of the screen, like ants gathering, and together they spell RIO ---------- */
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
  antsCover(false);
})();
/* About Art / About Voice cards: the two cards meet at a center spine that stands out toward the viewer (set in CSS). With the pointer or a sideways swipe a card comes further forward and swings left and right around the spine; it springs back on release. */
(function () {
  'use strict';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.face'));
  if (!cards.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function lim(v) { return Math.max(-1, Math.min(1, v)); }
  cards.forEach(function (el) {
    var base = el.classList.contains('face--voice') ? 17 : -17;      /* resting angle, same as the CSS */
    var sx = 0, moved = false, touching = false;
    function set(px, py, on) {
      el.style.transform = on ? 'translateZ(84px) rotateY(' + (base + px * 15).toFixed(2) + 'deg) rotateX(' + (-py * 5).toFixed(2) + 'deg)' : '';
      el.classList.toggle('is-tilt', on);
    }
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      set(lim(((e.clientX - r.left) / r.width - .5) * 2), lim(((e.clientY - r.top) / r.height - .5) * 2), true);
    });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') set(0, 0, false); });
    el.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; moved = false; touching = true; set(0, 0, true); }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      if (!touching) return;
      var dx = e.touches[0].clientX - sx;
      if (Math.abs(dx) > 8) moved = true;
      set(lim(dx / (el.offsetWidth * .45)), 0, true);
    }, { passive: true });
    function end() { if (!touching) return; touching = false; set(0, 0, false); }
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } });
  });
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
