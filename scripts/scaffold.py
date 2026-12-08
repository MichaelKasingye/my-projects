#!/usr/bin/env python3
"""Generate each product's static pages from data/products.json.

For every product folder demos/<slug>/ this writes:
  index.html  landing page in the product's assigned composition (static, readable without JS)
  login.html  branded simulated demo login
  app.html    the product's app shell (or the "Prototype in build" state while buildStatus != complete)
  theme.css   the product's tokens (between the tokens markers; anything after the markers is preserved)

A page is only regenerated while it still carries data-generated="scaffold". Remove that attribute to hand-own a page.
Usage: python3 scripts/scaffold.py [slug ...]
"""
import re
import html as H
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from brandmarks import render_symbol  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = json.loads((ROOT / 'data' / 'products.json').read_text())
INDUSTRIES = {i['slug']: i for i in json.loads((ROOT / 'data' / 'industries.json').read_text())}
SITE = json.loads((ROOT / 'data' / 'site.json').read_text())
AI = {'ai-first': 'AI-first', 'ai-enhanced': 'AI-enhanced', 'traditional': 'Traditional'}
GEN = 'data-generated="scaffold"'

e = lambda s: H.escape(str(s), quote=True)  # noqa: E731



def soft_lower(t):
    """Lower-case the first word unless it is an acronym or a name with inner capitals (SIU teams, MGAs, P&C carriers)."""
    w = t.split(' ', 1)[0]
    if len(w) > 1 and (w[1].isupper() or not w[1].isalpha()):
        return t
    return t[:1].lower() + t[1:]

def icon(name, cls=''):
    return f'<svg class="icon {cls}" aria-hidden="true" focusable="false"><use href="../../assets/icons/lucide.svg#i-{e(name)}"></use></svg>'


def brand_mark(p, size=26, link=None):
    t = p['theme']
    bm = p['brandMark']
    kind = bm['kind']
    if kind == 'monogram':
        mark = (f'<span aria-hidden="true" style="display:inline-grid;place-items:center;width:{size + 4}px;height:{size + 4}px;'
                f'background:var(--brand-primary);color:var(--brand-on-primary);font-weight:700;font-size:{size * 0.5:.0f}px;'
                f'border-radius:var(--brand-radius);letter-spacing:-0.02em">{e(bm["text"])}</span><span class="brand-text">{e(p["name"])}</span>')
    elif kind == 'symbol+wordmark':
        mark = render_symbol(bm.get('symbol', ''), t['primary'], t['secondary'], size) + f'<span class="brand-text">{e(bm["text"])}</span>'
    else:
        mark = f'<span class="brand-text" style="font-size:1.15em;letter-spacing:-0.03em">{e(bm["text"])}</span>'
    if link:
        return f'<a class="brand" href="{link}" aria-label="{e(p["name"])} home">{mark}</a>'
    return f'<span class="brand">{mark}</span>'


def favicon(p):
    t = p['theme']
    letter = e(p['name'][0])
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='{t['primary']}'/>"
           f"<text x='16' y='22' font-family='Arial' font-weight='700' font-size='18' text-anchor='middle' fill='{t['onPrimary']}'>{letter}</text></svg>")
    return 'data:image/svg+xml,' + svg.replace('#', '%23').replace('<', '%3C').replace('>', '%3E').replace("'", '%27').replace(' ', '%20')


def body_attrs(p, extra=''):
    t = p['theme']
    return (f'data-product="{p["slug"]}" data-type="{t["typeStyle"]}" data-radius="{t["radius"]}" '
            f'data-density="{t["density"]}" data-mode="{t["mode"]}" {extra}').strip()


def head(p, title, description, path, robots=True):
    url = f'{SITE["siteUrl"]}/demos/{p["slug"]}/{path}'
    return f'''<!DOCTYPE html>
<html lang="en" {GEN}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:site_name" content="{e(SITE['siteName'])}">
<meta name="theme-color" content="{p['theme']['primary']}">
{'' if robots else '<meta name="robots" content="noindex">'}
<link rel="icon" href="{favicon(p)}">
<link rel="stylesheet" href="../../assets/css/site.css">
<link rel="stylesheet" href="theme.css">
</head>'''


def is_complete(p):
    return p['buildStatus'] == 'complete'


# ------------------------------------------------------------------ landing pieces
def tone_for(value):
    v = str(value).lower()
    if any(w in v for w in ('overdue', 'high', 'late', 'behind', 'lost', 'critical', 'below trigger', 'conflict', 'missing', 'past due',
                            'sold out', 'weak', 'cold', 'expiring', 'emergency', 'docs missing', 'replace', 'due 3', 'delayed', 'open')):
        return 'danger'
    if any(w in v for w in ('pending', 'draft', 'watch', 'review', 'quoting', 'low stock', 'slight', 'cooling', 'waiting', 'in progress',
                            'medium', 'recording', 'due 12', 'scheduled', 'marketing', 'contacted', 'new', 'received', 'assigned')):
        return 'warn'
    if any(w in v for w in ('normal', 'signed', 'done', 'ok', 'active', 'won', 'current', 'delivered', 'in network', 'valid', 'verified',
                            'fixed', 'on track', 'on time', 'strong', 'live', 'yes', 'approved', 'issued', 'mill', 'complied', 'proxied')):
        return 'ok'
    return ''


def status_col(p):
    cols = [c.lower() for c in p['sample']['columns']]
    for i, c in enumerate(cols):
        if c in ('status', 'note', 'chart', 'stage', 'billing', 'buy box', 'reply', 'strength', 'engagement', 'severity', 'insurance',
                 'destination', 'action', 'next due', 'proxy', 'care level', 'fit', 'status '):
            return i
    return len(cols) - 1


def preview_frame(p, title_suffix='', lazy=False):
    if is_complete(p):
        # the real thing: a screenshot of the product's main working view (scripts/previews.py)
        return (f'<figure class="lp-frame lp-real"><img src="../../assets/img/product-previews/{p["slug"]}.webp" width="1280" height="800" '
                f'alt="{e(p["preview"]["alt"])}"{" loading=\"lazy\"" if lazy else ""}></figure>')
    s = p['sample']
    sc = status_col(p)
    nav = ''.join(f'<span>{icon(v["icon"], "icon-sm")}<span class="t">{e(v["label"])}</span></span>' for v in p['app']['views'][:6])
    head_cells = ''.join(f'<th scope="col">{e(c)}</th>' for c in s['columns'])
    rows = ''
    for r in s['rows']:
        cells = ''
        for i, c in enumerate(r):
            if i == sc and tone_for(c):
                cells += f'<td data-label="{e(s["columns"][i])}"><span class="chip" data-tone="{tone_for(c)}">{e(c)}</span></td>'
            else:
                cells += f'<td data-label="{e(s["columns"][i])}">{e(c)}</td>'
        rows += f'<tr>{cells}</tr>'
    return f'''<figure class="lp-frame" data-shell="{p['app']['shell']}" aria-label="Interface preview with demo data">
  <div class="lp-frame-body">
    <div class="lp-frame-nav" aria-hidden="true">{nav}</div>
    <div class="lp-frame-main">
      <div class="flex items-center justify-between gap-2"><strong>{e(s['title'])}</strong><span class="tag">Demo data</span></div>
      <table class="table cards"><thead><tr>{head_cells}</tr></thead><tbody>{rows}</tbody></table>
    </div>
  </div>
  <figcaption class="sr-only">{e(p['preview']['alt'])}</figcaption>
</figure>'''


def domain_map(p):
    r = random.Random(p['id'] * 7919)
    W, Hh = 640, 400
    parts = [f'<rect width="{W}" height="{Hh}" fill="var(--brand-surface)"/>']
    for _ in range(14):
        x, y = r.randint(0, W - 80), r.randint(0, Hh - 60)
        w, h = r.randint(40, 140), r.randint(30, 90)
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="var(--brand-tint)" stroke="var(--brand-border)"/>')
    for _ in range(5):
        pts = ' '.join(f'{r.randint(0, W)},{r.randint(0, Hh)}' for _ in range(3))
        parts.append(f'<polyline points="{pts}" fill="none" stroke="var(--brand-border)" stroke-width="6" stroke-linecap="round"/>')
    route = [(r.randint(30, 120), r.randint(260, 360)), (r.randint(200, 300), r.randint(180, 300)), (r.randint(380, 460), r.randint(100, 220)), (r.randint(520, 610), r.randint(40, 140))]
    parts.append(f'<polyline points="{" ".join(f"{x},{y}" for x, y in route)}" fill="none" stroke="var(--brand-primary)" stroke-width="3" stroke-dasharray="7 5"/>')
    labels = [row[0] for row in p['sample']['rows']]
    for (x, y), lab in zip(route, labels):
        parts.append(f'<circle cx="{x}" cy="{y}" r="7" fill="var(--brand-primary)" stroke="var(--brand-surface)" stroke-width="2"/>'
                     f'<text x="{x + 11 if x < W - 170 else x - 11}" y="{y + 4}" text-anchor="{'start' if x < W - 170 else 'end'}" style="font-size:12px;font-weight:700;fill:var(--brand-text);paint-order:stroke;stroke:var(--brand-surface);stroke-width:3px">{e(lab)}</text>')
    return f'<div class="lp-map"><svg viewBox="0 0 {W} {Hh}" role="img" aria-label="Schematic map illustration for {e(p["name"])}">{"".join(parts)}</svg></div>'


def ctas(p, size='btn-lg'):
    interest = f'../../interest.html?product={p["slug"]}&amp;type=PROTOTYPE'
    di = f'data-interest data-interest-product="{p["slug"]}" data-interest-type="PROTOTYPE"'
    if is_complete(p):
        return (f'<a class="btn btn-primary {size}" href="login.html" data-launch>{icon("arrow-right", "icon-sm")} Launch demo</a>'
                f'<a class="btn {size}" href="{interest}" {di}>Express interest</a>')
    return (f'<a class="btn btn-primary {size}" href="{interest}" {di} data-launch>Prototype in build — register interest</a>'
            f'<a class="btn {size}" href="./#problem">Read the problem</a>')


def section(p, key):
    st = p['story']
    if key == 'problem':
        return f'''<section class="lp-section" id="problem" aria-labelledby="problem-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="problem-h">The problem</h2>
  <div><p class="lp-statement">{e(st['problem'])}</p>
  <p class="muted t-sm" style="margin-top:1rem">Who feels it: {e(', '.join(soft_lower(t) for t in p['targetCustomers']))}.</p></div></div></section>'''
    if key == 'solution':
        ai = ''
        if p['aiFeatures']:
            ai = ('<div class="panel" style="margin-top:1.5rem;padding:1rem 1.25rem"><p class="label" style="margin-bottom:.5rem">AI in this prototype '
                  '(simulated, scripted outputs)</p><ul class="lp-list t-sm">' + ''.join(f'<li>{e(a)}</li>' for a in p['aiFeatures']) + '</ul></div>')
        return f'''<section class="lp-section" id="solution" aria-labelledby="solution-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="solution-h">How we solve it</h2>
  <div><p class="lp-statement">{e(st['solution'])}</p>{ai}</div></div></section>'''
    if key == 'outcomes':
        shown = st['outcomes'][1:] if p['landing']['composition'] == 'editorial' else st['outcomes']  # editorial hero already shows the first
        items = ''.join(f'<div class="lp-outcome"><b>{e(o["value"])}</b><span>{e(o["label"])}</span></div>' for o in shown)
        return f'''<section class="lp-section" id="outcomes" aria-labelledby="outcomes-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="outcomes-h">What changes</h2>
  <div><div class="lp-outcomes">{items}</div><p class="lp-note">Illustrative figures for a fictional customer.</p></div></div></section>'''
    if key == 'preview':
        return f'''<section class="lp-section" id="preview" aria-labelledby="preview-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="preview-h">Inside the product</h2>
  <div>{preview_frame(p, lazy=True)}</div></div></section>'''
    if key == 'features':
        items = ''.join(f'<div class="lp-feature">{icon(f["icon"], "icon-lg")}<h3>{e(f["title"])}</h3><p>{e(f["description"])}</p></div>' for f in p['features'])
        return f'''<section class="lp-section" id="features" aria-labelledby="features-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="features-h">Features</h2><div class="lp-features">{items}</div></div></section>'''
    if key == 'how-it-works':
        steps = ''.join(f'<li><span>{e(s["step"])}</span></li>' for s in p['demoTour'])
        return f'''<section class="lp-section" id="how" aria-labelledby="how-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="how-h">How it works in the demo</h2>
  <div><ol class="lp-steps">{steps}</ol><p class="muted t-sm" style="margin-top:1rem">{e(p['app']['heroWorkflow'])}</p></div></div></section>'''
    if key == 'benefits':
        return f'''<section class="lp-section" id="benefits" aria-labelledby="benefits-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="benefits-h">Benefits</h2><ul class="lp-list lp-statement" style="font-size:var(--fs-xl)">{''.join(f"<li>{e(b)}</li>" for b in p['benefits'])}</ul></div></section>'''
    if key == 'customers':
        return f'''<section class="lp-section" id="customers" aria-labelledby="customers-h"><div class="lp-wrap">
  <h2 class="lp-kicker" id="customers-h">Built for</h2><ul class="lp-list">{''.join(f"<li>{e(c)}</li>" for c in p['targetCustomers'])}</ul></div></section>'''
    if key == 'cta':
        band = p['landing']['composition'] in ('split-hero', 'consumer-app', 'product-shot', 'metrics-led')
        # the CTA quotes one tour step on its own, so skip steps that lean on an earlier one ("assign it to Joinery")
        tour = [t['step'] for t in p['demoTour']]
        order = tour[1:2] + tour[:1] + tour[2:]
        task = next((t for t in order if not re.search(r'\b(it|them|this|that)\b', t, re.I)), order[0])
        return f'''<section class="lp-section {'lp-band' if band else 'lp-closing'}" id="cta" aria-labelledby="cta-h"><div class="lp-wrap">
  <h2 id="cta-h">{f'Try it yourself: {e(task[0].lower() + task[1:])}.' if is_complete(p) else 'This prototype is being built.'}</h2>
  <p style="margin-top:.75rem;max-width:50ch">{'One click opens the demo with fictional data. Nothing you do there is real or stored after you close the tab.' if is_complete(p) else 'Register your interest and we will tell you when the clickable demo is ready.'}</p>
  <div class="lp-ctas">{ctas(p)}</div></div></section>'''
    return ''


def lead_outcome(p):
    """Editorial hero side: the headline outcome set large, with the problem it answers."""
    o = p['story']['outcomes'][0]
    rest = ''.join(f'<li><b>{e(x["value"])}</b> {e(x["label"])}</li>' for x in p['story']['outcomes'][1:3])
    return (f'<figure class="lp-lead"><p class="lp-lead-value">{e(o["value"])}</p><figcaption><p class="lp-lead-label">{e(o["label"])}</p>'
            f'<ul class="lp-lead-more">{rest}</ul><p class="lp-note">Illustrative figures for a fictional customer.</p></figcaption></figure>')


def hero(p):
    comp = p['landing']['composition']
    ind = INDUSTRIES[p['industry']]['name']
    eyebrow = f'<p class="eyebrow">{e(ind)}</p>'
    h1 = (f'<h1 data-brand="{e(p["name"])}"><span class="label" style="display:block;font-size:var(--fs-sm);letter-spacing:.02em;'
          f'text-transform:none;margin-bottom:.9rem;color:var(--brand-muted)">{e(p["name"])}</span>{e(p["tagline"])}</h1>')
    lede = f'<p class="lp-lede">{e(p["description"])}</p>'
    actions = f'<div class="lp-ctas">{ctas(p)}</div>'
    copy = f'{eyebrow}<div style="margin-top:1.25rem">{h1}</div>{lede}{actions}'
    if comp == 'split-hero':
        return f'<header class="lp-hero"><div class="lp-wrap lp-split"><div>{copy}</div><div>{preview_frame(p)}</div></div></header>'
    if comp == 'product-shot':
        steps = ''.join(f'<li>{e(t["step"])}</li>' for t in p['demoTour'])
        tour = (f'<aside class="lp-tour" aria-labelledby="lp-tour-h"><h2 class="label" id="lp-tour-h">{"Try in the demo" if is_complete(p) else "What the demo will do"}</h2>'
                f'<ol>{steps}</ol></aside>')
        return f'<header class="lp-hero"><div class="lp-wrap"><div class="lp-split lp-shot-top"><div>{copy}</div>{tour}</div><div class="lp-shot">{preview_frame(p)}</div></div></header>'
    if comp == 'metrics-led':
        items = ''.join(f'<div class="lp-outcome"><b>{e(o["value"])}</b><span>{e(o["label"])}</span></div>' for o in p['story']['outcomes'])
        return (f'<header class="lp-hero"><div class="lp-wrap lp-metrics-hero"><div>{copy}</div>'
                f'<div id="outcomes"><div class="lp-outcomes">{items}</div><p class="lp-note">Illustrative figures for a fictional customer.</p></div></div></header>')
    if comp == 'map-led':
        return f'<header class="lp-hero"><div class="lp-wrap lp-split"><div>{copy}</div><div>{domain_map(p)}</div></div></header>'
    if comp == 'story':
        story_copy = (f'{eyebrow}<div style="margin-top:1.25rem">{h1}</div><p class="lp-lede" style="max-width:56ch">{e(p["description"])}</p>{actions}')
        side = preview_frame(p) if is_complete(p) else lead_outcome(p)
        return f'<header class="lp-hero"><div class="lp-wrap lp-split lp-story-hero"><div>{story_copy}</div><div>{side}</div></div></header>'
    if comp == 'enterprise':
        facts = (f'<div class="lp-facts"><div><span class="label">Industry</span><br>{e(ind)}</div>'
                 f'<div><span class="label">Built for</span><br>{e(p["targetCustomers"][0])}</div>'
                 f'<div><span class="label">Modules</span><br>{len(p["app"]["views"])} working views</div>'
                 f'<div><span class="label">Demo</span><br>{len(p["demoTour"])}-step guided tour</div></div>')
        if is_complete(p):
            return f'<header class="lp-hero"><div class="lp-wrap"><div class="lp-split lp-enterprise-hero"><div>{copy}</div><div>{preview_frame(p)}</div></div>{facts}</div></header>'
        return f'<header class="lp-hero"><div class="lp-wrap">{copy}{facts}</div></header>'
    if comp == 'consumer-app':
        return f'<header class="lp-hero"><div class="lp-wrap lp-app-hero">{copy}</div><div class="lp-stage"><div class="lp-wrap">{preview_frame(p)}</div></div></header>'
    return f'<header class="lp-hero"><div class="lp-wrap lp-split lp-editorial-hero"><div>{copy}</div><div>{lead_outcome(p)}</div></div></header>'  # editorial


def landing(p):
    ind = INDUSTRIES[p['industry']]
    sections = [s for s in p['landing']['sections'] if s != 'hero']
    comp = p['landing']['composition']
    # compositions that show the preview in the hero skip the separate preview section
    if comp in ('split-hero', 'product-shot', 'consumer-app'):
        sections = [s for s in sections if s != 'preview']
    if comp == 'metrics-led':
        sections = [s for s in sections if s != 'outcomes']
    if comp in ('story', 'enterprise') and is_complete(p):
        sections = [s for s in sections if s != 'preview']  # the story hero already shows the screenshot
    nav_links = '<a href="#problem">The problem</a><a href="#solution">How we solve it</a>' + ('<a href="#features">Features</a>' if 'features' in sections else '')
    login = (f'<a class="btn btn-sm" href="login.html">Log in</a><a class="btn btn-sm btn-primary" href="login.html">Launch demo</a>' if is_complete(p)
             else f'<a class="btn btn-sm btn-primary" href="../../interest.html?product={p["slug"]}&amp;type=PROTOTYPE" data-interest data-interest-product="{p["slug"]}" data-interest-type="PROTOTYPE">Register interest</a>')
    title = f'{p["name"]} · {p["tagline"]}'
    return f'''{head(p, title, p['description'], '')}
<body {body_attrs(p, f'data-comp="{comp}" class="lp"')}>
<a class="skip-link" href="#main">Skip to content</a>
<div class="lp-nav"><div class="lp-wrap">
  {brand_mark(p, link='./')}
  <nav aria-label="{e(p['name'])}">{nav_links}</nav>
  <div class="actions">{login}</div>
</div></div>
<main id="main">
{hero(p)}
{''.join(section(p, s) for s in sections)}
</main>
<footer class="lp-foot"><div class="lp-wrap">
  <span>{e(p['name'])} is a clickable prototype with fictional data. No real transactions, accounts or integrations.</span>
  <span>Part of the <a href="../../index.html">{e(SITE['siteName'])} collection</a> · <a href="../../prototypes.html">All prototypes</a> · <a href="../../industries.html?i={ind['slug']}">More in {e(ind['name'])}</a> · <a href="../../privacy.html">Privacy</a></span>
</div></footer>
<script type="module" src="../../assets/js/landing.js"></script>
</body>
</html>
'''


# ------------------------------------------------------------------ login
def login(p):
    u = p['demo']['demoUser']
    passcode = 'demo-' + str(2000 + p['id'])
    title = f'Log in · {p["name"]} demo'
    if not is_complete(p):
        body = f'''<div class="panel" style="padding:2rem;max-width:30rem;width:100%">
  {brand_mark(p, link='./')}
  <h1 class="h2" style="margin-top:1.5rem">Prototype in build</h1>
  <p class="muted" style="margin-top:.5rem">The clickable demo of {e(p['name'])} is not ready yet. Register your interest and we will let you know when it is.</p>
  <div class="lp-ctas">{ctas(p, 'btn')}</div>
  <p class="t-sm" style="margin-top:1.5rem"><a href="./">Back to {e(p['name'])}</a></p></div>'''
    else:
        body = f'''<div class="panel" style="width:100%;max-width:28rem">
  <div style="padding:1.75rem 1.75rem 0">{brand_mark(p, link='./')}
  <h1 class="h2" style="margin-top:1.5rem">Sign in to the demo</h1>
  <p class="muted t-sm" style="margin-top:.4rem">Simulated login. There are no real accounts or passwords; the demo account below is fictional.</p></div>
  <div style="padding:1.25rem 1.75rem 1.75rem;display:grid;gap:1rem">
    <button type="button" class="btn btn-primary btn-lg" data-one-click>{icon('arrow-right', 'icon-sm')} Enter demo as {e(u['name'])}</button>
    <p class="t-xs muted" style="text-align:center">or sign in with the demo credentials</p>
    <form novalidate data-login data-email="{e(u['email'])}" data-passcode="{passcode}" style="display:grid;gap:.9rem">
      <div class="disclaimer" data-error-summary tabindex="-1" hidden></div>
      <div class="field" data-field="email"><label class="label" for="login-email">Demo email</label>
        <input class="input" id="login-email" name="email" type="email" value="{e(u['email'])}" autocomplete="off" aria-describedby="login-email-err">
        <span class="field-error" id="login-email-err"></span></div>
      <div class="field" data-field="passcode"><label class="label" for="login-passcode">Demo passcode</label>
        <input class="input" id="login-passcode" name="passcode" type="text" value="{passcode}" autocomplete="off" aria-describedby="login-passcode-err login-passcode-hint">
        <span class="field-hint" id="login-passcode-hint">Demo passcode: {passcode}. Not a real password.</span>
        <span class="field-error" id="login-passcode-err"></span></div>
      <button class="btn" type="submit">Sign in</button>
    </form>
    <p class="t-xs muted">You will enter as {e(u['name'])}, {e(soft_lower(u['role']))}. <a href="./">Back to {e(p['name'])}</a></p>
  </div></div>'''
    return f'''{head(p, title, f"Demo access for {p['name']}: {p['tagline']}", 'login.html', robots=False)}
<body {body_attrs(p)}>
<aside class="demo-banner" aria-label="Demo notice">Demo environment · simulated data</aside>
<main id="main" style="min-height:calc(100vh - 1.75rem);display:grid;place-items:center;padding:2rem 1rem">
{body}
</main>
<script type="module" src="../../assets/js/{'login' if is_complete(p) else 'landing'}.js"></script>
</body>
</html>
'''


# ------------------------------------------------------------------ app shells
def nav_links(p, cls='nav-link', text_cls='nav-text'):
    return ''.join(f'<a class="{cls}" href="#/{v["key"]}" data-nav="{v["key"]}">{icon(v["icon"])}<span class="{text_cls}">{e(v["label"])}</span></a>' for v in p['app']['views'])


def persona_block(p):
    u = p['demo']['demoUser']
    ini = ''.join(w[0] for w in u['name'].replace('Dr. ', '').replace('Coach ', '').replace('Captain ', '').split()[:2]).upper()
    return f'''<div class="persona"><span class="avatar" aria-hidden="true">{e(ini)}</span>
  <span class="side-extra" style="display:grid"><strong>{e(u['name'])}</strong>
  <span data-persona-wrap><label class="sr-only" for="persona">View as</label><select id="persona" class="select" data-persona style="min-height:1.75rem;font-size:.75rem;padding-left:.4rem"><option>{e(u['role'])}</option></select></span></span></div>'''


def banner():
    return f'''<aside class="demo-banner" aria-label="Demo controls"><span>Demo environment · simulated data</span>
  <button type="button" class="link-btn" data-action="tour">Try this</button>
  <button type="button" class="link-btn" data-action="reset">Reset demo data</button>
  <button type="button" class="link-btn" data-action="interest">Express interest</button>
  <button type="button" class="link-btn" data-action="exit">Exit demo</button></aside>'''


def app_shell(p):
    shell = p['app']['shell']
    main = '<main id="main" class="shell-main" data-view-root tabindex="-1"></main>'
    menu_btn = f'<button type="button" class="btn btn-quiet btn-icon menu-toggle" data-action="menu" aria-expanded="false" aria-label="Open navigation">{icon("menu")}</button>'
    if shell == 'sidebar':
        return f'''<div class="shell shell-sidebar">
  <aside class="side" aria-label="Main">
    <div class="flex items-center justify-between gap-2">{brand_mark(p, link='app.html')}
      <button type="button" class="btn btn-quiet btn-icon btn-sm" data-action="collapse" aria-pressed="false" aria-label="Collapse sidebar">{icon('panel-left-close', 'icon-sm')}</button></div>
    <nav aria-label="{e(p['name'])} sections" style="display:grid;gap:.15rem">{nav_links(p)}</nav>
    <div style="margin-top:auto">{persona_block(p)}</div>
  </aside>
  <div class="shell-main"><header class="mobile-bar">{menu_btn}{brand_mark(p)}</header>{main}</div>
</div>'''
    if shell == 'topnav':
        return f'''<div class="shell shell-topnav">
  <header class="top">{brand_mark(p, link='app.html')}<nav aria-label="{e(p['name'])} sections">{nav_links(p)}</nav><div style="margin-left:auto">{persona_block(p)}</div></header>
  {main}
</div>'''
    if shell == 'icon-rail':
        return f'''<div class="shell shell-icon-rail">
  <nav class="rail" aria-label="{e(p['name'])} sections">{nav_links(p)}</nav>
  <div class="shell-main"><header class="mobile-bar" style="display:flex">{menu_btn}{brand_mark(p, link='app.html')}<div style="margin-left:auto">{persona_block(p)}</div></header>{main}</div>
</div>'''
    if shell == 'split-map':
        return f'''<div class="shell shell-split-map">
  <header class="top">{brand_mark(p, link='app.html')}<nav aria-label="{e(p['name'])} sections">{nav_links(p)}</nav><div style="margin-left:auto">{persona_block(p)}</div></header>
  {main}
</div>'''
    if shell == 'console-dark':
        return f'''<div class="shell shell-console-dark">
  <aside class="side" aria-label="Main">{brand_mark(p, link='app.html')}
    <p class="label" style="margin-top:.5rem">Operations</p>
    <nav aria-label="{e(p['name'])} sections" style="display:grid;gap:.1rem">{nav_links(p)}</nav>
    <div style="margin-top:auto">{persona_block(p)}</div></aside>
  <div class="shell-main"><header class="mobile-bar">{menu_btn}{brand_mark(p)}</header>{main}</div>
</div>'''
    if shell == 'workspace-tabs':
        return f'''<div class="shell shell-workspace-tabs">
  <header class="top"><span style="color:var(--brand-on-primary)">{brand_mark(p, link='app.html')}</span>{persona_block(p)}</header>
  <nav class="wtabs" aria-label="{e(p['name'])} workspaces">{nav_links(p)}</nav>
  {main}
</div>'''
    if shell == 'mobile-frame':
        return f'''<div class="shell shell-mobile-frame">
  <div class="device">
    <div class="device-status" aria-hidden="true"><span>9:41</span><span>{e(p['name'])}</span><span>100%</span></div>
    <header class="flex items-center justify-between" style="padding:.25rem 1rem .5rem;border-bottom:1px solid var(--brand-border)">{brand_mark(p, 22, link='app.html')}<span class="avatar" aria-hidden="true">{e(p['demo']['demoUser']['name'][0])}</span></header>
    {main}
    <nav class="device-tabs" aria-label="{e(p['name'])} sections">{nav_links(p)}</nav>
  </div>
  <aside class="device-aside" aria-label="About this demo">
    <p class="eyebrow">Mobile prototype</p>
    <p class="t-sm muted" style="margin:.5rem 0 1rem">{e(p['description'])}</p>
    {persona_block(p)}
    <div class="device-aside-slot" data-aside-slot></div>
  </aside>
</div>'''
    # consumer-web
    return f'''<div class="shell shell-consumer-web">
  <header class="top">{brand_mark(p, link='app.html')}<nav aria-label="{e(p['name'])} sections">{nav_links(p)}</nav><div style="margin-left:auto">{persona_block(p)}</div></header>
  {main}
  <footer class="foot">{e(p['name'])} demo · fictional data · <a href="./">About {e(p['name'])}</a></footer>
</div>'''


def app_page(p):
    title = f'{p["name"]} demo'
    if not is_complete(p):
        body = f'''<aside class="demo-banner" aria-label="Demo notice">Demo environment · simulated data</aside>
<main id="main" style="min-height:calc(100vh - 1.75rem);display:grid;place-items:center;padding:2rem 1rem">
<div class="panel" style="padding:2rem;max-width:32rem">{brand_mark(p, link='./')}
<h1 class="h2" style="margin-top:1.5rem">Prototype in build</h1>
<p class="muted" style="margin-top:.5rem">{e(p['name'])} is planned in the build schedule. Its landing page is live; the clickable app is not ready yet.</p>
<div class="lp-ctas">{ctas(p, 'btn')}</div><p class="t-sm" style="margin-top:1.5rem"><a href="./">Back to {e(p['name'])}</a></p></div></main>
<script type="module" src="../../assets/js/landing.js"></script>'''
    else:
        body = f'''<a class="skip-link" href="#main">Skip to content</a>
{banner()}
{app_shell(p)}
<noscript><p style="padding:2rem">This demo needs JavaScript. The <a href="./">product page</a> works without it.</p></noscript>
<script type="module" src="app.js"></script>'''
    return f'''{head(p, title, f"Interactive demo of {p['name']}: {p['tagline']}", 'app.html', robots=False)}
<body {body_attrs(p, f'data-shell="{p["app"]["shell"]}"')}>
{body}
</body>
</html>
'''


def theme_css(p, existing: str) -> str:
    t = p['theme']
    tokens = f'''/* tokens:start (generated by scripts/scaffold.py from data/products.json) */
body[data-product="{p['slug']}"] {{
  --brand-primary: {t['primary']};
  --brand-on-primary: {t['onPrimary']};
  --brand-primary-ink: {t['primaryInk']};
  --brand-secondary: {t['secondary']};
  --brand-accent: {t['accent']};
  --brand-bg: {t['background']};
  --brand-surface: {t['surface']};
  --brand-border: {t['border']};
  --brand-text: {t['text']};
  --brand-muted: {t['mutedText']};
  --brand-tint: color-mix(in srgb, {t['primary']} {12 if t['mode'] == 'dark' else 8}%, {t['surface']});
{'  --status-ok: #4cc38a; --status-warn: #f0b429; --status-danger: #ff6b6b; --status-info: #6cb4ff;' if t['mode'] == 'dark' else ''}
  color-scheme: {t['mode']};
}}
/* tokens:end */'''
    if '/* tokens:end */' in existing:
        rest = existing.split('/* tokens:end */', 1)[1]
        return tokens + rest
    return tokens + '\n\n/* Product-specific styles below this line are kept when tokens are regenerated. */\n'


def write_if_generated(path: Path, content: str):
    if path.exists() and GEN not in path.read_text():
        return False
    path.write_text(content)
    return True


def main(slugs):
    for p in PRODUCTS:
        if slugs and p['slug'] not in slugs:
            continue
        d = ROOT / 'demos' / p['slug']
        d.mkdir(parents=True, exist_ok=True)
        write_if_generated(d / 'index.html', landing(p))
        write_if_generated(d / 'login.html', login(p))
        write_if_generated(d / 'app.html', app_page(p))
        tc = d / 'theme.css'
        tc.write_text(theme_css(p, tc.read_text() if tc.exists() else ''))
    print(f'scaffolded {len(slugs) or len(PRODUCTS)} product folders')


if __name__ == '__main__':
    main(sys.argv[1:])
