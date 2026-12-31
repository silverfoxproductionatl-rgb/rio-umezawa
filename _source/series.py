# -*- coding: utf-8 -*-
# One page per series (JP: works/<slug>/, EN: en/works/<slug>/) with every work as a card. Imported at the end of build.py.
import json, html, os
from data import T, WORKS, OLD, SNS, EX
e = html.escape
HERE = os.path.dirname(os.path.abspath(__file__))
ALL = json.load(open(os.path.join(HERE, 'works_all.json')))
SP = json.load(open(os.path.join(HERE, 'sprites.json')))
NAMES = [(c, n) for c, n, _ in WORKS]
TX = {
 'ja': dict(count='全%d点', back='Art Works に戻る', hint='作品をタップで拡大。左右にスワイプで次へ、下にスワイプで閉じます。',
            desc='画家 RIO UMEZAWA(梅澤リオ)の「%s」シリーズ全%d点。作品をタップすると、タイトル、サイズ、素材・技法をご覧いただけます。',
            ask='作品についてのお問い合わせ', series='シリーズ', title='%s | RIO UMEZAWA 作品一覧(リニューアル提案サンプル)'),
 'en': dict(count='%d works', back='Back to Art Works', hint='Tap a work to enlarge it. Swipe sideways for the next one, or down to close.',
            desc='All %d works in the %s series by RIO UMEZAWA, an artist based in Tokyo. Tap a work to see its title, size, and medium.',
            ask='Ask about a work', series='Series', title='%s | Works by RIO UMEZAWA (Redesign Proposal Sample)'),
}

def navlinks(t, H, here=None):
    def href(i):
        if i in PX: return './' if here == i else H + i + '/'
        if i == 'works': return H + 'works/acrylics/'      # Art Works opens the Acrylics page (Revision 29)
        return '%s#%s' % (H, i)
    return ''.join('<a href="%s"%s>%s</a>' % (href(i), ' aria-current="page"' if i == here else '', nm) for i, nm in t['nav'])

def top(L, A, H, other, path, alt, title, desc, ogimg, preload, cls, mainattr, here, BASE_URL, ver):
    t = T[L]
    return ('''<!DOCTYPE html>
<html lang="%(lang)s" class="cover-done">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(base)s%(path)s">
<link rel="alternate" hreflang="ja" href="%(base)s%(alt)s">
<link rel="alternate" hreflang="en" href="%(base)sen/%(alt)s">
<link rel="alternate" hreflang="x-default" href="%(base)s%(alt)s">
<meta property="og:type" content="website">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(base)s%(path)s">
<meta property="og:image" content="%(base)sassets/img/%(og)s.webp">
<meta property="og:locale" content="%(loc)s">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#161617">
<link rel="icon" href="%(A)sassets/site-icon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="%(A)sassets/site-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="%(A)sassets/img/%(pre)s.webp">
<link rel="stylesheet" href="%(A)sassets/style.css?v=%(cv)s">
</head>
<body class="%(cls)s">
<a class="skip" href="#main">%(skip)s</a>
<header class="nav" id="nav">
  <a class="nav__logo" href="%(H)s" aria-label="RIO UMEZAWA"><img src="%(A)sassets/img/logo-w.png" alt="RIO UMEZAWA" width="800" height="84"><span class="tag">%(tag)s</span></a>
  <nav class="nav__links" aria-label="%(menu)s">%(links)s</nav>
  <div class="nav__right">
    <a class="lang" href="%(other)s" hreflang="%(ol)s" lang="%(ol)s"><span class="on">%(this)s</span><span>%(olab)s</span></a>
    <a class="btn btn--solid nav__cta" href="%(H)s#contact">%(contact)s</a>
    <button class="burger" aria-label="%(menu)s" aria-expanded="false" aria-controls="drawer"><i></i><i></i></button>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
  <nav aria-label="%(menu)s">%(links)s<a href="%(H)s#contact">%(contact)s</a></nav>
</div>
<main id="main" %(mainattr)s>
''' % dict(lang=L, title=e(title), desc=e(desc), base=BASE_URL, path=path, alt=alt, og=ogimg, pre=preload, A=A, cv=ver('assets/style.css'),
           loc='ja_JP' if L == 'ja' else 'en_US', skip='本文へ' if L == 'ja' else 'Skip to content', cls=cls, H=H, tag=t['sample_tag'], menu=t['menu'],
           links=navlinks(t, H, here), other=other, ol='en' if L == 'ja' else 'ja', this=t['this_label'], olab=t['other_label'], contact=t['contact'], mainattr=mainattr))

def bottom(L, A, H, ver, here=None):
    t = T[L]
    return ('''</main>
<footer class="foot">
  <div class="wrap foot__in">
    <a href="%(H)s" class="foot__logo"><img src="%(A)sassets/img/logo-w.png" alt="RIO UMEZAWA" width="800" height="84" loading="lazy"></a>
    <nav aria-label="footer">%(links)s<a href="%(H)s#contact">%(contact)s</a></nav>
    <p class="foot__sample">%(sample)s <a href="%(old)s/" target="_blank" rel="noopener">art-rio.net ↗</a></p>
    <div class="foot__bottom"><p>© <span id="yr">2026</span> Rio Umezawa<script>document.getElementById("yr").textContent=Math.max(2026,new Date().getFullYear())</script></p><p class="credit">Website designed by <a href="%(cu)s" target="_blank" rel="noopener"><strong>Silver Fox Production ATL, Inc.</strong></a></p></div>
  </div>
</footer>
<div class="modal" id="modal" hidden role="dialog" aria-modal="true" aria-label="detail">
  <div class="modal__bg" data-close></div>
  <button class="modal__arrow modal__arrow--prev" aria-label="%(prev)s">‹</button>
  <div class="modal__stage"><div class="modal__track"></div></div>
  <button class="modal__arrow modal__arrow--next" aria-label="%(next)s">›</button>
  <p class="modal__count" aria-live="polite"></p>
</div>
<script>window.I18N={close:"%(close)s"}</script>
<script src="%(A)sassets/app.js?v=%(jv)s" defer></script>
</body></html>
''' % dict(H=H, A=A, links=navlinks(t, H, here), contact=t['contact'], sample=e(t['sample']), old=OLD, cu=t['credit_url'],
           prev=t['prev'], next=t['next'], close=t['close'], jv=ver('assets/app.js')))

def series_page(L, slug, name, BASE_URL, ver):
    t = T[L]; x = TX[L]; items = ALL[slug]; n = len(items)
    A = '../../' if L == 'ja' else '../../../'      # to the site root (assets)
    H = '../../'                                    # to this language's home page
    other = ('../../en/works/%s/' if L == 'ja' else '../../../works/%s/') % slug
    path = ('' if L == 'ja' else 'en/') + 'works/%s/' % slug
    desc = x['desc'] % ((name, n) if L == 'ja' else (n, name))
    sp = SP[slug]; cols, rows = sp['cols'], sp['rows']
    o = [top(L, A, H, other, path, 'works/%s/' % slug, x['title'] % name, desc, 'w-' + items[0]['key'], 'sp-' + slug, 'page-series', 'class="series wrap"', None, BASE_URL, ver)]
    pills = ''.join('<a href="../%s/"%s>%s</a>' % (c, ' aria-current="page"' if c == slug else '', nm) for c, nm in NAMES)
    o.append('''<div class="series__head">
  <p class="series__back"><a href="%(H)s#works">‹ %(back)s</a></p>
  <h1>%(name)s</h1>
  <p class="series__count">%(count)s</p>
  <nav class="tabs" aria-label="%(series)s">%(pills)s</nav>
  <p class="series__hint">%(hint)s</p>
</div>
<div class="grid grid--series" style="--cols:%(cols)d;--rows:%(rows)d;--sp:url(%(A)sassets/img/sp-%(slug)s.webp)">
''' % dict(H=H, back=x['back'], name=e(name), count=x['count'] % n, series=x['series'], pills=pills, hint=x['hint'], cols=cols, rows=rows, A=A, slug=slug))
    for i, w in enumerate(items):
        t1, t2 = (w['ja'], w['en']) if L == 'ja' else (w['en'], w['ja'])
        px = 0 if cols == 1 else (i % cols) * 100.0 / (cols - 1)
        py = 0 if rows == 1 else (i // cols) * 100.0 / (rows - 1)
        o.append('''<article class="card card--tile" data-card data-group="series" data-layout="media" tabindex="0" role="button" aria-haspopup="dialog" aria-label="%(lab)s">
  <div class="tile__img"><i style="background-position:%(px).3f%% %(py).3f%%"></i></div>
  <div class="card__detail" hidden data-img="%(A)sassets/img/w-%(key)s.webp" data-fit="contain">
    <p class="meta">%(name)s</p><h3>%(t1)s</h3><p class="sub" lang="%(l2)s">%(t2)s</p>
    <dl><dt>%(sz)s</dt><dd>%(size)s</dd><dt>%(md)s</dt><dd>%(med)s</dd></dl>
  </div>
</article>''' % dict(lab=e('%s %s' % (w['en'], w['ja'])), px=px, py=py, A=A, key=w['key'], name=e(name), t1=e(t1), t2=e(t2),
                     l2='en' if L == 'ja' else 'ja', sz=t['size'], size=e(w['size']), md=t['medium'], med=e(w['mj'] if L == 'ja' else w['me'])))
    o.append('''</div>
<p class="series__foot"><a class="btn btn--line" href="%(H)s#works">‹ %(back)s</a><a class="btn btn--solid" href="%(H)s#contact">%(ask)s</a></p>
''' % dict(H=H, back=x['back'], ask=x['ask']))
    o.append(bottom(L, A, H, ver))
    return ''.join(o)

# Pages that used to be sections of the home page (JP: profile/, voice/; EN: en/profile/, en/voice/)
PX = {'profile': {'og': 'rio-profile-share', 'main': 'class="series"',
                  'ja': dict(title='Profile | RIO UMEZAWA プロフィール(リニューアル提案サンプル)', desc='画家・ラジオDJ RIO UMEZAWA(梅澤リオ)のプロフィール。経歴、受賞歴、展覧会歴をご覧いただけます。', home='ホームに戻る'),
                  'en': dict(title='Profile | RIO UMEZAWA (Redesign Proposal Sample)', desc='Profile of RIO UMEZAWA, an artist and radio DJ based in Tokyo: her biography, awards, and exhibition history.', home='Back to home')},
      'voice': {'og': 'rio-voice-card', 'main': 'class="series"',
                'ja': dict(title='Voice | DJ RIO 声の仕事(リニューアル提案サンプル)', desc='RIO UMEZAWA(梅澤リオ)の声の仕事。ラジオDJ、ナレーター、司会・MC、話し方講師としての経歴をご覧いただけます。', home='ホームに戻る'),
                'en': dict(title='Voice | DJ RIO (Redesign Proposal Sample)', desc='Voice work by RIO UMEZAWA as a radio DJ, narrator, event host, and communication instructor.', home='Back to home')},
      'news': {'og': 'nw33358-0', 'main': 'class="series"',
               'ja': dict(title='News | RIO UMEZAWA お知らせ(リニューアル提案サンプル)', desc='RIO UMEZAWA(梅澤リオ)のお知らせ。展覧会、アートフェア、声の仕事のニュース一覧。', home='ホームに戻る'),
               'en': dict(title='News | RIO UMEZAWA (Redesign Proposal Sample)', desc='News from RIO UMEZAWA: exhibitions, art fairs, and voice work.', home='Back to home')},
      'exhibition': {'og': 'ex-solo', 'main': 'class="series"',
                     'ja': dict(title='Exhibition | RIO UMEZAWA 展覧会の記録(リニューアル提案サンプル)', desc='RIO UMEZAWA(梅澤リオ)の展覧会の記録。個展、グループ展、アートフェア、ワークショップ。', home='ホームに戻る'),
                     'en': dict(title='Exhibition | RIO UMEZAWA (Redesign Proposal Sample)', desc='Exhibition history of RIO UMEZAWA: solo exhibitions, group exhibitions, art fairs, and workshops.', home='Back to home')},
      'therapy': {'og': 'rio-meditation-share', 'main': 'class="series"',
                'ja': dict(title='Art Therapy | RIO UMEZAWA アートセラピー(リニューアル提案サンプル)', desc='RIO UMEZAWA(梅澤リオ)のアートセラピー。内容、スケジュール、メニュー、アクセスをご覧いただけます。', home='ホームに戻る'),
                'en': dict(title='Art Therapy | RIO UMEZAWA (Redesign Proposal Sample)', desc='Art therapy sessions with RIO UMEZAWA: what it is, the schedule, session fees, and how to get there.', home='Back to home')},
      'products': {'og': 'prod1', 'main': 'class="series"',
                'ja': dict(title='Products | RIO UMEZAWA コラボレーションとデザイン(リニューアル提案サンプル)', desc='RIO UMEZAWA(梅澤リオ)のコラボレーション商品とデザインの仕事。', home='ホームに戻る'),
                'en': dict(title='Products | RIO UMEZAWA (Redesign Proposal Sample)', desc='Collaborations and design work by RIO UMEZAWA.', home='Back to home')}}

def sub_page(kind, L, section, BASE_URL, ver):
    x = PX[kind][L]
    A = '../' if L == 'ja' else '../../'; H = '../'
    other = ('../en/%s/' if L == 'ja' else '../../%s/') % kind
    path = ('' if L == 'ja' else 'en/') + kind + '/'
    return (top(L, A, H, other, path, kind + '/', x['title'], x['desc'], PX[kind]['og'], PX[kind]['og'], 'page-series page-' + kind, PX[kind]['main'], kind, BASE_URL, ver)
            + section + '\n<p class="series__foot wrap"><a class="btn btn--line" href="%s">‹ %s</a><a class="btn btn--solid" href="%s#contact">%s</a></p>\n' % (H, x['home'], H, T[L]['contact'])
            + bottom(L, A, H, ver, kind))

def build_pages(ROOT, BASE_URL, ver, sections):
    for kind in sections:
        for L in ('ja', 'en'):
            d = os.path.join(ROOT, '' if L == 'ja' else 'en', kind)
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w').write(sub_page(kind, L, sections[kind][L], BASE_URL, ver))

def build_series(ROOT, BASE_URL, ver):
    for L in ('ja', 'en'):
        for slug, name in NAMES:
            d = os.path.join(ROOT, '' if L == 'ja' else 'en', 'works', slug)
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w').write(series_page(L, slug, name, BASE_URL, ver))

# One page per exhibition type (JP: exhibition/<id>/, EN: en/exhibition/<id>/): the list as plain text, no cards (Revision 20)
EXT = {
 'ja': dict(back='Exhibition に戻る', types='展覧会の種類', title='%s | RIO UMEZAWA 展覧会の記録(リニューアル提案サンプル)', desc='画家 RIO UMEZAWA(梅澤リオ)の展覧会の記録、%sの一覧。'),
 'en': dict(back='Back to Exhibition', types='Exhibition types', title='%s | RIO UMEZAWA Exhibition History (Redesign Proposal Sample)', desc='Exhibition history of RIO UMEZAWA, an artist based in Tokyo: %s.'),
}
def ex_page(L, x, BASE_URL, ver):
    t = T[L]; tx = EXT[L]; name = x[L]; eid = x['id']
    A = '../../' if L == 'ja' else '../../../'; H = '../../'
    other = ('../../en/exhibition/%s/' if L == 'ja' else '../../../exhibition/%s/') % eid
    path = ('' if L == 'ja' else 'en/') + 'exhibition/%s/' % eid
    im = Image_size(x['img'])
    pills = ''.join('<a href="../%s/"%s>%s</a>' % (y['id'], ' aria-current="page"' if y['id'] == eid else '', e(y[L])) for y in EX)
    items = ''.join('<li>%s</li>' % e(s.strip()) for s in x[L + '_items'].strip().split('\n') if s.strip())
    return (top(L, A, H, other, path, 'exhibition/%s/' % eid, tx['title'] % name, tx['desc'] % name, x['img'], x['img'], 'page-series page-ex', 'class="series wrap"', None, BASE_URL, ver)
            + '''<div class="series__head">
  <p class="series__back"><a href="../">‹ %(back)s</a></p>
  <h1>%(name)s</h1>
  <p class="series__count">%(sub)s</p>
  <nav class="tabs" aria-label="%(types)s">%(pills)s</nav>
</div>
<div class="ex">
  <img class="ex__img" src="%(A)sassets/img/%(img)s.webp" alt="%(name)s RIO UMEZAWA" width="%(w)d" height="%(h)d">
  <ul class="ex__list">%(items)s</ul>
</div>
<p class="series__foot"><a class="btn btn--line" href="../">‹ %(back)s</a><a class="btn btn--solid" href="%(H)s#contact">%(contact)s</a></p>
''' % dict(H=H, A=A, back=tx['back'], name=e(name), sub=e(t['ex_sub']), types=tx['types'], pills=pills, img=x['img'], w=im[0], h=im[1], items=items, contact=t['contact'])
            + bottom(L, A, H, ver))

def Image_size(name):
    import struct
    b = open(os.path.join(HERE, '..', 'assets', 'img', name + '.webp'), 'rb').read(64)
    if b[12:16] == b'VP8 ': return struct.unpack('<HH', b[26:30])[0] & 0x3fff, struct.unpack('<HH', b[26:30])[1] & 0x3fff
    if b[12:16] == b'VP8L': v = struct.unpack('<I', b[21:25])[0]; return (v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1
    return 1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little')

def build_ex(ROOT, BASE_URL, ver):
    for L in ('ja', 'en'):
        for x in EX:
            d = os.path.join(ROOT, '' if L == 'ja' else 'en', 'exhibition', x['id'])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w').write(ex_page(L, x, BASE_URL, ver))
