#!/usr/bin/env python3
"""Page-vs-registry checks and the shared portfolio nav/footer.

- Every product page: <title> names the product, meta description, canonical URL, one <h1>; landing <h1> carries the brand name.
- Landing: problem/solution/outcomes sections, "Illustrative demo figures" label, interest action, link back to the collection.
- Portfolio pages: title, description, canonical, exactly one <h1>, and a nav and footer identical to index.html.
- Health products: no medical-advice wording issues are checked in the browser tests; here only static structure.
Usage: python3 scripts/check_pages.py
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, Report, products, load  # noqa: E402

SITE = load('site.json')['siteUrl']
PORTFOLIO = ['index.html', 'prototypes.html', 'industries.html', 'interest.html', 'about.html', 'contact.html', 'privacy.html',
             'terms.html', '404.html']


def unescape(s):
    import html
    return html.unescape(s)


def grab(rx, text, flags=re.S):
    m = re.search(rx, text, flags)
    return unescape(m.group(1).strip()) if m else None


def block(text, tag_rx):
    m = re.search(tag_rx, text, re.S)
    return m.group(0) if m else None


def common_head(r, where, text, canonical, h1=1):
    if not grab(r'<title>(.*?)</title>', text):
        r.error(where, 'no <title>')
    if not grab(r'<meta name="description" content="([^"]+)"', text):
        r.error(where, 'no meta description')
    c = grab(r'<link rel="canonical" href="([^"]+)"', text)
    if c != canonical:
        r.error(where, f'canonical {c} != {canonical}')
    for og in ('og:title', 'og:description', 'og:url'):
        if f'property="{og}"' not in text:
            r.error(where, f'missing {og}')
    n = len(re.findall(r'<h1[\s>]', text))
    if n != h1:
        r.error(where, 'needs exactly one <h1>' if h1 else 'static <h1> found; the app shell renders the view <h1> at runtime')


def main():
    r = Report('check_pages')
    for p in products():
        d = ROOT / 'demos' / p['slug']
        base = f'{SITE}/demos/{p["slug"]}/'
        land = (d / 'index.html').read_text()
        w = f'demos/{p["slug"]}/index.html'
        common_head(r, w, land, base)
        title = grab(r'<title>(.*?)</title>', land) or ''
        if p['name'] not in title:
            r.error(w, f'title does not name {p["name"]}')
        desc = grab(r'<meta name="description" content="([^"]+)"', land)
        if desc != p['description']:
            r.error(w, 'meta description differs from registry description')
        h1 = grab(r'<h1[^>]*>(.*?)</h1>', land) or ''
        if p['name'] not in unescape(re.sub(r'<[^>]+>', ' ', h1)) and f'data-brand="{p["name"]}"' not in land:
            r.error(w, 'h1 does not carry the brand name')
        for sid in ('problem', 'solution', 'outcomes', 'features'):
            if f'id="{sid}"' not in land:
                r.error(w, f'landing lacks #{sid}')
        if 'Illustrative figures for a fictional customer' not in land:
            r.error(w, 'outcomes not labelled as illustrative')
        if f'data-interest-product="{p["slug"]}"' not in land:
            r.error(w, 'no interest action prefilled with the product')
        if '../../index.html' not in land and 'href="../../"' not in land:
            r.error(w, 'no link back to the collection')
        if p['buildStatus'] != 'complete' and 'Prototype in build' not in land:
            r.error(w, 'planned product must show "Prototype in build"')
        if p['buildStatus'] == 'complete' and 'Prototype in build' in land:
            r.error(w, 'complete product still says "Prototype in build"')
        if 'data-theme-css' in land or 'theme.css' not in land:
            r.error(w, 'landing must load its theme.css')
        if f'data-product="{p["slug"]}"' not in land:
            r.error(w, 'body lacks data-product')
        for page in ('login.html', 'app.html'):
            t = (d / page).read_text()
            # a built app renders its one <h1> (the view title) at runtime; the browser tests assert it
            live_app = page == 'app.html' and p['buildStatus'] == 'complete'
            common_head(r, f'demos/{p["slug"]}/{page}', t, base + page, h1=0 if live_app else 1)
            if p['name'] not in (grab(r'<title>(.*?)</title>', t) or ''):
                r.error(f'demos/{p["slug"]}/{page}', 'title does not name the product')
        app = (d / 'app.html').read_text()
        if p['buildStatus'] == 'complete':
            if 'Demo environment' not in app and 'app.js' not in app:
                r.error(f'demos/{p["slug"]}/app.html', 'no demo banner / app entry')
    # portfolio
    ref_nav = ref_foot = None
    for name in PORTFOLIO:
        f = ROOT / name
        if not f.exists():
            r.error(name, 'missing')
            continue
        t = f.read_text()
        canon = f'{SITE}/' + ('' if name == 'index.html' else name)
        common_head(r, name, t, canon)
        nav = block(t, r'<header class="site-nav".*?</header>')
        foot = block(t, r'<footer class="site-footer".*?</footer>')
        if not nav or not foot:
            r.error(name, 'missing shared nav or footer')
            continue
        nav = re.sub(r' aria-current="page"', '', nav)
        if ref_nav is None:
            ref_nav, ref_foot = nav, foot
        else:
            if nav != ref_nav:
                r.error(name, 'nav differs from index.html')
            if foot != ref_foot:
                r.error(name, 'footer differs from index.html')
        if 'class="skip-link"' not in t or 'id="main"' not in t:
            r.error(name, 'missing skip link / main landmark')
    for f in ('robots.txt', 'sitemap.xml'):
        if not (ROOT / f).exists():
            r.error(f, 'missing')
    print(f'check_pages: {len(products())} products x 3 pages, {len(PORTFOLIO)} portfolio pages')
    return r.finish()


if __name__ == '__main__':
    sys.exit(main())
