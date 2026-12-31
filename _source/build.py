# -*- coding: utf-8 -*-
import json, html, os, sys, hashlib, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import *
NEWSALL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'news.json'), encoding='utf-8'))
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

PAGE_SECTION = {'profile': {}, 'voice': {}, 'therapy': {}, 'products': {}, 'news': {}, 'exhibition': {}}      # pages of their own, not sections of the home page

PROFILE_CSS = '<style>\n.pf{padding-bottom:clamp(40px,6vw,80px)}\n.pf__top{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(28px,4.5vw,64px);align-items:center;margin-top:clamp(20px,3vw,34px)}\n.pf__photo{margin:0;width:100%;max-width:400px;justify-self:end}\n.pf__photo img{display:block;width:100%;height:auto;border-radius:var(--r)}\n.pf__body,.pf__voice{text-align:left}\n.pf__lead{font-size:clamp(17px,1.9vw,22px);line-height:1.8;font-weight:500}\n.pf__sec h2{font-size:clamp(22px,2.4vw,30px);font-weight:600;letter-spacing:-.01em;line-height:1.3;margin-bottom:16px}\n.pf__sec p{font-size:clamp(15px,1.5vw,16.5px);line-height:1.95}\n.pf__sec p+p{margin-top:.75em}\n.pf__body .pf__sec{margin-top:clamp(26px,3.6vw,40px);padding-top:clamp(26px,3.6vw,40px);border-top:1px solid var(--line)}\n.pf__art{position:relative;margin-top:clamp(48px,7vw,96px);padding:clamp(40px,6vw,88px) 0;overflow:hidden;background:#fff}\n.pf__bg{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));opacity:.4}\n.pf__bg img{display:block;width:100%;height:100%;min-height:0;object-fit:cover}\n.pf__panel{position:relative;width:min(780px,100% - 48px);margin-inline:auto;background:rgba(255,255,255,.84);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border-radius:var(--r);padding:clamp(24px,4vw,48px);text-align:left}\n.pf__vo{position:relative;overflow:hidden;padding:clamp(48px,7vw,96px) 0;background:#fff}\n.pf__vbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;opacity:.25}\n.pf__vo .wrap{position:relative}\n.pf__cols{columns:2;column-gap:clamp(28px,4.5vw,64px)}\n.pf__cols p{break-inside:avoid}\n.pf__art--top{margin-top:clamp(20px,3vw,34px);padding:clamp(28px,5vw,64px) 0}\n.pf__art--top .pf__top{position:relative;margin-top:0}\n.pf__art--top .pf__panel{width:auto;margin:0}\n@media (max-width:820px){\n  .pf__top{grid-template-columns:1fr}.pf__photo{position:static;max-width:420px;margin-inline:auto}\n  .pf__bg{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr))}.pf__cols{columns:1}\n}\n</style>\n'
VOICE_CSS = '<style>\n.vp{padding:clamp(40px,6vw,80px) 0 clamp(56px,8vw,104px)}\n.vp__hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(24px,4vw,56px);align-items:center}\n.vp__kick{display:flex;align-items:center;gap:12px;font-size:13px;letter-spacing:.22em;color:#a1a1a6}\n.vp__eq{display:inline-flex;align-items:flex-end;gap:3px;height:18px}\n.vp__eq i{width:3px;height:100%;background:#f5f5f7;border-radius:2px;transform-origin:bottom;animation:vpeq 1.1s ease-in-out infinite}\n.vp__eq i:nth-child(2){animation-delay:-.35s}.vp__eq i:nth-child(3){animation-delay:-.7s}.vp__eq i:nth-child(4){animation-delay:-.2s}.vp__eq i:nth-child(5){animation-delay:-.55s}\n@keyframes vpeq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}\n.vp h1{font-size:clamp(64px,11vw,148px);font-weight:600;letter-spacing:-.04em;line-height:.95;margin:10px 0 0}\n.vp__hero .s{font-size:clamp(16px,1.8vw,21px);color:#a1a1a6;margin-top:14px}\n.vp__lead{font-size:15.5px;line-height:1.9;color:#d2d2d7;margin-top:16px;max-width:34em}\n.vp__now{display:flex;align-items:center;gap:14px;margin-top:26px;padding:14px 18px;border:1px solid #3a3a3c;border-radius:var(--r);max-width:34em}\n.vp__live{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:600;letter-spacing:.18em;white-space:nowrap}\n.vp__live::before{content:"";width:8px;height:8px;border-radius:50%;background:#fff;animation:vplive 1.6s ease-in-out infinite}\n@keyframes vplive{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(255,255,255,.55)}60%{opacity:.5;box-shadow:0 0 0 7px rgba(255,255,255,0)}}\n.vp__now span:last-child{font-size:13.5px;line-height:1.6;color:#d2d2d7}.vp__now b{color:#fff;font-weight:600}.vp__now small{display:block;font-size:12px;color:#a1a1a6}\n.vp__photo{border-radius:calc(var(--r) + 6px);overflow:hidden;aspect-ratio:5/4;background:#1d1d1f}\n.vp__photo img{width:100%;height:100%;object-fit:cover;object-position:35% 30%;filter:grayscale(1) contrast(1.05)}\n.vp__quote{margin:clamp(48px,7vw,96px) auto 0;max-width:900px;text-align:center}\n.vp__quote p{font-size:clamp(22px,3.3vw,40px);font-weight:600;line-height:1.5;letter-spacing:-.01em}\n.vp__quote cite{display:block;margin-top:16px;font-style:normal;font-size:13.5px;color:#a1a1a6}\n.vp__steps{list-style:none;padding:0;margin:clamp(40px,6vw,72px) 0 0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;border-top:1px solid #3a3a3c}\n.vp__steps li{position:relative;padding:22px 18px 0 0}\n.vp__steps li::before{content:"";position:absolute;left:0;top:-4px;width:7px;height:7px;border-radius:50%;background:#f5f5f7}\n.vp__steps b{display:block;font-size:clamp(18px,2vw,24px);font-weight:600;letter-spacing:-.01em}\n.vp__steps span{display:block;margin-top:8px;font-size:13px;line-height:1.75;color:#a1a1a6}\n.vp__sec{margin-top:clamp(56px,8vw,104px);text-align:center}\n.vp__sec h2{font-size:clamp(28px,3.6vw,44px);font-weight:600;letter-spacing:-.02em;line-height:1.1}\n.vp__sec .s{font-size:14px;color:#a1a1a6;margin-top:8px}\n.vp__marq{margin-top:26px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}\n.vp__track{display:flex;width:max-content;animation:vpmarq 70s linear infinite}\n.vp__track--rev{animation-direction:reverse;animation-duration:95s}\n.vp__track span{flex:none;padding:8px 0;font-size:clamp(20px,2.6vw,34px);font-weight:600;letter-spacing:-.01em;white-space:nowrap}\n.vp__track span::after{content:"/";margin:0 .7em;color:#48484a;font-weight:300}\n.vp__track--rev span{color:#8e8e93;font-weight:500}\n@keyframes vpmarq{to{transform:translateX(-50%)}}\n.vp .grid--voice{margin-top:26px;text-align:left}\n.vp__news{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:26px;text-align:left}\n.vp__n{display:grid;grid-template-columns:132px minmax(0,1fr);gap:16px;align-items:center;padding:14px;border:1px solid #3a3a3c;border-radius:var(--r)}\n.vp__n img{display:block;width:132px;height:132px;object-fit:cover;border-radius:calc(var(--r) - 4px);background:#1d1d1f}\n.vp__n .d{font-size:12px;color:#a1a1a6;letter-spacing:.04em}\n.vp__n h3{font-size:16px;font-weight:600;line-height:1.45;margin-top:4px}\n.vp__n .n{font-size:13px;color:#d2d2d7;line-height:1.6;margin-top:4px}\n.vp__lk{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}\n.vp__lk a{display:inline-flex;align-items:center;min-height:34px;padding:0 14px;border:1px solid #636366;border-radius:999px;font-size:12.5px;color:#f5f5f7;text-decoration:none}\n.vp__lk a:first-child{background:#f5f5f7;color:#000;border-color:#f5f5f7}\n.vp__lk a:hover{border-color:#f5f5f7}\n.vt{margin-top:26px;text-align:left}\n.vt input{position:absolute;opacity:0;pointer-events:none}\n.vt__tabs{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 12px;scrollbar-width:none;-webkit-overflow-scrolling:touch}\n.vt__tabs::-webkit-scrollbar{display:none}\n.vt__tabs label{flex:none;display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 16px;border:1px solid #424245;border-radius:999px;font-size:13.5px;color:#d2d2d7;cursor:pointer;white-space:nowrap;user-select:none}\n.vt__tabs label small{font-size:11px;color:#8e8e93}\n.vt__tabs label:hover{border-color:#f5f5f7}\n.vt__p{display:none;border:1px solid #3a3a3c;border-radius:var(--r);padding:clamp(18px,2.6vw,30px);max-height:min(62vh,560px);overflow:auto;overscroll-behavior:contain}\n.vt__p h3{font-size:12px;font-weight:600;letter-spacing:.16em;color:#a1a1a6;margin:0 0 14px}\n.vt__p h4{font-size:13px;font-weight:600;color:#fff;margin:18px 0 8px;padding-top:14px;border-top:1px solid #2c2c2e}\n.vt__p h4:first-of-type{margin-top:0;padding-top:0;border-top:0}\n.vt__p ul{list-style:none;margin:0;padding:0;columns:2;column-gap:clamp(24px,4vw,48px)}\n.vt__p li{break-inside:avoid;font-size:13px;line-height:1.7;color:#d2d2d7;padding:5px 0 5px 14px;position:relative}\n.vt__p li::before{content:"";position:absolute;left:0;top:14px;width:4px;height:4px;border-radius:50%;background:#636366}\n.vt__p p{font-size:13px;line-height:1.9;color:#d2d2d7}\n.vt__p a{color:#fff;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}\n#vt-now:checked~.vt__tabs label[for="vt-now"],#vt-radio:checked~.vt__tabs label[for="vt-radio"],#vt-tv:checked~.vt__tabs label[for="vt-tv"],#vt-narration:checked~.vt__tabs label[for="vt-narration"],#vt-mc:checked~.vt__tabs label[for="vt-mc"],#vt-interview:checked~.vt__tabs label[for="vt-interview"],#vt-teach:checked~.vt__tabs label[for="vt-teach"]{background:#f5f5f7;color:#000;border-color:#f5f5f7}\n#vt-now:checked~.vt__tabs label[for="vt-now"] small,#vt-radio:checked~.vt__tabs label[for="vt-radio"] small,#vt-tv:checked~.vt__tabs label[for="vt-tv"] small,#vt-narration:checked~.vt__tabs label[for="vt-narration"] small,#vt-mc:checked~.vt__tabs label[for="vt-mc"] small,#vt-interview:checked~.vt__tabs label[for="vt-interview"] small,#vt-teach:checked~.vt__tabs label[for="vt-teach"] small{color:#48484a}\n#vt-now:focus-visible~.vt__tabs label[for="vt-now"],#vt-radio:focus-visible~.vt__tabs label[for="vt-radio"],#vt-tv:focus-visible~.vt__tabs label[for="vt-tv"],#vt-narration:focus-visible~.vt__tabs label[for="vt-narration"],#vt-mc:focus-visible~.vt__tabs label[for="vt-mc"],#vt-interview:focus-visible~.vt__tabs label[for="vt-interview"],#vt-teach:focus-visible~.vt__tabs label[for="vt-teach"]{outline:2px solid #fff;outline-offset:2px}\n#vt-now:checked~#vp-now,#vt-radio:checked~#vp-radio,#vt-tv:checked~#vp-tv,#vt-narration:checked~#vp-narration,#vt-mc:checked~#vp-mc,#vt-interview:checked~#vp-interview,#vt-teach:checked~#vp-teach{display:block}\n@media (max-width:860px){.vp__news{grid-template-columns:1fr}.vp__n{grid-template-columns:96px minmax(0,1fr)}.vp__n img{width:96px;height:96px}.vt__p ul{columns:1}.vt__p{max-height:none}}\n@media (max-width:860px){\n  .vp__hero{grid-template-columns:1fr}.vp__photo{order:-1;aspect-ratio:16/10}\n  .vp__steps{grid-template-columns:1fr;border-top:0;border-left:1px solid #3a3a3c;margin-left:4px}\n  .vp__steps li{padding:0 0 22px 20px}.vp__steps li::before{left:-4px;top:8px}\n  .vp__now{flex-direction:column;align-items:flex-start;gap:8px}\n}\n@media (prefers-reduced-motion:reduce){.vp__eq i,.vp__live::before,.vp__track{animation:none}.vp__track{flex-wrap:wrap;width:auto;justify-content:center}.vp__track [aria-hidden]{display:none}}\n.vp__photo--color img{filter:none;object-position:50% 30%}\n</style>\n'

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
<link rel="icon" href="%(A)sassets/site-icon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="%(A)sassets/site-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="%(A)sassets/style.css?v=%(cv)s">
<script type="application/ld+json">%(ld)s</script>
</head>
<body>
<a class="skip" href="#main">%(skip)s</a>
''' % dict(lang=L, title=e(t['title']), desc=e(t['desc']), url=url, base=BASE_URL, A=A, cv=ver('assets/style.css'),
           loc='ja_JP' if L == 'ja' else 'en_US', ld=json.dumps(ld, ensure_ascii=False),
           skip='本文へ' if L == 'ja' else 'Skip to content'))
    # ---------- nav ----------
    navlinks = ''.join('<a href="%s">%s</a>' % ((i + '/') if i in PAGE_SECTION else ('works/acrylics/' if i == 'works' else '#' + i), n) for i, n in t['nav'])   # Art Works opens the Acrylics page (Revision 29)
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
    # ---------- two faces (links: the artist card opens the profile page, the DJ RIO card opens the voice page) ----------
    i_faces = len(o)
    def face(kind, im, lbl, h, p, href):
        return ('  <a class="face face--%s" href="%s">\n    <img src="%s" alt="%s RIO UMEZAWA" loading="lazy" %s>\n'
                '    <span class="glass face__panel"><span class="lbl">%s</span><strong>%s</strong><span class="p">%s</span><span class="go">%s <i>›</i></span></span>\n  </a>\n'
                % (kind, href, img(im), h, wh(im), lbl, h, e(p), t['face_open']))
    o.append('<section class="faces wrap" aria-label="About">\n' + face('art', 'rio-painter-card', 'About Art', t['art_h'], t['art_p'], 'profile/')
             + face('voice', 'rio-voice-card', 'About Voice', t['voice_h'], t['voice_p'], 'voice/') + '</section>\n')

    def head(i, h, sub, extra=''):
        return '<div class="sec__head"><h2 id="%s-h">%s</h2><p>%s</p>%s</div>' % (i, h, e(sub), extra)

    # ---------- news ----------
    # every post of the old site's news (_source/news.json, 57 posts) is a card; the whole article opens in the card (Revision 27)
    def news_card(p, pre=''):
        tt = e(p['title'] if L == 'ja' else NEWS_EN[p['id']]); im0 = p['imgs'][0]
        body = ('<p class="small">%s</p>' % t['news_ja'] if L == 'en' else '') + '<div class="nwb">%s</div>' % p['html']
        if len(p['imgs']) > 1:
            body += '<div class="nwi">%s</div>' % ''.join('<img src="%s%s" alt="" loading="lazy" width="%d" height="%d" draggable="false">' % (pre, img(n[:-5]), w, h) for n, w, h in p['imgs'][1:])
        if p['more']: body += '<p class="small">%s</p>' % (t['news_rest'] % p['more'])
        return '''<article class="card card--row" id="n%(id)s" data-card data-group="news" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <img src="%(th)s" alt="" loading="lazy" width="%(tw)d" height="%(thh)d">
  <div class="row__txt"><time datetime="%(d)s">%(fd)s</time><h3>%(tt)s</h3></div>
  <div class="card__detail" hidden data-img="%(im)s" data-fit="contain">
    <p class="meta">%(cat)s ・ <time datetime="%(d)s">%(fd)s</time></p><h3>%(tt)s</h3>%(body)s
  </div>
</article>''' % dict(id=p['id'], th=pre + img(p['thumb'][0][:-5]), tw=p['thumb'][1], thh=p['thumb'][2], im=pre + img(im0[0][:-5]), tt=tt, d=p['date'], fd=fdate(p['date'], L),
                        cat=' / '.join(c for c in p['cats'] if c != 'News') or 'News', body=body)
    NEWS_CSS = '<style>.slide__body .nwb p{line-height:1.85;word-break:break-word}.slide__body .nwb a{text-decoration:underline;text-underline-offset:3px}.slide__body .nwi{display:grid;gap:10px;margin-top:18px}.slide__body .nwi img{display:block;width:100%;height:auto;border-radius:10px;background:#f1f1f2}</style>'
    i_news = len(o)
    # on the home page the news is a small strip under the works: one line per item (Revision 30)
    NEWS_TOP_CSS = '<style>#news{padding-top:clamp(26px,4vw,46px)}#news .sec__head{display:flex;align-items:baseline;justify-content:center;gap:14px;margin-bottom:12px}#news .sec__head h2{font-size:18px;font-weight:600;letter-spacing:0;line-height:1.2}#news .sec__head p{display:none}#news .sec__head .more{font-size:12.5px;margin:0}#news .grid--news{max-width:860px;gap:8px}#news .card--row{grid-template-columns:34px minmax(0,1fr);gap:10px;padding:6px 10px 6px 6px;border-radius:12px}#news .card--row>img{width:34px;height:34px;border-radius:7px}#news .card--row time{display:block;font-size:10.5px;line-height:1.2}#news .card--row h3{font-size:12px;line-height:1.35;-webkit-line-clamp:1}@media (max-width:700px){#works .tabs{display:none}}</style>'   # phones: no series buttons above the cube (Revision 33)
    o.append('<section class="sec sec--l wrap" id="news" aria-labelledby="news-h">' + NEWS_CSS + NEWS_TOP_CSS + head('news', t['news_h'], t['news_sub'],
             '<a class="more" href="news/">%s ›</a>' % t['news_all']))
    o.append('<div class="grid grid--news">')
    for p in NEWSALL[:3]:
        o.append(news_card(p))
    o.append('</div></section>')
    # News page: one wide card per row (Revision 31)
    NEWS_PAGE_CSS = '<style>#news .grid--news{grid-template-columns:minmax(0,1fr);max-width:880px;gap:10px}#news .card--row{grid-template-columns:76px minmax(0,1fr);gap:18px;padding:10px 18px 10px 10px;height:98px}#news .card--row>img{width:76px;height:76px}#news .card--row time{display:block;font-size:12px;margin-bottom:2px}#news .card--row h3{font-size:15px;line-height:1.45}@media (max-width:600px){#news .card--row{grid-template-columns:60px minmax(0,1fr);gap:12px;padding:8px 12px 8px 8px;height:80px}#news .card--row>img{width:60px;height:60px}#news .card--row h3{font-size:13.5px}}</style>'
    PAGE_SECTION['news'][L] = ('<section class="wrap" id="news" aria-labelledby="news-h">' + NEWS_CSS + NEWS_PAGE_CSS
        + '<div class="series__head"><h1 id="news-h">%s</h1><p class="series__count">%s</p><p class="small" style="margin-top:6px">%s</p></div>' % (t['news_h'], e(t['news_page_sub']), e(t['news_tap']))
        + '<div class="grid grid--news" style="margin-top:clamp(22px,3.4vw,38px)">' + ''.join(news_card(p, '../') for p in NEWSALL) + '</div></section>'
        + "<script>(function(){function go(){var c=document.getElementById(location.hash.slice(1));if(c&&c.hasAttribute('data-card')){c.scrollIntoView({block:'center'});setTimeout(function(){c.click()},400)}}window.addEventListener('hashchange',go);if(location.hash.length>1){if(document.readyState==='complete')go();else window.addEventListener('load',go)}})();</script>")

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
    # page order: Art Works (heading, series buttons, cube), the two About cards, News. The hero is left out (Revision 17).
    _h, _f, _n, _w = o[i_faces - 1:i_faces], o[i_faces:i_news], o[i_news:i_works], o[i_works:]
    _w[0] = _w[0].replace('<h2 id="works-h">', '<h1 id="works-h">', 1).replace('</h2>', '</h1>', 1)
    o[i_faces - 1:] = _w + _f + _n

    # ---------- profile (a page of its own: profile/) ----------
    # new portrait beside the text, the biography on the full width, artworks behind "Path as an artist" at 40 percent (Revision 24)
    _c = [p[L] for p in PROFILE_CARDS]      # biography, path as an artist, path in voice work
    _bgk = [series.ALL[s][i]['thumb'] for s, i in (('acrylics', 0), ('miniature', 0), ('abstract', 0), ('wooden-board', 0), ('grid', 0), ('acrylics', 5), ('etching-lithograph', 0), ('miniature', 3))]
    _p = '<section class="pf" id="profile" aria-labelledby="profile-h">\n' + PROFILE_CSS + '''<div class="series__head wrap"><h1 id="profile-h">%(h)s</h1><p class="series__count">%(sub)s</p></div>
<div class="pf__art pf__art--top"><div class="pf__bg" aria-hidden="true">%(bg0)s</div><div class="wrap pf__top">
  <figure class="pf__photo"><img src="%(im)s" alt="RIO UMEZAWA" %(wh)s></figure>
  <div class="pf__body pf__panel"><p class="pf__lead">%(lead)s</p></div>
</div></div>
<div class="pf__art"><div class="pf__bg" aria-hidden="true">%(bg)s</div><section class="pf__sec pf__panel"><h2>%(h1)s</h2>%(b1)s</section></div>
</section>''' % dict(h=t['profile_h'], sub=e(t['profile_sub']), im=img('rio-painter'), wh='width="1000" height="1500"', lead=e(t['profile_lead']),
                 h1=e(_c[1][0]), b1=paras(_c[1][2]),
                 bg0=''.join('<img src="%s" alt="" width="600" height="600">' % img(series.ALL[s][i]['thumb']) for s, i in (('abstract', 1), ('acrylics', 1), ('grid', 3), ('miniature', 1), ('acrylics', 3), ('wooden-board', 3), ('miniature', 4), ('etching-lithograph', 1))),
                 bg=''.join('<img src="%s" alt="" loading="lazy" width="600" height="600">' % img(k) for k in _bgk))
    PAGE_SECTION['profile'][L] = _p.replace('="%sassets/' % A, '="../%sassets/' % A)

    # ---------- exhibition ----------
    # a page of its own: exhibition/ (Revision 28); the four type cards open the pages exhibition/<type>/
    i_ex = len(o)
    o.append('<section class="exb" id="exhibition" aria-labelledby="exhibition-h"><div class="series__head wrap"><h1 id="exhibition-h">%s</h1><p class="series__count">%s</p></div>' % (t['ex_h'], e(t['ex_sub'])))
    # her own solo show (Wacoal x RIO UMEZAWA, Feb 2022), faint behind two large cards a row
    o.append('<div class="exb__stage"><img class="exb__bg" src="%s" alt="" aria-hidden="true" width="1000" height="1000"><div class="wrap"><div class="grid grid--4 grid--ex">' % img('nw32760-0'))
    for x in EX:
        items = x[L + '_items']; rows = items.strip().split('\n'); n = len(rows)
        # the card floats up with the four most recent entries; "continue reading" opens the page of that type (Revision 22)
        o.append('''<article class="card card--photo" data-card data-group="ex" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <img src="%(im)s" alt="%(h)s" loading="lazy" %(wh)s>
  <div class="glass card__panel"><h3>%(h)s</h3><span class="go">%(n)d <i>›</i></span></div>
  <div class="card__detail" hidden data-img="%(im)s" data-fit="cover"><p class="meta">Exhibition</p><h3>%(h)s</h3>%(body)s<p class="ex__more" style="position:sticky;bottom:-30px;background:#fff;margin:0;padding:10px 0 30px"><a class="btn btn--solid" href="exhibition/%(id)s/">%(more)s ›</a></p></div>
</article>''' % dict(id=x['id'], im=img(x['img']), wh=wh(x['img']), h=e(x[L]), n=n, body=lis('\n'.join(rows[:4])), more=t['ex_more']))
    o.append('</div></div></div></section>')
    _e = ''.join(o[i_ex:]); del o[i_ex:]
    PAGE_SECTION['exhibition'][L] = _e.replace('href="exhibition/', 'href="').replace('="%sassets/' % A, '="../%sassets/' % A)

    # ---------- products (a page of its own: products/) ----------
    _pr = ['<section class="wrap" id="products" aria-labelledby="products-h"><div class="series__head"><h1 id="products-h">%s</h1><p class="series__count">%s</p></div>'
           '<div class="grid grid--prod" style="grid-template-columns:repeat(auto-fill,minmax(min(190px,44%%),1fr));gap:18px 14px;max-width:1040px;margin:clamp(22px,3.4vw,38px) auto 0">' % (t['prod_h'], e(t['prod_sub']))]
    for (f, nj, ne, yj, ye, dj, de) in PRODUCTS:
        nm, yr, ds = (nj, yj, dj) if L == 'ja' else (ne, ye, de)
        _pr.append('''<article class="card card--tile" data-card data-group="prod" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog">
  <div class="tile__img"><img src="%(im)s" alt="%(nm)s" loading="lazy" width="500" height="500"></div>
  <h3 style="font-size:13px">%(nm)s</h3>
  <div class="card__detail" hidden data-img="%(im)s" data-fit="contain"><p class="meta">Products ・ %(yr)s</p><h3>%(nm)s</h3><p>%(ds)s</p></div>
</article>''' % dict(im=img(f), nm=e(nm), yr=yr, ds=e(ds)))
    _pr.append('</div></section>')
    PAGE_SECTION['products'][L] = ''.join(_pr).replace('="%sassets/' % A, '="../%sassets/' % A)

    # ---------- voice (a page of its own: voice/) ----------
    i_voice = len(o)
    vp = VOICE_PAGE[L]; _iv = [x for x in VOICE if x[0] == 'interview'][0][5 if L == 'ja' else 6]
    _rows = [[n.strip() for n in re.split('、' if L == 'ja' else ', ', p) if n.strip()] for p in re.findall(r'<p>(.*?)</p>', _iv)[:2]]
    def _track(names, rev):
        row = ''.join('<span>%s</span>' % n for n in names)
        return '<div class="vp__marq"><div class="vp__track%s">%s%s</div></div>' % (' vp__track--rev' if rev else '', row, row.replace('<span>', '<span aria-hidden="true">'))
    o.append('<section class="voice vp" id="voice" aria-labelledby="voice-h">\n' + VOICE_CSS + '''<div class="wrap">
  <div class="vp__hero">
    <div class="vp__copy">
      <p class="vp__kick"><span class="vp__eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>DJ RIO</p>
      <h2 id="voice-h">%(h)s</h2>
      <p class="s">%(sub)s</p>
      <p class="vp__lead">%(lead)s</p>
      <p class="vp__now"><span class="vp__live">%(live)s</span><span><b>%(station)s</b> %(prog)s<small>%(cast)s</small></span></p>
    </div>
    <div class="vp__photo vp__photo--color"><img src="%(im)s" alt="DJ RIO" %(wh)s></div>
  </div>
  <blockquote class="vp__quote"><p>%(q1)s%(quote)s%(q2)s</p><cite>%(by)s</cite></blockquote>
  <ol class="vp__steps">%(steps)s</ol>
</div>
<div class="wrap vp__sec"><h2>%(hh)s</h2><div style="max-width:720px;margin:24px auto 0;text-align:left;line-height:2.1">%(hist)s</div></div>
<div class="wrap vp__sec"><h2>%(nh)s</h2><p class="s">%(nsub)s</p><div class="vp__news">%(news)s</div></div>
<div class="vp__sec"><h2>%(ih)s</h2><p class="s">%(isub)s</p>%(t1)s%(t2)s</div>
<div class="wrap vp__sec"><h2>%(ch)s</h2><p class="s">%(csub)s</p>
    <div class="vt">''' % dict(nh=vp['news_h'], nsub=e(vp['news_sub']), news=''.join(
                     '<article class="vp__n"><img src="%s" alt="" width="600" height="600" loading="lazy"><div><p class="d">%s</p><h3>%s</h3><p class="n">%s</p><p class="vp__lk">%s</p></div></article>' % (
                         img(n['img']), n[L][0], e(n[L][1]), e(n[L][2]), ''.join(('<a href="../news/#n%s">%s</a>' % (u[5:], e(lb))) if u.startswith('news:') else ('<a href="%s" target="_blank" rel="noopener">%s</a>' % (u, e(lb))) for lb, u in n[L][3])) for n in VOICE_NEWS),
                 hh=e(PROFILE_CARDS[2][L][0]), hist=paras('\n'.join(PROFILE_CARDS[2][L][2].split('\n')[4 if L == 'ja' else 2:])),
                 h=t['v_h'], sub=e(t['v_sub']), lead=e(t['v_lead']), live=vp['live'], station=vp['station'], prog=e(vp['prog']), cast=e(vp['cast']),
                 im=img('rio-voice-close'), wh='width="1200" height="960"', q1='「' if L == 'ja' else '“', q2='」' if L == 'ja' else '”', quote=e(vp['quote']), by=e(vp['by']),
                 steps=''.join('<li><b>%s</b><span>%s</span></li>' % (e(y), e(s)) for y, s in vp['steps']),
                 ih=vp['int_h'], isub=e(vp['int_sub']), t1=_track(_rows[0], False), t2=_track(_rows[1], True), ch=vp['car_h'], csub=e(vp['car_sub'])))
    # the credits as tabs (radio inputs, no script): one tab per category, the panel scrolls inside itself (Revision 25)
    _vt = [((tj, bj) if L == 'ja' else (te, be)) + (vid,) for vid, tj, te, sj, se, bj, be in VOICE]
    o.append(''.join('<input type="radio" name="vt" id="vt-%s"%s>' % (vid, ' checked' if i == 0 else '') for i, (h, b, vid) in enumerate(_vt)))
    o.append('<div class="vt__tabs">' + ''.join('<label for="vt-%s">%s<small>%d</small></label>' % (vid, e(h), b.count('<li>') + sum(len(re.split('、' if L == 'ja' else ', ', x)) for x in re.findall(r'<p>(.*?)</p>', b))) for h, b, vid in _vt) + '</div>')
    o.append(''.join('<div class="vt__p" id="vp-%s"><h3>%s</h3>%s</div>' % (vid, e(h), b) for h, b, vid in _vt))
    o.append('</div></div></section>')

    _v = ''.join(o[i_voice:]); del o[i_voice:]
    PAGE_SECTION['voice'][L] = (_v.replace('<h2 id="voice-h">', '<h1 id="voice-h">', 1).replace('</h2>', '</h1>', 1)
                                .replace('="%sassets/' % A, '="../%sassets/' % A))

    # ---------- therapy (a page of its own: therapy/) ----------
    menu = ''.join('<li><span>%s</span><b>%s</b></li>' % (e(a), e(b)) for a, b in t['th_menu'])
    _th = ('''<section class="sec sec--l wrap" id="therapy" aria-labelledby="therapy-h" style="padding-top:0">%(head)s
<div class="sec__body th">
  <div class="th__text">
    <div><h3>%(wh)s</h3><p>%(w)s</p></div>
    <div><h3>%(hh)s</h3><p>%(h)s</p></div>
  </div>
  <div class="th__box" style="margin-top:clamp(20px,3vw,30px)">
    <h3>%(who)s</h3>%(tb)s<ul style="margin:10px 0 0;padding-left:1.2em;font-size:13.5px;line-height:1.8">%(cert)s</ul>
  </div>
  <div class="th__boxes">
    <div class="th__box"><h3>%(sh)s</h3><p>%(s)s</p></div>
    <div class="th__box"><h3>%(mh)s</h3><ul class="price">%(menu)s</ul></div>
    <div class="th__box"><h3>%(ah)s</h3><p>%(acc)s</p></div>
  </div>
  <p class="small th__note">%(note)s</p>
  <p class="btns th__btns"><a class="btn btn--solid" href="#contact">%(cta)s</a><a class="btn btn--line" href="https://maps.google.com/maps?q=%(q)s" target="_blank" rel="noopener">%(map)s ↗</a></p>
</div></section>
''' % dict(head=head('therapy', t['th_h'], t['th_sub']), wh=e(t['th_what_h']), w=e(t['th_what']), hh=e(t['th_how_h']), h=e(t['th_how']),
           who=e(t['th_who']), read=t['read'], tb=paras(THERAPIST_JA if L == 'ja' else THERAPIST_EN),
           cert=''.join('<li>%s</li>' % e(c) for c in t['th_cert']), sh=t['th_sched_h'], s=e(t['th_sched']), mh=t['th_menu_h'], menu=menu,
           note=e(t['th_note']), ah=t['th_access_h'], acc='<br>'.join(e(a) for a in t['th_access']), cta=t['th_cta'], map=t['th_map'],
           q='%E6%9D%B1%E4%BA%AC%E9%83%BD%E4%B8%96%E7%94%B0%E8%B0%B7%E5%8C%BA%E4%B8%89%E8%BB%92%E8%8C%B6%E5%B1%8B2-34-1'))
    PAGE_SECTION['therapy'][L] = (_th.replace(head('therapy', t['th_h'], t['th_sub']), '<div class="series__head" style="margin-bottom:clamp(20px,3vw,34px)"><h1 id="therapy-h">%s</h1><p class="series__count">%s</p></div>' % (t['th_h'], e(t['th_sub'])))
                                  .replace('href="#contact"', 'href="../#contact"'))
    # the meditation photo behind the Art Therapy page at 25 percent (Revision 26); the whole photo stays on screen while scrolling (Revision 48)
    PAGE_SECTION['therapy'][L] = ('<div class="thbg"><div class="thbg__layer" aria-hidden="true"><div class="thbg__view"><img src="%s" alt="" width="1600" height="1066"></div></div><div class="thbg__body">%s</div></div>'
                                  % (img('therapy-bg'), PAGE_SECTION['therapy'][L])).replace('="%sassets/' % A, '="../%sassets/' % A)

    # ---------- contact ----------
    # small round icons instead of text buttons (Revision 34)
    SNS_ICON = {'Instagram': '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>',
                'X': '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.19L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43z"/></svg>',
                'Facebook': '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.6 21v-7.9h2.65l.4-3.08H13.6V8.05c0-.89.25-1.5 1.53-1.5h1.63V3.8c-.28-.04-1.25-.12-2.38-.12-2.35 0-3.96 1.44-3.96 4.07v2.27H7.75v3.08h2.67V21h3.18z"/></svg>'}
    sns = ('<style>.sns{gap:10px}.sns a{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid var(--ink3);color:var(--ink);transition:background .2s,color .2s}.sns a:hover,.sns a:focus-visible{background:var(--ink);color:#fff}</style>'
           + ''.join('<a href="%s" target="_blank" rel="noopener" aria-label="%s" title="%s">%s</a>' % (u, n, n, SNS_ICON[n]) for n, u in SNS))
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
    <div class="foot__bottom"><p>© <span id="yr">2026</span> Rio Umezawa<script>document.getElementById("yr").textContent=Math.max(2026,new Date().getFullYear())</script></p><p class="credit">Website designed by <a href="%(cu)s" target="_blank" rel="noopener"><strong>Silver Fox Production ATL, Inc.</strong></a></p></div>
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
series.build_pages(ROOT, BASE_URL, ver, PAGE_SECTION)
series.build_ex(ROOT, BASE_URL, ver)
print('built')

# Revision 32: the Acrylics page (where the Art Works menu button leads) shows a cover of all works spelling ART WORKS when the visitor pressed that button
for _f in ('works/acrylics/index.html', 'en/works/acrylics/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    _j = "<script>try{if(sessionStorage.getItem('awCover')){sessionStorage.removeItem('awCover');var h=document.documentElement;h.classList.remove('cover-done');h.setAttribute('data-cover','aw')}}catch(e){}</script>\n</head>"
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', _j))

# Revision 44: the Profile menu button opens the profile page behind a cover in which her drawing "Aphrodite" draws itself
for _f in ('profile/index.html', 'en/profile/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    _j = "<script>try{if(sessionStorage.getItem('pfCover')){sessionStorage.removeItem('pfCover');var h=document.documentElement;h.classList.remove('cover-done');h.setAttribute('data-cover','pf')}}catch(e){}</script>\n</head>"
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', _j))

# Revision 45: the Exhibition menu button opens the page behind a cover in which all the works are hung on a museum wall
for _f in ('exhibition/index.html', 'en/exhibition/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    _j = "<script>try{if(sessionStorage.getItem('exCover')){sessionStorage.removeItem('exCover');var h=document.documentElement;h.classList.remove('cover-done');h.setAttribute('data-cover','ex')}}catch(e){}</script>\n</head>"
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', _j))

# Revision 46: any link to the products page opens it behind a cover in which the goods float down on white
for _f in ('products/index.html', 'en/products/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    _j = "<script>try{if(sessionStorage.getItem('prCover')){sessionStorage.removeItem('prCover');var h=document.documentElement;h.classList.remove('cover-done');h.setAttribute('data-cover','pr')}}catch(e){}</script>\n</head>"
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', _j))

# Revision 47: any link to the art therapy page opens it behind a cover in which its photograph opens from the middle
for _f in ('therapy/index.html', 'en/therapy/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    _j = "<script>try{if(sessionStorage.getItem('thCover')){sessionStorage.removeItem('thCover');var h=document.documentElement;h.classList.remove('cover-done');h.setAttribute('data-cover','th')}}catch(e){}</script>\n</head>"
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', _j))

# Revision 48: any link to the voice page opens it behind the ON AIR cover
for _f in ('voice/index.html', 'en/voice/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    _j = "<script>try{if(sessionStorage.getItem('voCover')){sessionStorage.removeItem('voCover');var h=document.documentElement;h.classList.remove('cover-done');h.setAttribute('data-cover','vo')}}catch(e){}</script>\n</head>"
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', _j))

# Revision 43: which opening cover the home page shows. 'grid' = GRID works, once a day per visitor (current, Revision 49).
# The first cover (works gathering like ants into RIO) is kept in assets/app.js: set 'ants' to bring it back, or 'alternate' to take turns.
HOME_COVER = 'grid'
_JS = {'grid': "var h=document.documentElement;try{var k='rioHomeCover',d=new Date(),t=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(localStorage.getItem(k)===t)h.classList.add('cover-done');else{localStorage.setItem(k,t);h.setAttribute('data-cover','grid')}}catch(e){h.setAttribute('data-cover','grid')}",
       'ants': "",
       'alternate': "try{var k='rioCover',n=localStorage.getItem(k)==='grid'?'ants':'grid';localStorage.setItem(k,n);if(n==='grid')document.documentElement.setAttribute('data-cover','grid')}catch(e){}"}
for _f in ('index.html', 'en/index.html'):
    _p = os.path.join(ROOT, _f); _s = open(_p, encoding='utf-8').read()
    assert _s.count('</head>') == 1
    open(_p, 'w', encoding='utf-8').write(_s.replace('</head>', '<script>' + _JS[HOME_COVER] + '</script>\n</head>'))
