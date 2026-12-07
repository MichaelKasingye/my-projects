#!/usr/bin/env python3
"""Generate the portfolio's root pages from the registry.

Writes index.html, prototypes.html, industries.html, interest.html, about.html, contact.html, privacy.html,
terms.html and 404.html. All of them share one static nav and footer (check_pages.py compares them).
Content that search engines and no-JS readers need (every product link, every industry) is in the HTML;
assets/js/portfolio/*.js adds search, filters, sorting, pagination and the interest form.

Usage: python3 scripts/build_portfolio.py
"""
import html as H
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = sorted(json.loads((ROOT / 'data' / 'products.json').read_text()), key=lambda p: p['id'])
INDUSTRIES = json.loads((ROOT / 'data' / 'industries.json').read_text())
IND = {i['slug']: i for i in INDUSTRIES}
SITE = json.loads((ROOT / 'data' / 'site.json').read_text())
CONFIG = (ROOT / 'assets' / 'js' / 'config.js').read_text()
CONTACT_EMAIL = re.search(r"contactEmail:\s*'([^']*)'", CONFIG).group(1)
STUDIO = re.search(r"studioName:\s*'([^']*)'", CONFIG).group(1)
AI = {'ai-first': 'AI-first', 'ai-enhanced': 'AI-enhanced', 'traditional': 'Traditional'}
COUNT = Counter(p['industry'] for p in PRODUCTS)

e = lambda s: H.escape(str(s), quote=True)  # noqa: E731


def icon(name, cls=''):
    return f'<svg class="icon {cls}" aria-hidden="true" focusable="false"><use href="assets/icons/lucide.svg#i-{e(name)}"></use></svg>'


def ind_icon(slug, cls='ind-icon'):
    return (f'<svg class="{cls}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" '
            f'stroke-linecap="round" stroke-linejoin="round"><use href="assets/icons/industries.svg#ind-{e(slug)}"></use></svg>')


def no(pid):
    return f'No. {pid:03d}'


def first_sentence(text):
    m = re.match(r'(.+?[.!?])(\s|$)', text)
    return m.group(1) if m else text


FAVICON = ("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2032%2032%27%3E"
           "%3Crect%20width=%2732%27%20height=%2732%27%20fill=%27%2360432F%27/%3E%3Ctext%20x=%2716%27%20y=%2722%27%20"
           "font-family=%27Arial%27%20font-weight=%27700%27%20font-size=%2718%27%20text-anchor=%27middle%27%20"
           "fill=%27%23FFFDF8%27%3EP%3C/text%3E%3C/svg%3E")


def head(title, description, path, base=False, robots=True):
    url = f'{SITE["siteUrl"]}/{path}'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{'<base href="/">' if base else ''}
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:site_name" content="{e(SITE['siteName'])}">
<meta name="theme-color" content="#60432F">
{'' if robots else '<meta name="robots" content="noindex">'}
<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="assets/css/site.css">
</head>'''


NAV_ITEMS = [('prototypes.html', 'Prototypes'), ('industries.html', 'Industries'), ('about.html', 'About'), ('contact.html', 'Contact')]


def nav(current=''):
    links = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{t}</a>' for h, t in NAV_ITEMS)
    return f'''<a class="skip-link" href="#main">Skip to content</a>
<header class="site-nav" data-site-nav>
  <div class="wrap bar">
    <a class="wordmark" href="./">{e(STUDIO)} <small>Prototype collection</small></a>
    <button class="btn btn-quiet btn-icon site-menu-btn" type="button" aria-expanded="false" aria-controls="site-links" data-menu-toggle>
      {icon('menu')}<span class="sr-only">Menu</span></button>
    <nav class="site-links" id="site-links" aria-label="Main">
      {links}
      <form class="nav-search" action="prototypes.html" method="get" role="search">
        <label class="sr-only" for="nav-q">Search prototypes</label>
        <input id="nav-q" name="q" type="search" placeholder="Search prototypes" autocomplete="off">
        <button class="btn btn-quiet btn-icon btn-sm" type="submit">{icon('search', 'icon-sm')}<span class="sr-only">Search</span></button>
      </form>
      <a class="btn btn-primary btn-sm" href="prototypes.html">Explore Products</a>
    </nav>
  </div>
</header>'''


def footer():
    live = [i for i in INDUSTRIES if i['status'] == 'live']
    half = (len(live) + 1) // 2
    col = lambda items: ''.join(f'<li><a href="industries.html?i={i["slug"]}">{e(i["name"])}</a></li>' for i in items)  # noqa: E731
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <h2>{e(STUDIO)}</h2>
        <p style="max-width:22rem">A collection of {len(PRODUCTS)} clickable software prototypes across {len(INDUSTRIES)} industries. Every product, name and record in it is fictional.</p>
      </div>
      <div><h2>Industries</h2><ul>{col(live[:half])}</ul></div>
      <div><h2>&#8203;<span class="sr-only">More industries</span></h2><ul>{col(live[half:])}</ul></div>
      <div>
        <h2>Collection</h2>
        <ul>
          <li><a href="prototypes.html">All prototypes</a></li>
          <li><a href="industries.html">All industries</a></li>
          <li><a href="interest.html">Express interest</a></li>
          <li><a href="about.html">About</a></li>
        </ul>
      </div>
      <div>
        <h2>Contact</h2>
        <ul>
          <li><a href="contact.html">Contact page</a></li>
          <li><span>{e(CONTACT_EMAIL)}</span></li>
          <li><span class="muted">LinkedIn (coming soon)</span></li>
          <li><span class="muted">GitHub (coming soon)</span></li>
        </ul>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:.5rem 1.5rem;justify-content:space-between;margin-top:3rem;padding-top:1.25rem;border-top:1px solid var(--brand-border)" class="muted">
      <span>&copy; 2026 {e(STUDIO)}. Prototypes only; no real transactions are processed.</span>
      <span><a href="privacy.html">Privacy</a> &middot; <a href="terms.html">Terms</a> &middot; <a href="sitemap.xml">Sitemap</a></span>
    </div>
  </div>
</footer>'''


def page(title, description, path, main, current='', scripts=('site',), base=False, robots=True):
    js = ''.join(f'\n<script type="module" src="assets/js/portfolio/{s}.js"></script>' for s in scripts)
    return f'''{head(title, description, path, base, robots)}
<body data-site="portfolio">
{nav(current)}
<main id="main" tabindex="-1">
{main}
</main>
{footer()}{js}
</body>
</html>
'''


# ------------------------------------------------------------------ cards
def mini(p):
    t = p['theme']
    style = (f'--m-primary:{t["primary"]};--m-bg:{t["background"]};--m-surface:{t["surface"]};'
             f'--m-border:{t["border"]};--m-text:{t["text"]};--m-on:{t["onPrimary"]}')
    shell = p['app']['shell']
    if shell == 'mobile-frame':
        inner = f'<div class="mini-phone"><b>{e(p["brandMark"]["text"])}</b><span class="mini-rows"><i></i><i></i><i></i></span><i></i></div>'
    else:
        inner = (f'<div class="mini-side"><b>{e(p["brandMark"]["text"]) if shell not in ("icon-rail",) else ""}</b><i></i><i></i><i></i></div>'
                 f'<div class="mini-main"><b>{e(p["app"]["views"][0]["label"])}</b><div class="mini-kpis"><i></i><i></i><i></i></div>'
                 f'<div class="mini-rows"><i></i><i></i><i></i><i></i></div></div>')
    return f'<div class="mini" data-shell="{shell}" style="{style}" role="img" aria-label="{e(p["preview"]["alt"])}">{inner}</div>'


def preview(p, eager=False):
    img = p['preview'].get('image')
    if img:
        return (f'<img src="{e(img)}" width="1280" height="800" alt="{e(p["preview"]["alt"])}" '
                f'{"" if eager else "loading=\"lazy\" "}decoding="async">')
    return mini(p)


def card(p, size=''):
    url = f'demos/{p["slug"]}/'
    build = '' if p['buildStatus'] == 'complete' else '<span class="badge badge-build">In build</span>'
    return f'''<article class="work {size}" data-slug="{p['slug']}">
  <a class="work-frame" href="{url}" tabindex="-1" aria-hidden="true">{preview(p)}</a>
  <div class="work-body">
    <p class="work-meta"><span class="no">{no(p['id'])}</span><span>{e(IND[p['industry']]['name'])}</span></p>
    <h3><a href="{url}">{e(p['name'])}</a></h3>
    <p class="tagline">{e(p['tagline'])}</p>
    <p class="problem">{e(first_sentence(p['story']['problem']))}</p>
    <p class="work-tags"><span class="badge">{AI[p['aiClassification']]}</span>{build}</p>
  </div>
  <div class="work-actions">
    <a class="btn btn-sm" href="{url}">View prototype</a>
    <a class="btn btn-sm btn-quiet" href="interest.html?product={p['slug']}&amp;type=PROTOTYPE" data-interest data-interest-product="{p['slug']}" data-interest-type="PROTOTYPE">Express interest</a>
  </div>
</article>'''


def directory(prefix, heading_id, locked_industry=None, static_items=None, page_size=24):
    """Search + filters + results. Static results are the no-JS fallback; directory.js re-renders them."""
    items = static_items if static_items is not None else PRODUCTS
    inds = ''.join(
        f'<label class="check"><input type="checkbox" name="ind" value="{i["slug"]}"> <span>{e(i["name"])}</span> '
        f'<span class="muted num">{COUNT.get(i["slug"], 0)}</span></label>'
        for i in INDUSTRIES if COUNT.get(i['slug'])
    )
    ind_filter = '' if locked_industry else f'<fieldset><legend>Industry</legend><div class="filter-industries">{inds}</div></fieldset>'
    ai = ''.join(f'<label class="check"><input type="checkbox" name="ai" value="{k}"> <span>{v}</span></label>' for k, v in AI.items())
    return f'''<div class="index-layout" data-directory data-prefix="{prefix}" data-page-size="{page_size}"{f' data-industry="{locked_industry}"' if locked_industry else ''}>
  <form class="filters" action="prototypes.html" method="get" data-filters aria-label="Filter prototypes">
    <div class="field">
      <label class="label" for="{prefix}-q">Search</label>
      <input class="input" id="{prefix}-q" name="q" type="search" placeholder="Name, problem or keyword" autocomplete="off">
    </div>
    <details class="filter-more" open data-filter-more><summary class="btn btn-sm">{icon('sliders-horizontal', 'icon-sm')} Filters and sort</summary>
    <div class="filter-more-body">
    {ind_filter}
    <fieldset><legend>AI</legend>{ai}</fieldset>
    <fieldset><legend>Collection</legend><label class="check"><input type="checkbox" name="featured" value="1"> <span>Featured only</span></label></fieldset>
    <div class="field">
      <label class="label" for="{prefix}-sort">Sort</label>
      <select class="select" id="{prefix}-sort" name="sort">
        <option value="number">By number</option><option value="az">A to Z</option><option value="industry">By industry</option>
      </select>
    </div>
    </div></details>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
      <button class="btn btn-sm btn-primary" type="submit" data-apply>Apply</button>
      <button class="btn btn-sm" type="reset" data-clear>Clear filters</button>
    </div>
  </form>
  <div>
    <h2 class="sr-only">Results</h2>
    <div class="result-bar">
      <p aria-live="polite" data-count><strong>{len(items)}</strong> prototypes</p>
      <div class="seg" role="group" aria-label="Layout">
        <button type="button" data-view="grid" aria-pressed="true">{icon('layout-grid', 'icon-sm')} Grid</button>
        <button type="button" data-view="list" aria-pressed="false">{icon('list', 'icon-sm')} List</button>
      </div>
    </div>
    <div class="cards-grid" data-results>
{''.join(card(p) for p in items)}
    </div>
    <nav class="pager" aria-label="Pages" data-pager hidden></nav>
  </div>
</div>'''


# ------------------------------------------------------------------ pages
def section_head(number, title, hid, aside=''):
    return (f'<div class="section-head"><p class="section-no">{number}</p><h2 class="section-title" id="{hid}">{title}</h2>'
            f'<div>{aside}</div></div>')


def home():
    live = [i for i in INDUSTRIES if i['status'] == 'live']
    groups = ''
    for n, i in enumerate(live):
        ps = [p for p in PRODUCTS if p['industry'] == i['slug']]
        links = ''.join(f'<li><a href="demos/{p["slug"]}/">{e(p["name"])}</a></li>' for p in ps)
        groups += (f'<details{" open" if n < 3 else ""}><summary><span>{e(i["name"])}</span><span>{len(ps):02d}</span></summary>'
                   f'<ul>{links}</ul></details>')
    ai = Counter(p['aiClassification'] for p in PRODUCTS)
    stats = [(len(PRODUCTS), 'Prototypes'), (len(live), 'Live industries'), (ai['ai-first'], 'AI-first'),
             (ai['ai-enhanced'], 'AI-enhanced'), (ai['traditional'], 'Traditional')]
    stat_html = ''.join(f'<div class="stat"><b>{v}</b><span>{t}</span></div>' for v, t in stats)
    industries = ''.join(industry_tile(i) for i in INDUSTRIES)
    featured = [p for p in PRODUCTS if p['featured']]
    sizes = ['work-lg', 'work-md', 'work-md'] + ['work-sm'] * (len(featured) - 3)
    works = ''.join(card(p, s) for p, s in zip(featured, sizes))
    ctas = [
        ('PROTOTYPE', 'Interested in a prototype', 'Tell us which product caught your eye and what you would use it for.', 'Express interest'),
        ('CUSTOMISED', 'Request a customised version', 'Start from one of these prototypes and shape it around your workflow and brand.', 'Request a version'),
        ('IDEA', 'Submit a new idea', 'Describe a problem in your industry that software should solve.', 'Share an idea'),
        ('PARTNERSHIP', 'Discuss a collaboration', 'Agencies, operators and investors: talk to us about working together.', 'Start a conversation'),
    ]
    cta_html = ''.join(
        f'<div class="cta-item"><h3>{t}</h3><p>{d}</p><p><a class="btn btn-sm" href="interest.html?type={k}" data-interest data-interest-type="{k}">'
        f'{b} {icon("arrow-right", "icon-sm")}</a></p></div>' for k, t, d, b in ctas)
    main = f'''<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero-grid">
    <div>
      <p class="section-no">{len(PRODUCTS)} prototypes &middot; {len(INDUSTRIES)} industries &middot; catalogue 2026</p>
      <h1 class="hero-title" id="hero-h" style="margin-top:1.5rem"><span>Explore Ideas.</span><span>Experience Solutions.</span><span>Discover What&#8217;s Possible.</span></h1>
      <p class="lp-lede" style="color:var(--brand-muted);max-width:40rem;margin-top:1.75rem;font-size:1.125rem;line-height:1.55">
        Each prototype starts from a specific problem in a specific industry, names who it costs and shows a working answer you can click through with fictional data.</p>
      <form class="big-search" action="prototypes.html" method="get" role="search" style="margin-top:2rem">
        <label class="sr-only" for="hero-q">Search all prototypes</label>
        <input id="hero-q" name="q" type="search" placeholder="Try &#8220;refill&#8221;, &#8220;fleet&#8221; or &#8220;claims&#8221;" autocomplete="off">
        <button type="submit">Search</button>
      </form>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.25rem">
        <a class="btn btn-primary" href="prototypes.html">Explore All Prototypes</a>
        <a class="btn" href="#industries">Explore Industries</a>
      </div>
    </div>
    <nav class="typo-index" aria-label="Index of prototypes by industry">{groups}</nav>
  </div>
</section>
<section class="section" aria-labelledby="stats-h" style="padding-block:2.5rem 3.5rem">
  <div class="wrap"><h2 class="sr-only" id="stats-h">The collection in numbers</h2><div class="stats">{stat_html}</div></div>
</section>
<section class="section" id="industries" aria-labelledby="ind-h">
  <div class="wrap">{section_head('01 &mdash; Industries', 'Twenty-six industries, one problem at a time.', 'ind-h', '<a href="industries.html">All industries</a>')}
  <div class="industry-grid">{industries}</div></div>
</section>
<section class="section" aria-labelledby="works-h">
  <div class="wrap">{section_head('02 &mdash; Selected works', 'Ten prototypes to start with.', 'works-h')}
  <div class="works">{works}</div></div>
</section>
<section class="section" id="index" aria-labelledby="index-h">
  <div class="wrap">{section_head('03 &mdash; Complete index', f'All {len(PRODUCTS)} prototypes.', 'index-h', '<a href="prototypes.html">Open the full directory</a>')}
  {directory('home', 'index-h', page_size=12)}</div>
</section>
<section class="section" aria-labelledby="cta-h">
  <div class="wrap">{section_head('04 &mdash; Work with us', 'Saw something close to what you need?', 'cta-h')}
  <div class="cta-grid">{cta_html}</div></div>
</section>'''
    return page(f'{STUDIO}: {len(PRODUCTS)} software prototypes across {len(INDUSTRIES)} industries',
                f'Explore {len(PRODUCTS)} clickable software prototypes across {len(INDUSTRIES)} industries, each built around a specific problem and its solution.',
                '', main, scripts=('site', 'home'))


def industry_tile(i):
    n = COUNT.get(i['slug'], 0)
    status = 'In development' if i['status'] != 'live' else f'{n} prototype{"s" if n != 1 else ""}'
    return (f'<a class="industry" href="industries.html?i={i["slug"]}" data-status="{i["status"]}" style="--ind-accent:{i["accent"]}">'
            f'<span style="color:{i["accent"]}">{ind_icon(i["slug"])}</span><h3>{e(i["name"])}</h3>'
            f'<p>{e(i["description"])}</p><span class="count">{status}</span></a>')


def prototypes():
    main = f'''<section class="hero" style="padding-bottom:2rem" aria-labelledby="dir-h">
  <div class="wrap"><p class="section-no">Directory</p>
  <h1 class="hero-title" id="dir-h" style="font-size:clamp(2.4rem,5vw,4rem);margin-top:1rem">All {len(PRODUCTS)} prototypes</h1>
  <p style="color:var(--brand-muted);max-width:40rem;margin-top:1rem">Search by name, the problem a product solves, a feature or an industry keyword. Filters and search are kept in the address bar, so a filtered view can be shared.</p></div>
</section>
<section class="section" style="padding-top:2rem" aria-label="Directory"><div class="wrap">{directory('dir', 'dir-h')}</div></section>'''
    return page(f'All {len(PRODUCTS)} prototypes · {STUDIO}',
                f'Search and filter all {len(PRODUCTS)} software prototypes by industry, AI classification and keyword.',
                'prototypes.html', main, 'prototypes.html', scripts=('site', 'directory'))


def industries():
    tiles = ''.join(industry_tile(i) for i in INDUSTRIES)
    main = f'''<div data-industry-view hidden></div>
<div data-industry-all>
<section class="hero" style="padding-bottom:2rem" aria-labelledby="inds-h">
  <div class="wrap"><p class="section-no">Industries</p>
  <h1 class="hero-title" id="inds-h" style="font-size:clamp(2.4rem,5vw,4rem);margin-top:1rem">{len(INDUSTRIES)} industries</h1>
  <p style="color:var(--brand-muted);max-width:40rem;margin-top:1rem">{sum(1 for i in INDUSTRIES if i['status'] == 'live')} industries have prototypes you can open today. Three are in development; you can register interest in each.</p></div>
</section>
<section class="section" style="padding-top:1rem" aria-label="All industries"><div class="wrap"><div class="industry-grid">{tiles}</div></div></section>
</div>'''
    return page(f'Industries · {STUDIO}', f'Browse {len(INDUSTRIES)} industries and the software prototypes built for each.',
                'industries.html', main, 'industries.html', scripts=('site', 'industries'))


def interest():
    main = f'''<section class="hero" aria-labelledby="int-h">
  <div class="wrap hero-grid">
    <div>
      <p class="section-no">Express interest</p>
      <h1 class="hero-title" id="int-h" style="font-size:clamp(2.4rem,5vw,4rem);margin-top:1rem">Tell us what you are looking for.</h1>
      <p style="color:var(--brand-muted);max-width:34rem;margin-top:1.25rem">This page writes the message for you. Nothing is sent or stored by this site: when your details are complete, you send the message yourself by email or WhatsApp.</p>
      <dl class="kv t-sm" style="margin-top:2rem;max-width:30rem">
        <dt>Prototype</dt><dd>Interested in one of the prototypes as it is</dd>
        <dt>Customised</dt><dd>A version shaped around your workflow</dd>
        <dt>Similar</dt><dd>A new product along the same lines</dd>
        <dt>Idea</dt><dd>A software idea of your own</dd>
        <dt>Partnership</dt><dd>Collaboration, agencies, investment</dd>
      </dl>
    </div>
    <div class="panel" style="padding:clamp(1.25rem,3vw,2rem)" data-interest-page>
      <noscript><p>The form needs JavaScript. You can write to <strong>{e(CONTACT_EMAIL)}</strong> directly.</p></noscript>
      <p class="muted" data-loading>Loading form&#8230;</p>
    </div>
  </div>
</section>'''
    return page(f'Express interest · {STUDIO}', 'Ask about a prototype, a customised version, a similar product, a new idea or a partnership.',
                'interest.html', main, scripts=('site', 'interest'))


def prose_page(path, title, h1, kicker, body, description, robots=True, base=False):
    main = f'''<section class="hero" aria-labelledby="page-h"><div class="wrap">
  <p class="section-no">{kicker}</p>
  <h1 class="hero-title" id="page-h" style="font-size:clamp(2.4rem,5vw,4rem);margin-top:1rem;max-width:18ch">{h1}</h1>
  <div class="prose" style="margin-top:2.5rem">{body}</div></div></section>'''
    current = path if path in dict(NAV_ITEMS) else ''
    return page(title, description, path, main, current, base=base, robots=robots)


def about():
    ai = Counter(p['aiClassification'] for p in PRODUCTS)
    body = f'''<p>{e(STUDIO)} is a collection of {len(PRODUCTS)} clickable software prototypes. Each one takes a specific, expensive problem in an industry, names who carries the cost, and shows a working answer: a landing page that tells the story and an app you can use with fictional data.</p>
<h2>How the prototypes are built</h2>
<p>Every prototype is a static site: HTML, compiled CSS and plain JavaScript. There is no server, no database and no account. When you enter a demo, its data lives in your browser tab and disappears when you close it. Reset puts it back to the start.</p>
<p>Products share a foundation of components and modules, but each has its own name, palette, type treatment, layout and at least one view built only for it.</p>
<h2>What is real and what is not</h2>
<ul>
  <li>All company names, people, records and figures are fictional.</li>
  <li>Payments, claims, prescriptions and other regulated actions are simulated and labelled as such.</li>
  <li>AI features are scripted. {ai['ai-first']} prototypes are AI-first, {ai['ai-enhanced']} are AI-enhanced and {ai['traditional']} are traditional software.</li>
  <li>Outcome figures on landing pages are illustrative and say so.</li>
</ul>
<h2>Working together</h2>
<p>If a prototype is close to something you need, you can <a href="interest.html?type=CUSTOMISED">ask for a customised version</a>, <a href="interest.html?type=SIMILAR">a similar product</a> or <a href="interest.html?type=PARTNERSHIP">discuss a collaboration</a>.</p>'''
    return prose_page('about.html', f'About · {STUDIO}', 'Problems first, then software.', 'About', body,
                      f'About {STUDIO}: how the {len(PRODUCTS)} prototypes are built and what is fictional.')


def contact():
    body = f'''<p>The quickest way to reach us is the <a href="interest.html">interest form</a>. It prepares a message with the details we need, which you then send by email or WhatsApp.</p>
<h2>Email</h2>
<p><strong>{e(CONTACT_EMAIL)}</strong></p>
<p class="muted">Include the prototype name or number (for example {no(1)}) if your question is about a specific product.</p>
<h2>What to expect</h2>
<p>This is a static site. Nothing you type here is stored or sent until you send the message yourself.</p>
<p><a class="btn btn-primary" href="interest.html">Open the interest form</a></p>'''
    return prose_page('contact.html', f'Contact · {STUDIO}', 'Contact', 'Contact', body, f'How to contact {STUDIO} about a prototype or a project.')


def privacy():
    body = f'''<p>Last updated 6 December 2026.</p>
<h2>What this site collects</h2>
<p>Nothing. The site is a set of static files. It has no server-side code, no database, no analytics and no cookies.</p>
<h2>Demo data</h2>
<p>When you use a prototype, its fictional data is kept in your browser&#8217;s session storage so your changes survive a page reload. It is deleted when you close the tab, or when you press Reset in the demo. It is never sent anywhere.</p>
<h2>The interest form</h2>
<p>The form builds a message inside your browser. Nothing is transmitted when you press Review. If you choose Send by email or Send on WhatsApp, your own email or messaging app opens with the message, and you decide whether to send it. Once sent, it is handled under that provider&#8217;s terms.</p>
<h2>Questions</h2>
<p>Write to <strong>{e(CONTACT_EMAIL)}</strong>.</p>'''
    return prose_page('privacy.html', f'Privacy · {STUDIO}', 'Privacy', 'Privacy', body, f'{STUDIO} collects no personal data. How demo data and the interest form work.')


def terms():
    body = f'''<p>Last updated 6 December 2026.</p>
<h2>Prototypes, not products</h2>
<p>Everything on this site is a prototype for demonstration. The software is not offered for production use and comes with no warranty.</p>
<h2>Fictional content</h2>
<p>Names, organisations, people, records, prices and outcome figures are invented. Any resemblance to real entities is coincidental. Health and wellbeing prototypes do not give medical advice. Financial, insurance, payment and legal actions are simulated; no real transaction takes place.</p>
<h2>Acceptable use</h2>
<p>Do not enter real personal, medical, financial or credential information into any demo. Demo fields are for fictional data only.</p>
<h2>Contact</h2>
<p>Questions about these terms: <strong>{e(CONTACT_EMAIL)}</strong>.</p>'''
    return prose_page('terms.html', f'Terms · {STUDIO}', 'Terms of use', 'Terms', body, f'Terms of use for the {STUDIO} prototype collection.')


def not_found():
    body = '''<p>The page you asked for is not here. It may have moved, or the address may be mistyped.</p>
<form class="big-search" action="prototypes.html" method="get" role="search">
  <label class="sr-only" for="nf-q">Search all prototypes</label>
  <input id="nf-q" name="q" type="search" placeholder="Search prototypes" autocomplete="off"><button type="submit">Search</button></form>
<p><a href="./">Home</a> &middot; <a href="prototypes.html">All prototypes</a> &middot; <a href="industries.html">Industries</a></p>'''
    return prose_page('404.html', f'Page not found · {STUDIO}', 'Page not found', 'Error 404', body,
                      'This page does not exist.', robots=False, base=True)


PAGES = {
    'index.html': home, 'prototypes.html': prototypes, 'industries.html': industries, 'interest.html': interest,
    'about.html': about, 'contact.html': contact, 'privacy.html': privacy, 'terms.html': terms, '404.html': not_found,
}


def main():
    for name, fn in PAGES.items():
        (ROOT / name).write_text(fn())
    print(f'portfolio: wrote {len(PAGES)} pages')


if __name__ == '__main__':
    main()
