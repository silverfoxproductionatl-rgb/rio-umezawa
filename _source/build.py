# -*- coding: utf-8 -*-
import json, html, os, sys, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import *
import series
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sizes.json')))
BASE_URL = 'https://silverfoxproductionatl-rgb.github.io/rio-umezawa/'
def ver(p):
    return hashlib.md5(open(os.path.join(ROOT, p), 'rb').read()).hexdigest()[:8]
e = html.escape

def paras(s):
    return ''.join('<p>%s</p>' % e(x) for x in s.strip().split('\n') if x.strip())
def lis(s):
    return '<ul class="hist">' + ''.join('<li>%s</li>' % e(x.strip()) for x in s.strip().split('\n')) + '</ul>'
def fdate(d, L):
    y, m, dd = d.split('-')
    if L == 'ja': return '%s年%d月%d日' % (y, int(m), int(dd))
    return '%s %d, %s' % (['January','February','March','April','May','June','July','August','September','October','November','December'][int(m)-1], int(dd), y)

PROFILE_SECTION = {}

def page(L):
    t = T[L]; A = '' if L == 'ja' else '../'
    img = lambda n, ext='webp': '%sassets/img/%s.%s' % (A, n, ext)
    def wh(n):
        w, h = SIZES.get(n, (600, 600)); return 'width="%d" height="%d"' % (w, h)
    o = []
    # ---------- head ----------
    url = BASE_URL + ('' if L == 'ja' else 'en/')
    ld = {"@context":"https://schema.org","@type":"Person","name":"RIO UMEZAWA","alternateName":["梅澤リオ","リオ・ウメザワ","DJ RIO"],
          "jobTitle":["Artist","Radio DJ","Narrator"],"birthPlace":"Tsu, Mie, Japan","url":"https://art-rio.net/",
          "sameAs":[u for _, u in SNS]}
    o.append('''<!DOCTYPE html>
<html lang="%(lang)s">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(url)s">
<link rel="alternate" hreflang="ja" href="%(base)s">
<link rel="alternate" hreflang="en" href="%(base)sen/">
<link rel="alternate" hreflang="x-default" href="%(base)s">
<meta property="og:type" content="website">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(url)s">
<meta property="og:image" content="%(base)sassets/img/hero-poster.webp">
<meta property="og:locale" content="%(loc)s">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#161617">
<link rel="icon" href="%(A)sassets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="%(A)sassets/img/hero-poster.webp">
<link rel="stylesheet" href="%(A)sassets/style.css?v=%(cv)s">
<script type="application/ld+json">%(ld)s</script>
</head>
<body>
<a class="skip" href="#main">%(skip)s</a>
''' % dict(lang=L, title=e(t['title']), desc=e(t['desc']), url=url, base=BASE_URL, A=A, cv=ver('assets/style.css'),
           loc='ja_JP' if L == 'ja' else 'en_US', ld=json.dumps(ld, ensure_ascii=False),
           skip='本文へ' if L == 'ja' else 'Skip to content'))
    # ---------- nav ----------
    navlinks = ''.join('<a href="%s">%s</a>' % ('profile/' if i == 'profile' else '#' + i, n) for i, n in t['nav'])
    o.append('''<header class="nav" id="nav">
  <a class="nav__logo" href="#top" aria-label="RIO UMEZAWA"><img src="%(lg)s" alt="RIO UMEZAWA" width="800" height="84"><span class="tag">%(tag)s</span></a>
  <nav class="nav__links" aria-label="%(menu)s">%(links)s</nav>
  <div class="nav__right">
    <a class="lang" href="%(other)s" hreflang="%(ol)s" lang="%(ol)s" data-lang-switch><span class="on">%(this)s</span><span>%(olab)s</span></a>
    <a class="btn btn--solid nav__cta" href="#contact">%(contact)s</a>
    <button class="burger" aria-label="%(menu)s" aria-expanded="false" aria-controls="drawer"><i></i><i></i></button>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
  <nav aria-label="%(menu)s">%(links)s<a href="#contact">%(contact)s</a></nav>
</div>
<main id="main">
''' % dict(lg=img('logo-w', 'png'), tag=t['sample_tag'], menu=t['menu'], links=navlinks, other=t['other'],
           ol='en' if L == 'ja' else 'ja', this=t['this_label'], olab=t['other_label'], contact=t['contact']))
    # ---------- hero ----------
    n0 = NEWS[0]
    o.append('''<section class="hero" id="top">
  <video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="%(poster)s" aria-hidden="true"><source src="%(A)sassets/video/hero.mp4" type="video/mp4"></video>
  <div class="hero__shade"></div>
  <div class="hero__text">
    <p class="kicker">%(kicker)s</p>
    <h1><img src="%(lw)s" alt="RIO UMEZAWA" width="800" height="84"></h1>
    <p class="hero__lead">%(lead)s</p>
    <div class="hero__btns"><a class="btn btn--light" href="#works">%(c1)s</a><a class="btn btn--ghost" href="#contact">%(c2)s</a></div>
  </div>
  <a class="hero__glass glass" href="#news">
    <span class="lbl">%(latest)s</span>
    <time datetime="%(d)s">%(fd)s</time>
    <strong>%(nt)s</strong>
  </a>
</section>
''' % dict(poster=img('hero-poster'), A=A, kicker=t['hero_kicker'], lw=img('logo-w', 'png'), lead=e(t['hero_lead']),
           c1=t['hero_cta1'], c2=t['hero_cta2'], latest=t['latest'], d=n0['date'], fd=fdate(n0['date'], L), nt=e(n0[L])))
    # ---------- two faces (cards that open a floating card with a short introduction) ----------
    i_faces = len(o)
    bio = (BIO_JA if L == 'ja' else BIO_EN).split('\n'); vo = (VOICE_JA if L == 'ja' else VOICE_EN).split('\n')
    atx = [bio[i] for i in ((2, 9, 17, 18) if L == 'ja' else (1, 8, 16, 17))]
    vtx = [vo[i] for i in ((4, 6, 10) if L == 'ja' else (2, 4, 7))]
    def face(kind, im, lbl, h, p, txt, href, go):
        return '''  <article class="face face--%(k)s" data-card data-group="about" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
    <img src="%(im)s" alt="%(h)s RIO UMEZAWA" loading="lazy" %(wh)s>
    <span class="glass face__panel"><span class="lbl">%(lbl)s</span><strong>%(h)s</strong><span class="p">%(p)s</span><span class="go">%(open)s <i>›</i></span></span>
    <div class="card__detail" hidden data-img="%(im)s" data-fit="cover">
      <p class="meta">%(lbl)s</p><h3>%(h)s</h3>%(txt)s
      <p><a class="btn btn--solid" href="%(href)s">%(more)s ›</a> <span class="go-to">%(go)s</span></p>
    </div>
  </article>
''' % dict(k=kind, im=img(im), wh=wh(im), lbl=lbl, h=h, p=e(p), open=t['face_open'], txt=''.join('<p>%s</p>' % e(x) for x in txt), href=href, more=t['face_more'], go=go)
    o.append('<section class="faces wrap" aria-label="About">\n' + face('art', 'portrait-art', 'About Art', t['art_h'], t['art_p'], atx, '#works', t['art_go'])
             + face('voice', 'portrait-bw2', 'About Voice', t['voice_h'], t['voice_p'], vtx, '#voice', t['voice_go']) + '</section>\n')

    def head(i, h, sub, extra=''):
        return '<div class="sec__head"><h2 id="%s-h">%s</h2><p>%s</p>%s</div>' % (i, h, e(sub), extra)

    # ---------- news ----------
    i_news = len(o)
    o.append('<section class="sec sec--l wrap" id="news" aria-labelledby="news-h">' + head('news', t['news_h'], t['news_sub'],
             '<a class="more" href="%s/archives/category/news" target="_blank" rel="noopener" title="%s">%s ↗</a>' % (OLD, t['ext'], t['news_all'])))
    o.append('<div class="grid grid--news">')
    for i, n in enumerate(NEWS[:3]):
        o.append('''<article class="card card--row" data-card data-group="news" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <img src="%(im)s" alt="" loading="lazy" width="800" height="800">
  <div class="row__txt"><time datetime="%(d)s">%(fd)s</time><h3>%(tt)s</h3></div>
  <div class="card__detail" hidden data-img="%(im)s" data-fit="contain">
    <p class="meta">%(cat)s ・ <time datetime="%(d)s">%(fd)s</time></p><h3>%(tt)s</h3>
    <p><a class="btn btn--solid" href="%(u)s" target="_blank" rel="noopener">%(more)s ↗</a></p>
  </div>
</article>''' % dict(im=img(n['img']), tt=e(n[L]), d=n['date'], fd=fdate(n['date'], L), cat=n['cat'], u=n['url'], more=t['news_more']))
    o.append('</div></section>')

    # ---------- works ----------
    tabs = ''.join('<button role="tab" aria-selected="%s" aria-controls="wp-%s" id="wt-%s" data-tab="%s">%s</button>' % ('true' if i == 0 else 'false', c, c, c, n) for i, (c, n, _) in enumerate(WORKS))
    i_works = len(o)
    o.append('<section class="sec sec--r sec--cube wrap" id="works" aria-labelledby="works-h">' + head('works', 'RIO&nbsp;UMEZAWA ' + t['works_h'].replace(' ', '&nbsp;'), t['works_sub'],
             '<div class="tabs" role="tablist" aria-label="%s">%s</div>' % (t['series'], tabs)))
    o.append('<div class="sec__body">')
    for i, (c, cn, items) in enumerate(WORKS):
        o.append('<div class="grid grid--works" role="tabpanel" id="wp-%s" aria-labelledby="wt-%s" data-href="works/%s/" data-count="%d"%s>' % (c, c, c, len(series.ALL[c]), '' if i == 0 else ' hidden'))
        for (f, en, ja, size, mj, me) in items:
            t1, t2 = (ja, en) if L == 'ja' else (en, ja)
            o.append('''<article class="card card--tile" data-card data-group="works-%(c)s" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <div class="tile__img"><img src="%(th)s" alt="%(alt)s" loading="lazy" width="600" height="600"></div>
  <h3>%(t1)s</h3>
  <div class="card__detail" hidden data-img="%(full)s" data-fit="contain">
    <p class="meta">%(cn)s</p><h3>%(t1)s</h3><p class="sub" lang="%(l2)s">%(t2)s</p>
    <dl><dt>%(sz)s</dt><dd>%(size)s</dd><dt>%(md)s</dt><dd>%(med)s</dd></dl>
  </div>
</article>''' % dict(c=c, th=img('w-' + f + '-t'), full=img('w-' + f), alt=e('%s %s (%s)' % (en, ja, cn)), t1=e(t1), t2=e(t2),
                     l2='en' if L == 'ja' else 'ja', cn=cn, sz=t['size'], size=size, md=t['medium'], med=e(mj if L == 'ja' else me)))
        o.append('</div>')
    o.append('</div></section>')
    # page order: Art Works (heading, series buttons, cube), the two About cards, News, hero
    _h, _f, _n, _w = o[i_faces - 1:i_faces], o[i_faces:i_news], o[i_news:i_works], o[i_works:]
    o[i_faces - 1:] = _w + _f + _n + _h

    # ---------- profile (a page of its own: profile/) ----------
    i_prof = len(o)
    o.append('<section class="sec sec--l wrap" id="profile" aria-labelledby="profile-h">' + head('profile', t['profile_h'], t['profile_sub']))
    o.append('<div class="sec__body"><div class="prof"><img class="prof__img" src="%s" alt="RIO UMEZAWA" loading="lazy" %s><p class="prof__lead">%s</p></div><div class="grid grid--mini">' % (img('portrait-bw1'), wh('portrait-bw1'), e(t['profile_lead'])))
    for p in PROFILE_CARDS:
        h, sub, body = p[L]
        o.append('''<article class="card card--mini" data-card data-group="profile" data-layout="text" tabindex="0" role="button" aria-haspopup="dialog">
  <h3>%(h)s</h3><span class="go">%(read)s <i>›</i></span>
  <div class="card__detail" hidden><p class="meta">%(sub)s</p><h3>%(h)s</h3>%(body)s</div>
</article>''' % dict(im=img(p['img']), wh=wh(p['img']), h=e(h), sub=e(sub), read=t['read'], body=paras(body)))
    o.append('</div></div></section>')

    _p = ''.join(o[i_prof:]); del o[i_prof:]
    PROFILE_SECTION[L] = (_p.replace(head('profile', t['profile_h'], t['profile_sub']), '<div class="series__head wrap"><h1 id="profile-h">%s</h1><p class="series__count">%s</p></div>' % (t['profile_h'], e(t['profile_sub'])))
                          .replace('="%sassets/' % A, '="../%sassets/' % A))

    # ---------- exhibition ----------
    o.append('<section class="sec sec--r wrap" id="exhibition" aria-labelledby="exhibition-h">' + head('exhibition', t['ex_h'], t['ex_sub']))
    o.append('<div class="sec__body"><div class="grid grid--4">')
    for x in EX:
        items = x[L + '_items']; n = len(items.strip().split('\n'))
        o.append('''<article class="card card--photo" data-card data-group="ex" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <img src="%(im)s" alt="%(h)s" loading="lazy" %(wh)s>
  <div class="glass card__panel"><h3>%(h)s</h3><span class="go">%(n)d <i>›</i></span></div>
  <div class="card__detail" hidden data-img="%(im)s" data-fit="cover"><p class="meta">Exhibition</p><h3>%(h)s</h3>%(body)s</div>
</article>''' % dict(im=img(x['img']), wh=wh(x['img']), h=e(x[L]), n=n, body=lis(items)))
    o.append('</div>')
    o.append('<h3 class="subh" id="products">%s <span>%s</span></h3><div class="grid grid--prod">' % (t['prod_h'], e(t['prod_sub'])))
    for (f, nj, ne, yj, ye, dj, de) in PRODUCTS:
        nm, yr, ds = (nj, yj, dj) if L == 'ja' else (ne, ye, de)
        o.append('''<article class="card card--tile" data-card data-group="prod" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <div class="tile__img"><img src="%(im)s" alt="%(nm)s" loading="lazy" width="500" height="500"></div>
  <h3>%(nm)s</h3>
  <div class="card__detail" hidden data-img="%(im)s" data-fit="contain"><p class="meta">Products ・ %(yr)s</p><h3>%(nm)s</h3><p>%(ds)s</p></div>
</article>''' % dict(im=img(f), nm=e(nm), yr=yr, ds=e(ds)))
    o.append('</div></div></section>')

    # ---------- voice ----------
    o.append('''<section class="voice" id="voice" aria-labelledby="voice-h">
  <div class="wrap voice__in">
    <div class="voice__head"><h2 id="voice-h">%s</h2><p class="s">%s</p><p>%s</p></div>
    <div class="grid grid--voice">''' % (t['v_h'], e(t['v_sub']), e(t['v_lead'])))
    for i, (vid, tj, te, sj, se, bj, be) in enumerate(VOICE):
        h, s, b = (tj, sj, bj) if L == 'ja' else (te, se, be)
        o.append('''<article class="card card--dark" data-card data-group="voice" data-layout="text" tabindex="0" role="button" aria-haspopup="dialog">
  <h3>%(h)s</h3><p>%(s)s</p><span class="go"><i>›</i></span>
  <div class="card__detail" hidden><p class="meta">Career</p><h3>%(h)s</h3>%(b)s</div>
</article>''' % dict(h=e(h), s=e(s), b=b))
    o.append('</div></div></section>')

    # ---------- therapy ----------
    menu = ''.join('<li><span>%s</span><b>%s</b></li>' % (e(a), e(b)) for a, b in t['th_menu'])
    o.append('''<section class="sec sec--l wrap" id="therapy" aria-labelledby="therapy-h">%(head)s
<div class="sec__body therapy">
  <div class="therapy__text">
    <h3>%(wh)s</h3><p>%(w)s</p>
    <h3>%(hh)s</h3><p>%(h)s</p>
    <article class="card card--line" data-card data-group="therapist" data-layout="text" tabindex="0" role="button" aria-haspopup="dialog">
      <h3>%(who)s</h3><span class="go">%(read)s <i>›</i></span>
      <div class="card__detail" hidden><p class="meta">Art Therapy</p><h3>%(who)s</h3>%(tb)s<ul>%(cert)s</ul></div>
    </article>
  </div>
  <aside class="therapy__info card--raised">
    <h3>%(sh)s</h3><p>%(s)s</p>
    <h3>%(mh)s</h3><ul class="price">%(menu)s</ul>
    <p class="small">%(note)s</p>
    <h3>%(ah)s</h3><p>%(acc)s</p>
    <p class="btns"><a class="btn btn--solid" href="#contact">%(cta)s</a><a class="btn btn--line" href="https://maps.google.com/maps?q=%(q)s" target="_blank" rel="noopener">%(map)s ↗</a></p>
  </aside>
</div></section>
''' % dict(head=head('therapy', t['th_h'], t['th_sub']), wh=e(t['th_what_h']), w=e(t['th_what']), hh=e(t['th_how_h']), h=e(t['th_how']),
           who=e(t['th_who']), read=t['read'], tb=paras(THERAPIST_JA if L == 'ja' else THERAPIST_EN),
           cert=''.join('<li>%s</li>' % e(c) for c in t['th_cert']), sh=t['th_sched_h'], s=e(t['th_sched']), mh=t['th_menu_h'], menu=menu,
           note=e(t['th_note']), ah=t['th_access_h'], acc='<br>'.join(e(a) for a in t['th_access']), cta=t['th_cta'], map=t['th_map'],
           q='%E6%9D%B1%E4%BA%AC%E9%83%BD%E4%B8%96%E7%94%B0%E8%B0%B7%E5%8C%BA%E4%B8%89%E8%BB%92%E8%8C%B6%E5%B1%8B2-34-1'))

    # ---------- contact ----------
    sns = ''.join('<a class="btn btn--line" href="%s" target="_blank" rel="noopener">%s ↗</a>' % (u, n) for n, u in SNS)
    o.append('''<section class="contact" id="contact" aria-labelledby="contact-h">
  <div class="wrap contact__in">
    <div><h2 id="contact-h">%(h)s</h2><p class="s">%(sub)s</p></div>
    <div><p>%(p)s</p>
      <p class="btns"><a class="btn btn--light btn--big" href="%(old)s/contact" target="_blank" rel="noopener">%(btn)s ↗</a></p>
      <p class="small">%(note)s</p>
      <p class="btns sns">%(sns)s</p></div>
  </div>
</section>
</main>
<footer class="foot">
  <div class="wrap foot__in">
    <a href="#top" class="foot__logo"><img src="%(lw)s" alt="RIO UMEZAWA" width="800" height="84" loading="lazy"></a>
    <nav aria-label="footer">%(links)s<a href="#contact">%(contact)s</a></nav>
    <p class="foot__sample">%(sample)s <a href="%(old)s/" target="_blank" rel="noopener">art-rio.net ↗</a></p>
    <div class="foot__bottom"><p>© 2021 Rio Umezawa</p><p class="credit">Website designed by <a href="%(cu)s" target="_blank" rel="noopener"><strong>Silver Fox Production ATL, Inc.</strong></a></p></div>
  </div>
</footer>
''' % dict(h=t['c_h'], sub=e(t['c_sub']), p=e(t['c_p']), old=OLD, btn=t['c_btn'], note=e(t['c_note']), sns=sns, lw=img('logo-w', 'png'),
           links=navlinks, contact=t['contact'], sample=e(t['sample']), cu=t['credit_url']))
    # ---------- modal ----------
    o.append('''<div class="modal" id="modal" hidden role="dialog" aria-modal="true" aria-label="detail">
  <div class="modal__bg" data-close></div>
  <button class="modal__arrow modal__arrow--prev" aria-label="%(prev)s">‹</button>
  <div class="modal__stage"><div class="modal__track"></div></div>
  <button class="modal__arrow modal__arrow--next" aria-label="%(next)s">›</button>
  <p class="modal__count" aria-live="polite"></p>
</div>
<script>window.I18N={close:"%(close)s"}</script>
<script src="%(A)sassets/app.js?v=%(jv)s" defer></script>
</body></html>
''' % dict(prev=t['prev'], next=t['next'], close=t['close'], A=A, jv=ver('assets/app.js')))
    return ''.join(o)

open(ROOT + '/index.html', 'w').write(page('ja'))
open(ROOT + '/en/index.html', 'w').write(page('en'))
open(ROOT + '/assets/favicon.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#111"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>')
open(ROOT + '/.nojekyll', 'w').write('')
open(ROOT + '/robots.txt', 'w').write('User-agent: *\nDisallow: /\n')
series.build_series(ROOT, BASE_URL, ver)
series.build_profile(ROOT, BASE_URL, ver, PROFILE_SECTION)
print('built')
