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
  var rv = $$('.card, .face, .sec__head, .prof, .voice__head, .therapy__info');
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
/* Opening cover: a rotating triangular tower covered with the artworks. Shown on every load for about 3.5 seconds; tap, click, key or scroll skips it. */
(function () {
  'use strict';
  var root = document.documentElement;
  function done() { root.classList.add('cover-done'); }
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
    var srcs = Array.prototype.map.call(document.querySelectorAll('.grid--works .tile__img img'), function (i) { return i.getAttribute('src'); });
    var logo = document.querySelector('.foot__logo img');
    if (srcs.length < 6) { done(); return; }
    var c = document.createElement('div'); c.className = 'cover'; c.setAttribute('aria-hidden', 'true');
    var h = '<div class="cover__scene"><div class="cover__lift"><div class="cover__tower">';
    for (var f = 0; f < 3; f++) {
      h += '<div class="cover__face" style="--i:' + f + '">';
      for (var k = 0; k < 12; k++) h += '<img src="' + srcs[(k * 3 + f) % srcs.length] + '" alt="" decoding="async" draggable="false">';
      h += '</div>';
    }
    h += '</div></div></div>' + (logo ? '<img class="cover__logo" src="' + logo.getAttribute('src') + '" alt="">' : '') + '<button class="cover__skip" type="button" tabindex="-1">SKIP</button>';
    c.innerHTML = h; document.body.appendChild(c);
    var closed = false, timer = setTimeout(finish, 3600);
    function finish() {
      if (closed) return; closed = true; clearTimeout(timer);
      c.classList.add('out'); done();
      ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (ev) { window.removeEventListener(ev, finish); });
      setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 900);
    }
    ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, finish, { passive: true }); });
  } catch (e) { done(); }
})();
/* Art Works cube: six faces, one series per face. Drag (mouse or finger) to rotate in any direction; a tap on a work opens the shared card viewer. */
(function () {
  'use strict';
  var grids = Array.prototype.slice.call(document.querySelectorAll('.grid--works[role=tabpanel]'));
  if (grids.length !== 6 || !('PointerEvent' in window)) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ja = document.documentElement.lang === 'ja';
  var wrap = document.createElement('div'); wrap.className = 'cube-wrap';
  var cube = document.createElement('div'); cube.className = 'cube'; wrap.appendChild(cube);
  grids[0].parentNode.insertBefore(wrap, grids[0]);
  var FACE = [[-6, -8], [-6, -98], [-6, 172], [-6, 82], [-80, -8], [80, -8]];   /* cube rotation that brings each face forward */
  grids.forEach(function (g, i) {
    var tab = document.getElementById(g.getAttribute('aria-labelledby'));
    g.hidden = false; g.removeAttribute('role'); g.classList.remove('pop'); g.classList.add('cube__face'); g.setAttribute('data-f', i);
    var h = document.createElement('div'); h.className = 'cube__name';
    h.innerHTML = '<small>Series</small>' + (tab ? tab.textContent : '');
    g.insertBefore(h, g.firstChild);
    Array.prototype.forEach.call(g.querySelectorAll('.card'), function (c) { c.classList.remove('rv', 'in'); c.style.transitionDelay = ''; });
    Array.prototype.forEach.call(g.querySelectorAll('img'), function (im) { im.draggable = false; im.loading = 'eager'; });
    cube.appendChild(g);
  });
  var hint = document.createElement('p'); hint.className = 'cube-hint';
  hint.textContent = ja ? 'ドラッグで上下左右に回せます。作品をタップすると拡大します。' : 'Drag to rotate in any direction. Tap a work to enlarge it.';
  wrap.parentNode.insertBefore(hint, wrap.nextSibling);

  var tabsEl = document.querySelector('.tabs'), tabs = [];
  if (tabsEl) {
    tabsEl.removeAttribute('role');
    Array.prototype.slice.call(tabsEl.children).forEach(function (b, i) {
      var n = b.cloneNode(true); n.removeAttribute('role'); n.removeAttribute('aria-controls'); n.removeAttribute('aria-selected'); n.tabIndex = 0;
      b.parentNode.replaceChild(n, b); tabs.push(n);
      n.addEventListener('click', function () { goFace(i); });
    });
  }

  var rx = -16, ry = -26, vx = 0, vy = 0, drag = null, moved = false, auto = !reduce, raf = 0, visible = false;
  function clamp(v) { return Math.max(-90, Math.min(90, v)); }
  function apply() { cube.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)'; }
  function mark() {
    var best = 0, bd = 1e9;
    FACE.forEach(function (f, i) {
      var dx = f[0] - rx, dy = ((f[1] - ry) % 360 + 540) % 360 - 180;
      var d = Math.abs(f[0]) > 45 ? dx * dx : dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    });
    tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === best ? 'true' : 'false'); });
  }
  function goFace(i) {
    auto = false; vx = vy = 0;
    var f = FACE[i]; ry += ((f[1] - ry) % 360 + 540) % 360 - 180; rx = f[0];
    cube.style.transition = reduce ? '' : 'transform .85s cubic-bezier(.3,1.25,.45,1)';
    apply(); mark();
    setTimeout(function () { cube.style.transition = ''; }, 900);
  }
  function tick() {
    raf = 0;
    if (drag) return;
    if (auto) { if (visible) { ry -= .14; apply(); raf = requestAnimationFrame(tick); } return; }
    if (Math.abs(vx) > .05 || Math.abs(vy) > .05) { ry += vx; rx = clamp(rx + vy); vx *= .94; vy *= .94; apply(); raf = requestAnimationFrame(tick); }
    else mark();
  }
  function run() { if (!raf) raf = requestAnimationFrame(tick); }

  cube.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY }; moved = false; auto = false; vx = vy = 0; cube.style.transition = '';
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6) return;
    moved = true;
    var dx = (e.clientX - drag.lx) * .45, dy = (e.clientY - drag.ly) * .45;
    ry += dx; rx = clamp(rx - dy); vx = dx; vy = -dy; drag.lx = e.clientX; drag.ly = e.clientY; apply();
  });
  function up() { if (!drag) return; drag = null; if (moved) run(); }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  cube.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  cube.addEventListener('dragstart', function (e) { e.preventDefault(); });
  cube.addEventListener('focusin', function (e) {
    var g = e.target.closest && e.target.closest('.cube__face');
    if (g && e.target.matches(':focus-visible') && document.getElementById('modal').hidden) goFace(+g.getAttribute('data-f'));
  });
  apply(); mark();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && auto) run(); }).observe(wrap);
  else { visible = true; run(); }
})();
